import os
import random
import re
import torch
import time
import mysql.connector
from googletrans import Translator
from transformers import (
    AutoTokenizer, 
    AutoModelForTokenClassification, 
    AutoModelForSeq2SeqLM, 
    pipeline
)

# --- KONFIGURASI DATABASE ---
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'db_quiz_wayang'
}

# --- KONFIGURASI MODEL ---
NER_MODEL_PATH = "models/indobert-ner-wayang-v1/final_model" 
QG_MODEL_PATH = "models/t5-base-finetuned-question-generation-ap"
INPUT_FILE = "dataset_test/teks_wayang1.txt"

device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Running on: {device}")

# --- INISIALISASI ---
google_translator = Translator()

def load_local_model(path, model_type="seq2seq"):
    try:
        tokenizer = AutoTokenizer.from_pretrained(path)
        if model_type == "ner":
            model = AutoModelForTokenClassification.from_pretrained(path)
        else:
            model = AutoModelForSeq2SeqLM.from_pretrained(path).to(device)
        return tokenizer, model
    except Exception:
        return None, None

# Load NER 
ner_tokenizer, ner_model = load_local_model(NER_MODEL_PATH, model_type="ner")
ner_pipeline = pipeline("token-classification", model=ner_model, tokenizer=ner_tokenizer, aggregation_strategy="simple")

qg_tokenizer, qg_model = load_local_model(QG_MODEL_PATH)

# --- HELPER FUNCTIONS ---

def translate_google(text, src_lang, dest_lang):
    try:
        time.sleep(0.5) 
        result = google_translator.translate(text, src=src_lang, dest=dest_lang)
        return result.text
    except: return text

def generate_english_question(context, answer):
    if not qg_model: return ""
    input_text = f"answer: {answer} context: {context} </s>"
    inputs = qg_tokenizer(input_text, return_tensors="pt", max_length=512, truncation=True).to(device)
    outputs = qg_model.generate(inputs["input_ids"], max_length=64, num_beams=4)
    question = qg_tokenizer.decode(outputs[0], skip_special_tokens=True)
    return question.replace("question:", "").replace("generate questions:", "").strip()

def read_text_file(filepath):
    if not os.path.exists(filepath): return []
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read().replace('\n', ' ')
    sentences = re.split(r'(?<=[.!?]) +', text)
    return [s.strip() for s in sentences if len(s) > 20]

# --- FIX LOGIC: MENGATASI NAMA TERPOTONG ---
def fix_truncated_entity(text, start, end):
    text_len = len(text)
    while end < text_len and text[end].isalnum():
        end += 1
    return text[start:end], end

def build_entity_pool(sentences):
    entity_pool = {}
    sentence_data = []
    
    print(f"Sedang memindai {len(sentences)} kalimat dengan NER...")
    results = ner_pipeline(sentences)
    
    for sent, raw_entities in zip(sentences, results):
        sent_info = {"text": sent, "entities": []}
        
        for ent in raw_entities:
            label = ent['entity_group']
            start = ent['start']
            end = ent['end']
            
            full_word, new_end = fix_truncated_entity(sent, start, end)
            
            final_word = full_word.strip(" .,!?").title()
            
            if len(final_word) < 3: continue
            
            if label not in entity_pool: entity_pool[label] = set()
            entity_pool[label].add(final_word)
            
            sent_info['entities'].append({
                "word": final_word, 
                "label": label
            })
            
        sentence_data.append(sent_info)
        
    return entity_pool, sentence_data

# --- INTERACTIVE GENERATOR ---

