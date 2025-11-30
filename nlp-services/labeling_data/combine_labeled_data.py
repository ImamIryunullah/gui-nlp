import json
import os
import glob

# Konfigurasi Path
input_folder = 'dataset/labeled'
output_folder = 'dataset/ready_to_train'
output_filename = 'merged_wayang_ner.json'

# Buat folder output jika belum ada
os.makedirs(output_folder, exist_ok=True)

merged_data = []
seen_sentences = set() # Untuk mencegah duplikasi kalimat

# Mencari semua file json di folder input
json_files = glob.glob(os.path.join(input_folder, '*.json'))

print(f"Ditemukan {len(json_files)} file: {[os.path.basename(f) for f in json_files]}")

for filepath in json_files:
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
        
        for item in data:
            sentence = item.get('sentence', '').strip()
            status = item.get('status', '')
            
            # Validasi 1: Kalimat tidak boleh kosong
            if not sentence:
                continue

            # Validasi 2: Cek Duplikasi
            if sentence in seen_sentences:
                continue
            
            # LOGIKA PENGGABUNGAN
            final_item = None
            
            # Jika status DONE -> Ambil apa adanya
            if status == 'done':
                final_item = {
                    "sentence": sentence,
                    "entities": item.get('entities', [])
                }
            
            # Jika status SKIPPED -> Jadikan sampel negatif (Entities kosong)
            # Pastikan 'skipped' bukan karena teks sampah (misal: "Halaman 1", "BAB II")
            # Kita asumsikan skipped = kalimat valid tapi tidak ada entitas
            elif status == 'skipped':
                # Opsional: Filter kalimat terlalu pendek jika dianggap sampah
                if len(sentence.split()) > 2: 
                    final_item = {
                        "sentence": sentence,
                        "entities": [] # Paksa kosong
                    }
            
            if final_item:
                merged_data.append(final_item)
                seen_sentences.add(sentence)

# Simpan hasil gabungan
output_path = os.path.join(output_folder, output_filename)
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(merged_data, f, indent=2, ensure_ascii=False)

# Statistik Singkat
count_positive = sum(1 for x in merged_data if len(x['entities']) > 0)
count_negative = sum(1 for x in merged_data if len(x['entities']) == 0)

print("-" * 30)
print(f"SUKSES! Data digabungkan ke: {output_path}")
print(f"Total Kalimat: {len(merged_data)}")
print(f"Kalimat dengan Entitas (Positive): {count_positive}")
print(f"Kalimat Tanpa Entitas (Negative): {count_negative}")
print("-" * 30)
print("Tips: Idealnya rasio Negative tidak lebih dari 30-40% dari total data.")
print("Jika terlalu banyak Negative, model jadi malas memprediksi.")