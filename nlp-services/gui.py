import tkinter as tk
from tkinter import ttk, messagebox, scrolledtext, filedialog
import mysql.connector
import threading
import torch
import os
import re
import random
import time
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

# --- KONFIGURASI PATH ---
NER_MODEL_PATH = "models/indobert-ner-wayang-v1/final_model" 
QG_MODEL_PATH = "models/t5-base-finetuned-question-generation-ap"
DEFAULT_INPUT_FILE = "dataset_test/teks_wayang1.txt"

# --- HELPER CLASS & FUNCTIONS (AI & DB) ---

class AIEngine:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.translator = Translator()
        self.ner_pipeline = None
        self.qg_tokenizer = None
        self.qg_model = None
        self.models_loaded = False

    def load_models(self, log_callback):
        if self.models_loaded:
            return True
        try:
            log_callback(f"Loading Models on {self.device}...\n")
            
            # Load NER
            log_callback("Loading NER Model...")
            ner_tokenizer = AutoTokenizer.from_pretrained(NER_MODEL_PATH)
            ner_model = AutoModelForTokenClassification.from_pretrained(NER_MODEL_PATH)
            self.ner_pipeline = pipeline("token-classification", model=ner_model, tokenizer=ner_tokenizer, aggregation_strategy="simple")
            
            # Load QG
            log_callback("Loading QG Model...")
            self.qg_tokenizer = AutoTokenizer.from_pretrained(QG_MODEL_PATH)
            self.qg_model = AutoModelForSeq2SeqLM.from_pretrained(QG_MODEL_PATH).to(self.device)
            
            self.models_loaded = True
            log_callback("All Models Loaded Successfully!\n")
            return True
        except Exception as e:
            log_callback(f"Error loading models: {str(e)}\n")
            return False

    def translate(self, text, src, dest):
        try:
            time.sleep(0.5)
            return self.translator.translate(text, src=src, dest=dest).text
        except:
            return text

    def generate_question(self, context, answer):
        input_text = f"answer: {answer} context: {context} </s>"
        inputs = self.qg_tokenizer(input_text, return_tensors="pt", max_length=512, truncation=True).to(self.device)
        outputs = self.qg_model.generate(inputs["input_ids"], max_length=64, num_beams=4)
        q = self.qg_tokenizer.decode(outputs[0], skip_special_tokens=True)
        return q.replace("question:", "").strip()

    def get_max_quiz_id(self):
        try:
            conn = mysql.connector.connect(**DB_CONFIG)
            cursor = conn.cursor()
            cursor.execute("SELECT MAX(quiz_id) FROM quiz_generated")
            res = cursor.fetchone()
            conn.close()
            return (res[0] if res[0] else 0) + 1
        except:
            return 1

    def save_quiz(self, quiz_list):
        if not quiz_list: return 0
        try:
            conn = mysql.connector.connect(**DB_CONFIG)
            cursor = conn.cursor()
            new_id = self.get_max_quiz_id()
            
            sql = """INSERT INTO quiz_generated 
                     (quiz_id, nomor_pertanyaan, label_ner, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, kunci_jawaban) 
                     VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)"""
            
            count = 0
            for q in quiz_list:
                opts = q['pilihan']
                val = (new_id, q['nomor'], q['tipe'], q['soal'], 
                       opts[0] if len(opts)>0 else None,
                       opts[1] if len(opts)>1 else None,
                       opts[2] if len(opts)>2 else None,
                       opts[3] if len(opts)>3 else None,
                       q['kunci'])
                cursor.execute(sql, val)
                count += 1
            conn.commit()
            conn.close()
            return new_id, count
        except Exception as e:
            print(e)
            return 0, 0

# --- GUI APPLICATION ---

class WayangQuizApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Wayang AI Quiz Generator & Player")
        self.root.geometry("900x650")
        
        self.ai = AIEngine()
        self.style = ttk.Style()
        self.style.theme_use('clam')
        
        # Main Tab Container
        self.notebook = ttk.Notebook(root)
        self.notebook.pack(expand=True, fill='both', padx=10, pady=10)
        
        # Create Tabs
        self.tab_gen = ttk.Frame(self.notebook)
        self.tab_play = ttk.Frame(self.notebook)
        
        self.notebook.add(self.tab_gen, text=" ⚙️ Generator (AI) ")
        self.notebook.add(self.tab_play, text=" 🎮 Player ")
        
        self.setup_generator_tab()
        self.setup_player_tab()

    # ================= GENERATOR TAB =================
    def setup_generator_tab(self):
        # Frame Control
        frame_ctrl = ttk.LabelFrame(self.tab_gen, text="Konfigurasi", padding=10)
        frame_ctrl.pack(fill='x', padx=10, pady=5)
        
        ttk.Label(frame_ctrl, text="File Teks Wayang:").grid(row=0, column=0, sticky='w')
        self.entry_file = ttk.Entry(frame_ctrl, width=50)
        self.entry_file.insert(0, DEFAULT_INPUT_FILE)
        self.entry_file.grid(row=0, column=1, padx=5)
        ttk.Button(frame_ctrl, text="Browse", command=self.browse_file).grid(row=0, column=2)
        
        ttk.Label(frame_ctrl, text="Jumlah Soal:").grid(row=1, column=0, sticky='w', pady=5)
        self.spin_count = ttk.Spinbox(frame_ctrl, from_=1, to=50, width=5)
        self.spin_count.set(5)
        self.spin_count.grid(row=1, column=1, sticky='w', padx=5, pady=5)
        
        self.btn_generate = ttk.Button(frame_ctrl, text="🚀 Mulai Generate & Simpan", command=self.start_generation_thread)
        self.btn_generate.grid(row=2, column=1, sticky='w', pady=10)
        
        # Log Area
        frame_log = ttk.LabelFrame(self.tab_gen, text="Log Proses", padding=10)
        frame_log.pack(fill='both', expand=True, padx=10, pady=5)
        
        self.log_area = scrolledtext.ScrolledText(frame_log, state='disabled', font=('Consolas', 9))
        self.log_area.pack(fill='both', expand=True)

    def log(self, text):
        self.log_area.config(state='normal')
        self.log_area.insert(tk.END, text + "\n")
        self.log_area.see(tk.END)
        self.log_area.config(state='disabled')

    def browse_file(self):
        f = filedialog.askopenfilename(filetypes=[("Text Files", "*.txt")])
        if f:
            self.entry_file.delete(0, tk.END)
            self.entry_file.insert(0, f)

    def start_generation_thread(self):
        filepath = self.entry_file.get()
        if not os.path.exists(filepath):
            messagebox.showerror("Error", "File tidak ditemukan!")
            return
            
        try:
            count = int(self.spin_count.get())
        except:
            count = 5
            
        self.btn_generate.config(state='disabled')
        self.log("--- MEMULAI PROSES GENERASI ---")
        
        # Jalankan di Thread terpisah agar GUI tidak freeze
        t = threading.Thread(target=self.run_ai_process, args=(filepath, count))
        t.daemon = True
        t.start()

    def run_ai_process(self, filepath, target_count):
        # 1. Load Model
        if not self.ai.load_models(self.log):
            self.root.after(0, lambda: self.btn_generate.config(state='normal'))
            return

        # 2. Read File
        self.log(f"Membaca file: {filepath}...")
        with open(filepath, 'r', encoding='utf-8') as f:
            text = f.read().replace('\n', ' ')
        sentences = [s.strip() for s in re.split(r'(?<=[.!?]) +', text) if len(s) > 20]
        
        # 3. Entity Pool
        self.log(f"Memindai entitas pada {len(sentences)} kalimat...")
        entity_pool = {}
        processed_data = []
        
        results = self.ai.ner_pipeline(sentences)
        for sent, raw_ents in zip(sentences, results):
            sent_info = {"text": sent, "entities": []}
            for ent in raw_ents:
                # Simple truncation fix logic
                word = sent[ent['start']:ent['end']].strip(" .,!?").title()
                if len(word) < 3: continue
                label = ent['entity_group']
                
                if label not in entity_pool: entity_pool[label] = set()
                entity_pool[label].add(word)
                sent_info['entities'].append({"word": word, "label": label})
            processed_data.append(sent_info)

        # 4. Generate Loop
        random.shuffle(processed_data)
        quiz_list = []
        current = 0
        
        for item in processed_data:
            if current >= target_count: break
            if not item['entities']: continue
            
            target = random.choice(item['entities'])
            ans = target['word']
            label = target['label']
            
            # Cari pengecoh
            candidates = list(entity_pool.get(label, set()) - {ans})
            if len(candidates) < 3: continue # Skip jika kurang opsi
            
            self.log(f"Generate soal untuk: {ans} ({label})...")
            
            # Translate & Generate
            try:
                eng_ctx = self.ai.translate(item['text'], 'id', 'en')
                eng_q = self.ai.generate_question(eng_ctx, ans)
                indo_q = self.ai.translate(eng_q, 'en', 'id')
                
                # Cleaning
                if ans.lower() in indo_q.lower():
                    indo_q = re.sub(re.escape(ans), "________", indo_q, flags=re.IGNORECASE)
                
                distractors = random.sample(candidates, 3)
                options = distractors + [ans]
                random.shuffle(options)
                
                quiz_item = {
                    "nomor": current + 1,
                    "soal": indo_q,
                    "kunci": ans,
                    "tipe": label,
                    "pilihan": options
                }
                quiz_list.append(quiz_item)
                current += 1
                self.log(f"-> Berhasil: {indo_q[:30]}...")
                
            except Exception as e:
                self.log(f"-> Gagal generate: {e}")

        # 5. Save DB
        self.log("Menyimpan ke database...")
        new_id, saved_qty = self.ai.save_quiz(quiz_list)
        
        if saved_qty > 0:
            msg = f"SELESAI! {saved_qty} soal tersimpan di ID Kuis: {new_id}"
            self.log(msg)
            self.root.after(0, lambda: messagebox.showinfo("Sukses", msg))
        else:
            self.log("Gagal atau tidak ada soal valid.")
            
        self.root.after(0, lambda: self.btn_generate.config(state='normal'))
        self.root.after(0, self.refresh_quiz_list) # Update tab player

    # ================= PLAYER TAB =================
    def setup_player_tab(self):
        # Header: Pilih Kuis
        frame_top = ttk.Frame(self.tab_play, padding=10)
        frame_top.pack(fill='x')
        
        ttk.Label(frame_top, text="Pilih ID Kuis:").pack(side='left')
        self.combo_quiz = ttk.Combobox(frame_top, state="readonly", width=30)
        self.combo_quiz.pack(side='left', padx=5)
        
        ttk.Button(frame_top, text="🔄 Refresh", command=self.refresh_quiz_list).pack(side='left')
        ttk.Button(frame_top, text="▶️ Mainkan", command=self.start_game).pack(side='left', padx=5)
        
        # Game Area
        self.frame_game = ttk.LabelFrame(self.tab_play, text="Arena Kuis", padding=10)
        self.frame_game.pack(fill='both', expand=True, padx=10, pady=10)
        
        # Info Soal
        self.lbl_info = ttk.Label(self.frame_game, text="Soal 0/0", font=('Arial', 10, 'bold'))
        self.lbl_info.pack(pady=5)
        
        # Pertanyaan
        self.txt_question = tk.Text(self.frame_game, height=4, width=60, font=('Arial', 12), wrap='word', bg='#f0f0f0', bd=0)
        self.txt_question.pack(pady=10)
        
        # Opsi Jawaban (Tombol)
        self.frame_opts = ttk.Frame(self.frame_game)
        self.frame_opts.pack(fill='both', expand=True)
        
        self.opt_buttons = []
        for i in range(4):
            btn = tk.Button(self.frame_opts, text="", font=('Arial', 11), 
                            command=lambda idx=i: self.check_answer(idx), 
                            bg='white', relief='raised', pady=10)
            btn.pack(fill='x', pady=5, padx=20)
            self.opt_buttons.append(btn)

        # Status
        self.lbl_feedback = ttk.Label(self.frame_game, text="", font=('Arial', 12, 'bold'))
        self.lbl_feedback.pack(pady=10)
        
        self.btn_next = ttk.Button(self.frame_game, text="Soal Selanjutnya >>", command=self.next_question, state='disabled')
        self.btn_next.pack(pady=5)

        # Variables
        self.current_questions = []
        self.current_q_index = 0
        self.score = 0
        
        self.refresh_quiz_list()

    def refresh_quiz_list(self):
        try:
            conn = mysql.connector.connect(**DB_CONFIG)
            cursor = conn.cursor()
            cursor.execute("SELECT quiz_id, COUNT(*) as cnt, DATE_FORMAT(created_at, '%Y-%m-%d') as tgl FROM quiz_generated GROUP BY quiz_id ORDER BY quiz_id DESC")
            rows = cursor.fetchall()
            conn.close()
            
            values = [f"ID {r[0]} | {r[1]} Soal | {r[2]}" for r in rows]
            self.combo_quiz['values'] = values
            if values: self.combo_quiz.current(0)
        except Exception as e:
            print("DB Error:", e)

    def start_game(self):
        selection = self.combo_quiz.get()
        if not selection: return
        
        quiz_id = int(selection.split(" ")[1])
        
        # Fetch Questions
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM quiz_generated WHERE quiz_id = %s ORDER BY nomor_pertanyaan ASC", (quiz_id,))
        self.current_questions = cursor.fetchall()
        conn.close()
        
        if not self.current_questions:
            messagebox.showinfo("Info", "Kuis kosong.")
            return
            
        self.current_q_index = 0
        self.score = 0
        self.load_question_ui()

    def load_question_ui(self):
        q = self.current_questions[self.current_q_index]
        total = len(self.current_questions)
        
        self.lbl_info.config(text=f"Soal {self.current_q_index + 1}/{total} | Skor: {self.score}")
        self.lbl_feedback.config(text="", foreground="black")
        self.btn_next.config(state='disabled')
        
        self.txt_question.config(state='normal')
        self.txt_question.delete('1.0', tk.END)
        self.txt_question.insert('1.0', q['pertanyaan'])
        self.txt_question.tag_add("center", "1.0", "end")
        self.txt_question.config(state='disabled')
        
        # Load Options
        opts = [q['pilihan_a'], q['pilihan_b'], q['pilihan_c'], q['pilihan_d']]
        # Filter None
        opts = [o for o in opts if o]
        
        # Reset Buttons
        for btn in self.opt_buttons:
            btn.config(text="", state='disabled', bg='white')
            
        for i, opt_text in enumerate(opts):
            if i < 4:
                self.opt_buttons[i].config(text=opt_text, state='normal', bg='white')
                
        self.current_correct_answer = q['kunci_jawaban']

    def check_answer(self, btn_index):
        selected_text = self.opt_buttons[btn_index].cget('text')
        is_correct = (selected_text == self.current_correct_answer)
        
        if is_correct:
            self.score += 1
            self.lbl_feedback.config(text="BENAR! ✅", foreground="green")
            self.opt_buttons[btn_index].config(bg='#90EE90') # Light Green
        else:
            self.lbl_feedback.config(text=f"SALAH! ❌ Jawabannya: {self.current_correct_answer}", foreground="red")
            self.opt_buttons[btn_index].config(bg='#FFB6C1') # Light Pink
            
        # Disable all buttons after answering
        for btn in self.opt_buttons:
            btn.config(state='disabled')
            
        self.btn_next.config(state='normal')

    def next_question(self):
        self.current_q_index += 1
        if self.current_q_index < len(self.current_questions):
            self.load_question_ui()
        else:
            final_score = (self.score / len(self.current_questions)) * 100
            messagebox.showinfo("Selesai", f"Kuis Selesai!\nSkor Akhir: {self.score} ({int(final_score)}%)")
            self.lbl_info.config(text=f"SELESAI | Skor Akhir: {self.score}")
            self.lbl_feedback.config(text="Permainan Berakhir", foreground="blue")
            self.btn_next.config(state='disabled')

# --- MAIN LOOP ---
if __name__ == "__main__":
    root = tk.Tk()
    app = WayangQuizApp(root)
    root.mainloop()