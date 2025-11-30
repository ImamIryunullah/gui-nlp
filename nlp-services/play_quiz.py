import mysql.connector
import time
import os

# --- KONFIGURASI DATABASE ---
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'db_quiz_wayang'
}

# --- WARNA TERMINAL ---
class Color:
    HEADER = '\033[95m'
    BLUE = '\033[94m'
    GREEN = '\033[92m'
    RED = '\033[91m'
    BOLD = '\033[1m'
    END = '\033[0m'

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

def list_available_quizzes():
    """Menampilkan daftar ID kuis yang tersedia beserta jumlah soalnya"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Hitung jumlah soal per quiz_id
    query = """
        SELECT quiz_id, COUNT(*) as jumlah_soal, MAX(created_at) as tgl 
        FROM quiz_generated 
        GROUP BY quiz_id 
        ORDER BY quiz_id DESC
    """
    cursor.execute(query)
    results = cursor.fetchall()
    
    print(f"\n{Color.HEADER}=== DAFTAR KUIS TERSEDIA ==={Color.END}")
    if not results:
        print("Belum ada data kuis di database.")
        return []
        
    available_ids = []
    print(f"{'ID':<5} | {'Jml Soal':<10} | {'Tanggal Dibuat'}")
    print("-" * 40)
    for row in results:
        q_id, count, tgl = row
        available_ids.append(q_id)
        print(f"{q_id:<5} | {count:<10} | {tgl}")
    
    cursor.close()
    conn.close()
    return available_ids

def get_questions(quiz_id):
    """Mengambil soal berdasarkan ID"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True) # Dictionary cursor agar bisa panggil nama kolom
    
    query = "SELECT * FROM quiz_generated WHERE quiz_id = %s ORDER BY nomor_pertanyaan ASC"
    cursor.execute(query, (quiz_id,))
    questions = cursor.fetchall()
    
    cursor.close()
    conn.close()
    return questions

def play_game():
    os.system('cls' if os.name == 'nt' else 'clear') # Bersihkan layar
    
    # 1. Pilih Kuis
    available_ids = list_available_quizzes()
    if not available_ids:
        return

    while True:
        try:
            choice = int(input(f"\n{Color.BLUE}Pilih ID Kuis yang ingin dimainkan: {Color.END}"))
            if choice in available_ids:
                selected_quiz_id = choice
                break
            else:
                print(f"{Color.RED}ID tidak ditemukan.{Color.END}")
        except ValueError:
            print("Masukkan angka.")

    # 2. Load Soal
    questions = get_questions(selected_quiz_id)
    score = 0
    total = len(questions)
    
    print(f"\n{Color.BOLD}Mulai Kuis ID {selected_quiz_id}... Semangat!{Color.END}\n")
    time.sleep(1)

    # 3. Loop Pertanyaan
    for idx, q in enumerate(questions, 1):
        print("="*50)
        print(f"Soal {idx}/{total} [{q['label_ner']}]")
        print(f"{Color.BOLD}{q['pertanyaan']}{Color.END}")
        print("-" * 20)
        
        # Mapping Pilihan ke Huruf
        options_map = {}
        valid_inputs = []
        
        # Tampilkan opsi yang tidak NULL
        # Option A
        if q['pilihan_a']:
            print(f"A. {q['pilihan_a']}")
            options_map['A'] = q['pilihan_a']
            valid_inputs.append('A')
            
        # Option B
        if q['pilihan_b']:
            print(f"B. {q['pilihan_b']}")
            options_map['B'] = q['pilihan_b']
            valid_inputs.append('B')
            
        # Option C
        if q['pilihan_c']:
            print(f"C. {q['pilihan_c']}")
            options_map['C'] = q['pilihan_c']
            valid_inputs.append('C')
            
        # Option D
        if q['pilihan_d']:
            print(f"D. {q['pilihan_d']}")
            options_map['D'] = q['pilihan_d']
            valid_inputs.append('D')
            
        # 4. Input User
        user_answer = ""
        while user_answer not in valid_inputs:
            user_answer = input(f"\nJawab ({'/'.join(valid_inputs)}): ").upper().strip()
        
        # 5. Cek Jawaban
        selected_text = options_map[user_answer] # Ambil teks dari pilihan user (misal: "Arjuna")
        correct_text = q['kunci_jawaban']        # Kunci dari DB (misal: "Arjuna")
        
        # Logika Pencocokan
        if selected_text == correct_text:
            print(f"{Color.GREEN}✔ BENAR!{Color.END}")
            score += 1
        else:
            print(f"{Color.RED}✘ SALAH!{Color.END}")
            print(f"Jawaban yang benar adalah: {Color.BOLD}{correct_text}{Color.END}")
        
        time.sleep(1) 
        print("\n")

    # 6. Hasil Akhir
    print("="*50)
    final_score = (score / total) * 100
    print(f"{Color.HEADER}KUIS SELESAI!{Color.END}")
    print(f"Skor Kamu: {score}/{total} ({int(final_score)}%)")
    
    if final_score == 100:
        print("Luar Biasa! Sempurna!")
    elif final_score >= 80:
        print("Hebat! Pengetahuan wayangmu luas.")
    else:
        print("Coba lagi ya, jangan menyerah!")
    print("="*50)

if __name__ == "__main__":
    try:
        play_game()
    except KeyboardInterrupt:
        print("\nKeluar dari permainan.")
    except mysql.connector.Error as err:
        print(f"Error Database: {err}")