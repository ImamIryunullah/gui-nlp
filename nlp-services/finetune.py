import json
import numpy as np
from datasets import Dataset
from transformers import (
    AutoTokenizer, 
    AutoModelForTokenClassification, 
    TrainingArguments, 
    Trainer,
    DataCollatorForTokenClassification
)
import evaluate

# --- KONFIGURASI ---
MODEL_CHECKPOINT = "models/indobert-ner"
DATA_PATH = "dataset/ready_to_train/merged_wayang_ner.json" 
OUTPUT_DIR = "models/indobert-ner-wayang-v1"
BATCH_SIZE = 8 
EPOCHS = 5 
LEARNING_RATE = 2e-5

# --- 1. MEMBUAT LABEL LIST & MAPPING ---
label_list = [
    "O", 
    "B-PER", "I-PER", 
    "B-GPE", "I-GPE", 
    "B-LOC", "I-LOC",
    "B-FAC", "I-FAC",
    "B-ORG", "I-ORG",
    "B-PROD", "I-PROD",
    "B-WOA", "I-WOA",
    "B-NORP", "I-NORP",
    "B-DATE", "I-DATE",
    "B-TIME", "I-TIME",
    "B-EVENT", "I-EVENT"
]

label2id = {label: i for i, label in enumerate(label_list)}
id2label = {i: label for i, label in enumerate(label_list)}

# --- 2. FUNGSI KONVERSI JSON KE BIO FORMAT ---
def convert_json_to_bio(json_path):
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    formatted_data = []
    
    tokenizer_temp = AutoTokenizer.from_pretrained(MODEL_CHECKPOINT)
    
    for item in data:
        text = item['sentence']
        entities = item['entities']
        
        tokens = tokenizer_temp.backend_tokenizer.pre_tokenizer.pre_tokenize_str(text)
        words = [t[0] for t in tokens]
        offsets = [t[1] for t in tokens] # (start, end)
        
        ner_tags = ["O"] * len(words)
        
        for ent in entities:
            start_char, end_char = ent['start'], ent['end']
            label = ent['label']
            
            # Map character span ke word index
            start_token_idx = -1
            end_token_idx = -1
            
            for idx, (os_start, os_end) in enumerate(offsets):
                if os_start == start_char:
                    start_token_idx = idx
                if os_end == end_char:
                    end_token_idx = idx
            
            # Handling jika tokenisasi spasi tidak 100% pas (kasus punctuation menempel)
            # Logika fuzzy sederhana: cari yang beririsan
            if start_token_idx == -1:
                for idx, (os_start, os_end) in enumerate(offsets):
                    if os_start <= start_char and os_end > start_char:
                        start_token_idx = idx
                        break
            
            if end_token_idx == -1:
                for idx, (os_start, os_end) in enumerate(offsets):
                    if os_end >= end_char and os_start < end_char:
                        end_token_idx = idx
            
            if start_token_idx != -1 and end_token_idx != -1:
                ner_tags[start_token_idx] = f"B-{label}"
                for i in range(start_token_idx + 1, end_token_idx + 1):
                    ner_tags[i] = f"I-{label}"
        
        # Konversi tags string ke ID
        ner_ids = [label2id.get(tag, 0) for tag in ner_tags] # Default 0 (O) jika tag tidak ada di list
        
        formatted_data.append({
            "id": str(len(formatted_data)),
            "tokens": words,
            "ner_tags": ner_ids
        })
        
    return formatted_data

print("Sedang memproses data...")
raw_data = convert_json_to_bio(DATA_PATH)
dataset = Dataset.from_list(raw_data)

# Split Train/Test (80% Train, 20% Eval)
dataset = dataset.train_test_split(test_size=0.2)

# --- 3. TOKENISASI & ALIGNMENT (Subword Handling) ---
tokenizer = AutoTokenizer.from_pretrained(MODEL_CHECKPOINT)

def tokenize_and_align_labels(examples):
    tokenized_inputs = tokenizer(
        examples["tokens"], 
        truncation=True, 
        is_split_into_words=True,
        max_length=512  # <--- PERBAIKAN 1: Tambahkan max_length manual
    )

    labels = []
    for i, label in enumerate(examples["ner_tags"]):
        word_ids = tokenized_inputs.word_ids(batch_index=i)
        previous_word_idx = None
        label_ids = []
        for word_idx in word_ids:
            if word_idx is None:
                label_ids.append(-100)
            elif word_idx != previous_word_idx:
                label_ids.append(label[word_idx])
            else:
                label_ids.append(-100)
            previous_word_idx = word_idx
        labels.append(label_ids)

    tokenized_inputs["labels"] = labels
    return tokenized_inputs

tokenized_datasets = dataset.map(tokenize_and_align_labels, batched=True)

# --- 4. METRIK EVALUASI ---
seqeval = evaluate.load("seqeval")

def compute_metrics(p):
    predictions, labels = p
    predictions = np.argmax(predictions, axis=2)

    true_predictions = [
        [label_list[p] for (p, l) in zip(prediction, label) if l != -100]
        for prediction, label in zip(predictions, labels)
    ]
    true_labels = [
        [label_list[l] for (p, l) in zip(prediction, label) if l != -100]
        for prediction, label in zip(predictions, labels)
    ]

    results = seqeval.compute(predictions=true_predictions, references=true_labels)
    return {
        "precision": results["overall_precision"],
        "recall": results["overall_recall"],
        "f1": results["overall_f1"],
        "accuracy": results["overall_accuracy"],
    }

# --- 5. TRAINING ---
model = AutoModelForTokenClassification.from_pretrained(
    MODEL_CHECKPOINT, 
    num_labels=len(label_list), 
    id2label=id2label, 
    label2id=label2id,
    ignore_mismatched_sizes=True
)

args = TrainingArguments(
    OUTPUT_DIR,
    eval_strategy="epoch", 
    save_strategy="epoch",
    learning_rate=LEARNING_RATE,
    per_device_train_batch_size=BATCH_SIZE,
    per_device_eval_batch_size=BATCH_SIZE,
    num_train_epochs=EPOCHS,
    weight_decay=0.01,
    load_best_model_at_end=True,
    metric_for_best_model="f1",
    save_total_limit=2
)

data_collator = DataCollatorForTokenClassification(tokenizer)

trainer = Trainer(
    model,
    args,
    train_dataset=tokenized_datasets["train"],
    eval_dataset=tokenized_datasets["test"],
    data_collator=data_collator,
    tokenizer=tokenizer,
    compute_metrics=compute_metrics
)

print("Mulai Training...")
trainer.train()

# --- 6. SIMPAN MODEL FINAL ---
print(f"Menyimpan model ke {OUTPUT_DIR}/final_model")
trainer.save_model(f"{OUTPUT_DIR}/final_model")
tokenizer.save_pretrained(f"{OUTPUT_DIR}/final_model")