def generate_quiz_interactive(entity_pool, sentence_data):
    quiz_list = []
    random.shuffle(sentence_data)
    
    # 1. Tanya User mau berapa soal
    while True:
        try:
            target_count = int(input("\n>>> Ingin membuat berapa soal? (Contoh: 10): "))
            break
        except ValueError:
            print("Masukkan angka.")

    current_count = 0
    iterator = iter(sentence_data) 
    
    print("\n" + "="*50)
    print("MODE INTERAKTIF: KONFIRMASI SOAL")
    print("="*50)

    while current_count < target_count:
        try:
            item = next(iterator)
        except StopIteration:
            print("Kehabisan kalimat di dataset!")
            break

        if not item['entities']: continue
        
        target_ent = random.choice(item['entities'])
        indo_answer = target_ent['word']
        indo_context = item['text']
        label = target_ent['label']
        
        if label not in entity_pool: continue
        
        sentence_mates = set()
        for ent in item['entities']:
            if ent['label'] == label:
                sentence_mates.add(ent['word'])
        
        all_candidates = entity_pool[label] - {indo_answer}
        
        valid_distractors = list(all_candidates - sentence_mates)
        
        if len(valid_distractors) == 0: 
            continue
        
        try:
            print(f"\nMemproses kunci: {indo_answer}...")
            eng_context = translate_google(indo_context, 'id', 'en')
            eng_question = generate_english_question(eng_context, indo_answer)
            indo_question = translate_google(eng_question, 'en', 'id')
            
            if indo_question.lower().startswith("pertanyaan:"):
                indo_question = indo_question.replace("Pertanyaan:", "").strip()
            
            if indo_answer.lower() in indo_question.lower():
                indo_question = re.sub(re.escape(indo_answer), "________", indo_question, flags=re.IGNORECASE)

            final_distractors = []
            for dist in valid_distractors:
                if dist.lower() in indo_question.lower():
                    continue 
                final_distractors.append(dist)
            
            if len(final_distractors) < 1:
                print("Skip: Kurang pengecoh valid.")
                continue

            num_distractors = min(3, len(final_distractors))
            options = random.sample(final_distractors, num_distractors) + [indo_answer]
            random.shuffle(options)
            
            # --- TAMPILKAN PREVIEW ---
            print("-" * 30)
            print(f"Label   : {label}")
            print(f"Kalimat : {indo_context}")
            print(f"Tanya   : {indo_question}")
            print(f"Kunci   : {indo_answer}")
            print(f"Opsi    : {options}") 
            print("-" * 30)
            
            confirm = input(f"Simpan soal ke-{current_count+1}? (y/n): ").lower().strip()
            
            if confirm == 'y':
                quiz_item = {
                    "nomor": current_count + 1,
                    "soal": indo_question,
                    "kunci": indo_answer,
                    "tipe": label,
                    "pilihan": options
                }
                quiz_list.append(quiz_item)
                current_count += 1
                print(f"--> Soal disimpan! ({current_count}/{target_count})")
            else:
                print("--> Soal dibuang, mencari lainnya...")

        except Exception as e:
            print(f"Error generate: {e}")
            continue
            
    return quiz_list

def save_to_database(quiz_list):
    if not quiz_list: return
    print("\n--- MENYIMPAN KE DATABASE MySQL ---")
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute("SELECT MAX(quiz_id) FROM quiz_generated")
        result = cursor.fetchone()
        current_max = result[0]
        new_quiz_id = 1 if current_max is None else current_max + 1
        
        sql = """
            INSERT INTO quiz_generated 
            (quiz_id, nomor_pertanyaan, label_ner, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, kunci_jawaban) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        saved_count = 0
        for q in quiz_list:
            opts = q['pilihan']
            pilihan_a = opts[0] if len(opts) > 0 else None
            pilihan_b = opts[1] if len(opts) > 1 else None
            pilihan_c = opts[2] if len(opts) > 2 else None
            pilihan_d = opts[3] if len(opts) > 3 else None
            val = (new_quiz_id, q['nomor'], q['tipe'], q['soal'], pilihan_a, pilihan_b, pilihan_c, pilihan_d, q['kunci'])
            cursor.execute(sql, val)
            saved_count += 1
        conn.commit()
        cursor.close()
        conn.close()
        print(f"SUKSES! {saved_count} soal tersimpan dengan quiz_id = {new_quiz_id}")
    except mysql.connector.Error as err:
        print(f"Error Database: {err}")

# --- MAIN ---
if __name__ == "__main__":
    sentences = read_text_file(INPUT_FILE)
    if sentences:
        pool, processed_sentences = build_entity_pool(sentences)
        
        # Panggil fungsi interaktif
        quizzes = generate_quiz_interactive(pool, processed_sentences)
        
        if quizzes:
            save_to_database(quizzes)
        else:
            print("Tidak ada soal yang disimpan.")