// src/pages/ResultPage.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // Ambil data dari location.state (dikirim dari Quiz Page)
  const state = location.state || {};

  const {
    quizTitle = "Pengenalan Tokoh Wayang",
    score = 82,
    maxScore = 100,
    totalQuestions = 10,
    correctCount = 8,
    duration = "09:34",
    semanticScore = 0.86,
    details = [],
  } = state;

  const percentage = Math.round((score / maxScore) * 100);
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  const statusLabel =
    percentage >= 80
      ? "Keren! Pemahamanmu sangat baik."
      : percentage >= 60
      ? "Cukup baik, masih bisa ditingkatkan."
      : "Perlu mengulang agar lebih paham.";

  const statusColor =
    percentage >= 80
      ? "text-emerald-600 bg-emerald-50 border-emerald-200"
      : percentage >= 60
      ? "text-amber-600 bg-amber-50 border-amber-200"
      : "text-rose-600 bg-rose-50 border-rose-200";

  const handleBackHome = () => navigate("/");
  const handleRetryQuiz = () => {
    if (state.quizId) {
      navigate(`/quiz/${state.quizId}`);
    } else {
      // fallback: balik ke landing kalau tidak ada quizId
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#f3f6ff] text-slate-900">
      {/* Background */}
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
                Hasil Kuis
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleBackHome}
              className="inline-flex items-center gap-2 rounded-full border border-[#c4d4ff] bg-white px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/90 hover:border-[#9fb8ff] transition"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="w-full flex justify-center px-4 md:px-6 lg:px-8 py-10 md:py-14">
        <div className="w-full max-w-6xl flex flex-col gap-10">
          {/* TOP SUMMARY */}
          <section className="grid grid-cols-1 lg:grid-cols-[1.4fr,1.6fr] gap-8 items-start">
            {/* Score Card */}
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-[#bfdbfe]/70 via-[#e0f2fe]/60 to-[#e0e7ff]/70 blur-3xl rounded-3xl opacity-70" />
              <div className="relative rounded-[26px] border border-white/80 bg-white/90 backdrop-blur-xl shadow-[0_22px_60px_rgba(148,163,184,0.55)] px-7 py-7 space-y-6">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-[0.2em]">
                    Hasil Akhir
                  </p>
                  <h2 className="text-2xl md:text-3xl font-semibold text-slate-900">
                    {quizTitle}
                  </h2>
                  <p className="text-base text-slate-600">
                    Berikut adalah ringkasan performamu pada kuis ini.
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  {/* Big score circle */}
                  <div className="relative flex-shrink-0">
                    <div className="h-28 w-28 md:h-32 md:w-32 rounded-full bg-gradient-to-br from-[#2563eb] to-[#4f46e5] flex items-center justify-center text-white shadow-[0_18px_45px_rgba(37,99,235,0.55)]">
                      <div className="text-center">
                        <p className="text-3xl md:text-4xl font-bold leading-none">
                          {score}
                        </p>
                        <p className="text-sm md:text-base font-medium opacity-90">
                          /{maxScore}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats beside */}
                  <div className="flex-1 grid grid-cols-2 gap-3 text-sm md:text-base">
                    <div className="rounded-2xl border border-[#dde7ff] bg-[#f5f7ff] px-4 py-3">
                      <p className="text-slate-500">Persentase</p>
                      <p className="text-xl font-semibold text-slate-900">
                        {percentage}%
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#ccebdd] bg-[#f4fbf7] px-4 py-3">
                      <p className="text-emerald-700">Jawaban Benar</p>
                      <p className="text-xl font-semibold text-emerald-900">
                        {correctCount}/{totalQuestions}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#d3e9ff] bg-[#f3f8ff] px-4 py-3">
                      <p className="text-sky-700">Akurasi</p>
                      <p className="text-xl font-semibold text-sky-900">
                        {accuracy}%
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#e0e7ff] bg-white px-4 py-3">
                      <p className="text-slate-500">Durasi</p>
                      <p className="text-xl font-semibold text-slate-900">
                        {duration}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Semantic score & status */}
                <div className="space-y-3">
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${statusColor}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    <span>{statusLabel}</span>
                  </div>

                  <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                    Nilai di atas juga mempertimbangkan{" "}
                    <span className="font-semibold">kemiripan semantik</span>{" "}
                    antara jawabanmu dan kunci. Meskipun pilihan kata berbeda,
                    jawaban yang maknanya mendekati kunci tetap dianggap benar.
                  </p>

                  <div className="rounded-2xl border border-[#dde5ff] bg-white/90 px-4 py-3 text-sm md:text-base flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-sm">
                        Perkiraan skor semantik
                      </p>
                      <p className="text-xl font-semibold text-slate-900">
                        {(semanticScore * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="text-right text-xs md:text-sm text-slate-500 max-w-xs">
                      Semakin tinggi, semakin konsisten makna jawabanmu dengan
                      kunci, meski kata-katanya berbeda.
                    </div>
                  </div>
                </div>

                {/* CTA buttons */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={handleRetryQuiz}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0ea5e9] px-6 py-2.5 text-sm md:text-base font-semibold text-white shadow-md hover:brightness-110 transition"
                  >
                    Coba Lagi Kuis Ini
                  </button>
                  <button
                    onClick={handleBackHome}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#c4d4ff] bg-white px-5 py-2.5 text-sm md:text-base font-semibold text-white hover:bg-white/90 hover:border-[#9fb8ff] transition"
                  >
                    Pilih Kuis Lain
                  </button>
                </div>
              </div>
            </div>

            {/* Quick semantic explanation / tips */}
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#dde5ff] bg-white/90 px-6 py-5 shadow-sm">
                <h3 className="text-lg md:text-xl font-semibold text-slate-900 mb-2">
                  Bagaimana jawabanmu dinilai?
                </h3>
                <p className="text-sm md:text-base text-slate-700 leading-relaxed">
                  Sistem menggunakan model <span className="font-semibold">
                    NLP & word embedding
                  </span>{" "}
                  untuk menghitung <span className="font-semibold">
                    kedekatan makna
                  </span>{" "}
                  antara jawabanmu dan kunci. Jadi:
                </p>
                <ul className="mt-2 text-sm md:text-base text-slate-700 space-y-1 list-disc list-inside">
                  <li>Jawaban dengan kata berbeda tapi makna sama → tetap benar.</li>
                  <li>Jawaban yang setengah benar → bisa mendapat status “mendekati”.</li>
                  <li>Jawaban jauh dari konteks → dinilai salah.</li>
                </ul>
              </div>

              <div className="rounded-3xl border border-[#e5e7eb] bg-white px-6 py-5 shadow-sm">
                <h4 className="text-base md:text-lg font-semibold text-slate-900 mb-1">
                  Tips meningkatkan skor
                </h4>
                <ul className="text-sm md:text-base text-slate-700 space-y-1 list-disc list-inside">
                  <li>Baca kembali ringkasan cerita wayang sebelum mengerjakan.</li>
                  <li>Gunakan kalimat yang jelas dan langsung ke inti jawaban.</li>
                  <li>Perhatikan tokoh, peran, dan alur utama cerita.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* DETAIL PER SOAL */}
          <section className="space-y-4 pb-10">
            <div className="flex items-center justify-between">
              <h3 className="text-xl md:text-2xl font-semibold text-slate-900">
                Detail Jawaban per Soal
              </h3>
              <p className="text-xs md:text-sm text-slate-500">
                *Hijau = benar, kuning = mendekati, merah = salah.
              </p>
            </div>

            <div className="space-y-4">
              {(details.length ? details : getDummyDetails()).map((item, idx) => {
                const sim = item.similarity ?? 0;
                let badgeColor =
                  "bg-emerald-50 text-emerald-700 border-emerald-200";
                let badgeText = "Benar";

                if (!item.isCorrect) {
                  if (sim >= 0.6) {
                    badgeColor = "bg-amber-50 text-amber-700 border-amber-200";
                    badgeText = "Mendekati";
                  } else {
                    badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
                    badgeText = "Salah";
                  }
                }

                return (
                  <article
                    key={item.number ?? idx}
                    className="rounded-2xl border border-[#dde5ff] bg-white/95 px-5 py-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-sm md:text-base font-semibold text-slate-500">
                          Soal {item.number ?? idx + 1}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs md:text-sm font-medium ${badgeColor}`}
                        >
                          {badgeText}
                        </span>
                      </div>
                      <span className="text-xs md:text-sm text-slate-500">
                        Skor semantik: {(sim * 100).toFixed(0)}%
                      </span>
                    </div>

                    <p className="text-sm md:text-base font-semibold text-slate-900 mb-2">
                      {item.question}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm md:text-base">
                      <div className="rounded-xl bg-[#f9fafb] border border-[#e5e7eb] px-3 py-2">
                        <p className="text-xs md:text-sm text-slate-500 mb-1">
                          Jawabanmu
                        </p>
                        <p className="text-white">
                          {item.userAnswer || <span className="italic text-slate-400">Kosong</span>}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#f1f5f9] border border-[#e2e8f0] px-3 py-2">
                        <p className="text-xs md:text-sm text-slate-500 mb-1">
                          Kunci jawaban
                        </p>
                        <p className="text-slate-900">{item.correctAnswer}</p>
                      </div>
                    </div>

                    {item.feedback && (
                      <p className="mt-2 text-xs md:text-sm text-slate-600">
                        <span className="font-semibold">Catatan: </span>
                        {item.feedback}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

/**
 * Dummy detail jika location.state.details tidak ada,
 * biar halaman tidak error saat diakses langsung.
 */
function getDummyDetails() {
  return [
    {
      number: 1,
      question: "Siapa tokoh Pandawa yang terkenal dengan keahlian memanah?",
      userAnswer: "Arjuna",
      correctAnswer: "Arjuna",
      isCorrect: true,
      similarity: 0.97,
      feedback: "Jawabanmu tepat dan sangat dekat dengan kunci.",
    },
    {
      number: 2,
      question: "Apa peran Semar dalam dunia pewayangan?",
      userAnswer: "Pengasuh para ksatria dan penasihat bijak.",
      correctAnswer: "Pengasuh dan penasihat para Pandawa.",
      isCorrect: true,
      similarity: 0.88,
      feedback:
        "Makna jawabanmu sesuai dengan kunci, meski susunan kalimat sedikit berbeda.",
    },
    {
      number: 3,
      question: "Di mana berlangsungnya perang Baratayuda?",
      userAnswer: "Di Kurusetra",
      correctAnswer: "Di medan Kuruksetra",
      isCorrect: false,
      similarity: 0.65,
      feedback:
        "Jawabanmu sudah mengarah ke lokasi yang sama, tetapi masih dianggap mendekati.",
    },
  ];
}
