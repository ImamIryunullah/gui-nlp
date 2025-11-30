// src/pages/LandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const quizzes = [
  {
    id: 1,
    title: "Pengenalan Tokoh Wayang",
    description: "Kuis dasar untuk mengenal tokoh-tokoh utama dalam dunia wayang.",
    questions: 10,
    duration: "10 menit",
    level: "Pemula",
  },
  {
    id: 2,
    title: "Cerita Mahabharata",
    description:
      "Uji pemahamanmu tentang alur cerita Mahabharata dan konflik di dalamnya.",
    questions: 15,
    duration: "15 menit",
    level: "Menengah",
  },
  {
    id: 3,
    title: "Kisah Ramayana",
    description:
      "Kuis seputar tokoh dan perjalanan dalam epos Ramayana versi wayang.",
    questions: 12,
    duration: "12 menit",
    level: "Pemula",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();

  const handleStartQuiz = (quizId) => navigate(`/quiz/${quizId}`);

  return (
    <div className="min-h-screen w-screen bg-[#f3f6ff] text-slate-900">
      {/* Soft background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-24 -left-10 w-72 h-72 bg-[#dbe6ff] rounded-full blur-3xl opacity-70" />
        <div className="absolute -bottom-24 -right-10 w-80 h-80 bg-[#c7e5ff] rounded-full blur-3xl opacity-80" />
      </div>

      {/* NAVBAR */}
      <header className="w-full border-b border-[#dde5ff] bg-white/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#4f7cff] to-[#37b4ff] flex items-center justify-center text-base font-semibold text-white">
              QW
            </div>
            <div>
              <p className="text-[13px] uppercase tracking-[0.18em] text-slate-500">
                Wayang Learning
              </p>
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                Quiz Wayang
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden md:inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition">
              Dokumentasi
            </button>
            <button
            onClick={() => navigate("/admin/stories")}
            className="inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-5 py-2.5 text-sm md:text-base font-semibold text-white hover:bg-[#1e40af] transition"
            >
            Login
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full flex justify-center px-4 md:px-6 lg:px-8 py-12 md:py-16">
        <div className="w-full max-w-6xl flex flex-col gap-16">

          {/* HERO SECTION */}
          <section className="grid grid-cols-1 lg:grid-cols-[1.5fr,1.2fr] gap-16 items-center">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dbe5ff] bg-white/70 px-4 py-[7px]">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <p className="text-[13px] uppercase tracking-[0.22em] text-slate-600">
                  Belajar budaya · LLM & NLP
                </p>
              </div>

              <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold leading-tight text-slate-900">
                Kuis Wayang interaktif dengan{" "}
                <span className="bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0ea5e9] bg-clip-text text-transparent">
                  kecerdasan buatan
                </span>
                .
              </h2>

              <p className="text-lg md:text-xl text-slate-700 max-w-2xl leading-relaxed">
                Soal dibuat otomatis dari teks cerita wayang. Sistem menilai jawabanmu
                berdasarkan <span className="font-semibold">kemiripan makna</span>, bukan sekadar
                kecocokan kata.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => handleStartQuiz(quizzes[0].id)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0ea5e9] px-7 py-3.5 text-base md:text-lg font-semibold text-white shadow-[0_18px_45px_rgba(37,99,235,0.5)] hover:brightness-110 transition"
                >
                  Mulai Kuis Pertama ↗
                </button>

                <button
                  onClick={() =>
                    document.getElementById("quiz-list").scrollIntoView({ behavior: "smooth" })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#c4d4ff] bg-white px-7 py-3.5 text-base md:text-lg font-semibold text-white shadow-sm hover:bg-white/90 hover:border-[#9fb8ff] transition"
                >
                  Lihat semua kuis
                </button>
              </div>
            </div>

            {/* Preview card */}
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-[#bfdbfe]/70 via-[#e0f2fe]/60 to-[#e0e7ff]/70 blur-3xl rounded-3xl opacity-70" />

              <div className="relative rounded-[26px] border border-white/80 bg-white/85 backdrop-blur-xl shadow-[0_22px_60px_rgba(148,163,184,0.55)] px-7 py-7 space-y-6">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-[0.2em]">
                    Preview Kuis
                  </p>
                  <h3 className="text-2xl font-semibold text-slate-900 mt-1">
                    Pengenalan Tokoh Wayang
                  </h3>
                  <p className="text-base text-slate-600 mt-2">
                    10 soal · Level Pemula · Durasi ±10 menit
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-[#dde7ff] bg-[#f5f7ff] px-4 py-4">
                    <p className="text-sm text-slate-500">Jumlah Soal</p>
                    <p className="text-2xl md:text-3xl font-semibold text-slate-900 mt-1">
                      10
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#bae6e0] bg-[#f1fbf8] px-4 py-4">
                    <p className="text-sm text-emerald-700">Durasi</p>
                    <p className="text-2xl md:text-3xl font-semibold text-emerald-900 mt-1">
                      10 mnt
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#c7e1ff] bg-[#f2f7ff] px-4 py-4">
                    <p className="text-sm text-sky-700">Level</p>
                    <p className="text-2xl md:text-3xl font-semibold text-sky-900 mt-1">
                      Pemula
                    </p>
                  </div>
                </div>

                <p className="text-base leading-relaxed rounded-2xl border border-[#dde5ff] bg-white/90 px-4 py-3 text-slate-900">
                  <span className="font-semibold">
                    “Jawabanmu berbeda kata, tetapi maknanya sama.”
                  </span>{" "}
                  Sistem tetap menganggap jawabanmu{" "}
                  <span className="text-emerald-600 font-semibold">benar</span>.
                </p>

                <button
                  onClick={() => handleStartQuiz(quizzes[0].id)}
                  className="w-full rounded-2xl bg-[#2563eb] px-6 py-3.5 text-base md:text-lg font-semibold text-white hover:bg-[#1d4ed8] shadow-[0_16px_40px_rgba(37,99,235,0.55)] transition"
                >
                  Kerjakan kuis ini sekarang
                </button>
              </div>
            </div>
          </section>

          {/* QUIZ LIST SECTION */}
          <section id="quiz-list" className="space-y-7">
            <h3 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Pilih sesi kuis yang ingin kamu mulai
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quizzes.map((quiz) => (
                <article
                  key={quiz.id}
                  className="group rounded-2xl border border-[#dde5ff] bg-white/90 backdrop-blur-lg p-6 flex flex-col hover:shadow-[0_20px_45px_rgba(148,163,184,0.45)] hover:border-[#b4c3ff] hover:-translate-y-1.5 transition"
                >
                  {/* Konten card + badges */}
                  <div className="flex-1 flex flex-col gap-3">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">
                        Kuis #{quiz.id}
                      </p>
                      <h4 className="text-xl font-semibold text-slate-900">
                        {quiz.title}
                      </h4>
                      <p className="text-base text-slate-700 mt-2 leading-relaxed">
                        {quiz.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 text-sm md:text-base font-medium mt-1">
                      <span className="px-3 py-1.5 rounded-full bg-[#f5f7ff] border border-[#d7e0ff] text-slate-800">
                        {quiz.questions} soal
                      </span>
                      <span className="px-3 py-1.5 rounded-full bg-[#f1fbf8] border border-[#c6efe1] text-slate-800">
                        {quiz.duration}
                      </span>
                      <span className="px-3 py-1.5 rounded-full bg-[#f2f7ff] border border-[#c5e8fb] text-slate-800">
                        Level: {quiz.level}
                      </span>
                    </div>
                  </div>

                  {/* Button selalu di bagian bawah card */}
                  <button
                    onClick={() => handleStartQuiz(quiz.id)}
                    className="w-full mt-4 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0ea5e9] px-4 py-3 text-base font-semibold text-white shadow-md hover:brightness-110 transition"
                  >
                    Mulai Kuis →
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section className="space-y-7 pb-14">
            <h3 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Cara kerja sistem
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  step: "1",
                  title: "Admin unggah teks cerita wayang",
                  desc: "Teks diunggah melalui halaman admin lalu disimpan sebagai sumber cerita.",
                },
                {
                  step: "2",
                  title: "LLM membuat soal otomatis",
                  desc: "Model AI membaca cerita dan menghasilkan soal beserta kunci jawaban.",
                },
                {
                  step: "3",
                  title: "Jawaban dinilai oleh NLP",
                  desc: "Jawaban kamu dibandingkan maknanya dengan kunci, bukan hanya kata per kata.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-[#dde5ff] bg-white/90 backdrop-blur-lg p-6 shadow-[0_18px_40px_rgba(148,163,184,0.35)]"
                >
                  <div className="absolute -top-3 left-5 h-9 w-9 flex items-center justify-center rounded-full bg-[#2563eb] text-white text-sm font-semibold shadow-md">
                    {item.step}
                  </div>

                  <h4 className="mt-3 text-xl font-semibold text-slate-900">
                    {item.title}
                  </h4>

                  <p className="text-base text-slate-700 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
