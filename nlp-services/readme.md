# 🧠 NLP Wayang Quiz Generator

Proyek ini adalah generator kuis otomatis berbasis AI yang menggunakan teks cerita pewayangan. Sistem ini menggabungkan **Named Entity Recognition (NER)** untuk mendeteksi entitas (Tokoh, Tempat, Pusaka) dan **Question Generation (T5)** untuk membuat pertanyaan.

---

## ⚠️ PENTING: File Model Tidak Ada di GitHub

Repository ini **TIDAK MENYERTAKAN** file model *Machine Learning* (`pytorch_model.bin`, `spiece.model`, dll) karena ukurannya yang sangat besar (>1 GB) dan melebihi batas limit upload GitHub.

Tanpa file model tersebut, kode Python **tidak akan bisa berjalan**.

### 📥 Langkah 1: Download Model
Silakan unduh folder model lengkap melalui Google Drive di bawah ini:

👉 **[DOWNLOAD MODEL DI SINI](https://drive.google.com/drive/folders/1nCBY5mCoOu4KJ_jDUKNSnyaNIFpDw90d?usp=sharing)**

---

## 📂 Langkah 2: Struktur Folder Lengkap

Setelah Anda mengunduh model dari link di atas dan men-clone repository ini, pastikan Anda menyusun folder **persis** seperti struktur di bawah ini. 

```text
nlp-services/
│
├── .gitignore                  ✅ Konfigurasi Git
├── requirements.txt            ✅ Daftar library Python
├── readme.md                   ✅ Dokumentasi ini
│
├── dataset/                    ✅ Folder dataset untuk Training
│   ├── raw/                    (Teks cerita asli)
│   ├── labeled/                (Data hasil label manual)
│   └── ready_to_train/         (Data gabungan siap training)
│
├── dataset_test/               ✅ Teks input untuk Generator Soal
│   ├── teks_wayang1.txt
│   └── teks_wayang2.txt
│
├── labeling_data/              ✅ Tools bantuan labeling
│
├── models/                     📂 FOLDER MODEL
│   │
|   ├── indobert-ner/
|   |
│   ├── indobert-ner-wayang-v1/
│   │   └── final_model/        
│   │       ├── config.json
│   │       ├── pytorch_model.bin
│   │       ├── special_tokens_map.json
│   │       ├── tokenizer.json
│   │       ├── tokenizer_config.json
│   │       └── vocab.txt
│   │
│   └── t5-base-finetuned-question-generation-ap/
│       ├── config.json        
│       ├── generation_config.json
│       ├── pytorch_model.bin
│       ├── special_tokens_map.json
│       ├── spiece.model    
│       ├── tokenizer.json
│       └── tokenizer_config.json
│
├── finetune.py                 ✅ Script Training NER
├── quiz_generate.py            ✅ Script Generator Soal (Database & Interactive)
└── play_quiz.py                ✅ Script Simulasi Kuis di Terminal