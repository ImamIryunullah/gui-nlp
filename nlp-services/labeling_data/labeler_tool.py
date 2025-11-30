import os
import json
import nltk
from pathlib import Path

# Setup NLTK untuk pemecah kalimat
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    nltk.download('punkt_tab')

# --- KONFIGURASI FOLDER ---
RAW_DIR = Path('./dataset/raw')        # Tempat file txt asli
LABELED_DIR = Path('./dataset/labeled') # Tempat menyimpan progress (JSON)

# Buat folder jika belum ada
RAW_DIR.mkdir(parents=True, exist_ok=True)
LABELED_DIR.mkdir(parents=True, exist_ok=True)

def load_raw_files():
    """Mengambil daftar file .txt dari folder raw"""
    files = list(RAW_DIR.glob('*.txt'))
    if not files:
        print(f"TIDAK ADA FILE DI {RAW_DIR.resolve()}")
        print("Silakan masukkan file .txt cerita Anda ke folder tersebut.")
        return []
    return files

def load_or_create_project(raw_file_path):
    """
    Cek apakah sudah ada file progress (JSON) untuk cerita ini.
    Jika ada: Load isinya (untuk melanjutkan).
    Jika tidak: Baca raw txt, pecah kalimat, buat struktur data baru.
    """
    filename = raw_file_path.stem # nama file tanpa .txt
    json_path = LABELED_DIR / f"{filename}_progress.json"

    # SKENARIO 1: Melanjutkan (File JSON sudah ada)
    if json_path.exists():
        print(f"\n[INFO] Menemukan progress tersimpan untuk '{filename}'.")
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data, json_path

    # SKENARIO 2: Baru (Belum ada file JSON)
    print(f"\n[INFO] Membuat project baru untuk '{filename}'...")
    text = raw_file_path.read_text(encoding='utf-8').strip()
    sentences = nltk.sent_tokenize(text)
    
    # Struktur data awal
    data = []
    for sent in sentences:
        # Bersihkan whitespace berlebih
        clean_sent = sent.strip().replace('\n', ' ')
        if len(clean_sent) < 2: continue # Skip kalimat sampah
        
        data.append({
            "sentence": clean_sent,
            "status": "pending",  # pending | done | skipped
            "entities": []        # list of {text, label, start, end}
        })
    
    # Simpan inisialisasi awal
    save_progress(data, json_path)
    return data, json_path

def save_progress(data, json_path):
    """Menyimpan data ke file JSON"""
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def labeling_session(data, json_path):
    """Loop utama proses pelabelan"""
    total = len(data)
    
    for idx, item in enumerate(data):
        # 1. Cek Status: Jika sudah done/skipped, lewati
        if item['status'] != 'pending':
            continue

        # 2. Tampilkan Interface
        print("\n" + "="*60)
        print(f"PROGRESS: Kalimat {idx+1}/{total}")
        print("="*60)
        print(f"KALIMAT: \"{item['sentence']}\"")
        print("-" * 60)
        print("OPSI:")
        print(" [y]   Mulai melabeli kalimat ini")
        print(" [s]   SKIP (Tandai 'skipped' agar tidak ditanya lagi)")
        print(" [q]   STOP & KELUAR (Simpan progress)")
        
        choice = input("Pilihan Anda > ").lower().strip()

        if choice == 'q':
            print("Menyimpan progress dan keluar...")
            save_progress(data, json_path)
            return False # Signal untuk berhenti total

        elif choice == 's':
            item['status'] = 'skipped'
            save_progress(data, json_path)
            print("Kalimat di-skip.")

        elif choice == 'y':
            entities = []
            sentence_text = item['sentence']
            
            while True:
                print(f"\nKalimat: \"{sentence_text}\"")
                print("Ketik kata/frasa yang mau dilabeli (atau ketik 'ok' jika selesai):")
                word_input = input("Kata > ").strip()

                if word_input.lower() == 'ok':
                    break
                
                if word_input not in sentence_text:
                    print("⚠️  Kata tidak ditemukan di kalimat! Coba lagi (perhatikan huruf besar/kecil).")
                    continue
                
                # Menemukan posisi kata (start index)
                # Catatan: Ini mengambil kejadian pertama kata tersebut.
                start_index = sentence_text.find(word_input)
                end_index = start_index + len(word_input)

                print(f"Label untuk '{word_input}'? (misal: PER, LOC, ORG, OTH)")
                label_input = input("Label > ").upper().strip()

                entities.append({
                    "text": word_input,
                    "label": label_input,
                    "start": start_index,
                    "end": end_index
                })
                print(f"✅ Disimpan: {word_input} -> {label_input}")

            # Selesai melabeli satu kalimat
            item['entities'] = entities
            item['status'] = 'done'
            save_progress(data, json_path)
            print("Data kalimat tersimpan!")

        else:
            print("Pilihan tidak valid.")

    print("\n🎉 SELAMAT! Semua kalimat dalam file ini sudah diproses!")
    return True

# --- MAIN PROGRAM ---
def main():
    while True:
        print("\n=== NER DATASET ANNOTATOR TOOL ===")
        files = load_raw_files()
        if not files: break

        print("Pilih file untuk dikerjakan:")
        for i, f in enumerate(files):
            print(f"[{i+1}] {f.name}")
        print("[0] Keluar")

        try:
            choice = int(input("Pilih nomor > "))
            if choice == 0: break
            
            selected_file = files[choice-1]
            
            # Load Data
            data, json_path = load_or_create_project(selected_file)
            
            # Mulai Sesi
            is_finished = labeling_session(data, json_path)
            
            if not is_finished:
                break # User memilih quit di tengah jalan

        except (ValueError, IndexError):
            print("Input salah.")

if __name__ == "__main__":
    main()