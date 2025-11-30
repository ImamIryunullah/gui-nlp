// src/pages/QuizPlayPage.jsx
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const dummyQuestions = [
  {
    id: 1,
    type: "mcq",
    question: "Siapa tokoh utama dalam cerita wayang Pandawa?",
    options: ["Bima", "Arjuna", "Yudistira", "Nakula"],
    correctAnswer: "Arjuna", // ⬅️ tambahkan kunci
  },
  {
    id: 2,
    type: "short",
    question: "Apa nama kerajaan tempat Pandawa berasal?",
    correctAnswer: "Amarta", // ⬅️ tambahkan kunci
  },
];

export default function QuizPlayPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const navigate = useNavigate();
  const { storyId } = useParams(); // bisa kirim ke result kalau mau

  const currentQuestion = dummyQuestions[currentIndex];
  const totalQuestions = dummyQuestions.length;

  const handleSelectOption = (option) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: option,
    }));
  };

  const handleShortAnswer = (e) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: e.target.value,
    }));
  };

  const goNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleSubmit = () => {
    // Frontend only: hitung nilai sederhana dulu
    const maxScore = 100;
    const perQuestionScore = maxScore / totalQuestions;

    let correctCount = 0;
    const details = dummyQuestions.map((q, idx) => {
      const userAnswerRaw = answers[q.id] ?? "";
      const userAnswer = typeof userAnswerRaw === "string" ? userAnswerRaw.trim() : userAnswerRaw;
      const correctAnswer = q.correctAnswer;

      let isCorrect = false;
      let similarity = 0;

      if (q.type === "mcq") {
        isCorrect = userAnswer === correctAnswer;
        similarity = isCorrect ? 0.98 : 0.3; // dummy semantic score
      } else {
        // short answer: cek case-insensitive + simple contains
        const uaLower = userAnswer.toLowerCase();
        const caLower = correctAnswer.toLowerCase();
        if (!uaLower) {
          isCorrect = false;
          similarity = 0.0;
        } else if (uaLower === caLower) {
          isCorrect = true;
          similarity = 0.95;
        } else if (uaLower.includes(caLower) || caLower.includes(uaLower)) {
          isCorrect = false;
          similarity = 0.7; // "mendekati"
        } else {
          isCorrect = false;
          similarity = 0.3;
        }
      }

      if (isCorrect) correctCount += 1;

      let feedback;
      if (isCorrect) {
        feedback = "Jawabanmu sesuai dengan kunci.";
      } else if (similarity >= 0.6) {
        feedback = "Makna jawabanmu sudah mendekati, tapi belum sepenuhnya tepat.";
      } else if (!userAnswer) {
        feedback = "Kamu belum mengisi jawaban untuk soal ini.";
      } else {
        feedback = "Jawabanmu masih jauh dari kunci. Coba perhatikan lagi ceritanya.";
      }

      return {
        number: idx + 1,
        question: q.question,
        userAnswer: userAnswer || "",
        correctAnswer,
        isCorrect,
        similarity,
        feedback,
      };
    });

    const score = correctCount * perQuestionScore;
    const semanticScore =
      details.length > 0
        ? details.reduce((sum, d) => sum + d.similarity, 0) / details.length
        : 0;

    // Sementara: kirim ke console juga
    console.log("Jawaban dikirim ke backend (nanti):", answers);
    console.log("Ringkasan nilai (frontend dummy):", {
      score,
      correctCount,
      details,
    });

    // Navigate ke ResultPage dengan state
    navigate("/result", {
      state: {
        quizId: storyId,
        quizTitle: "Kuis Pengenalan Tokoh Wayang", // nanti bisa diganti dari backend
        score: Math.round(score),
        maxScore,
        totalQuestions,
        correctCount,
        duration: "00:45", // nanti bisa diganti timer asli
        semanticScore,
        details,
      },
    });
  };

  const answeredCount = Object.values(answers).filter(
    (v) => v !== undefined && v !== ""
  ).length;

  return (
    <div className="min-h-screen w-screen bg-[#e8f1ff] text-slate-900">
      {/* HEADER */}
      <header className="w-full border-b border-[#d3ddf4] bg-[#f7f9ff]/90 backdrop-blur">
        <div className="w-full max-w-6xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Quiz Wayang
              </h1>
              <p className="text-xs text-blue-600">
                Kuis interaktif berbasis LLM & NLP
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/")}
            className="text-xs px-4 py-2 rounded-xl border border-[#d0dcff] text-white bg-[#f7f9ff] shadow-[4px_4px_10px_rgba(163,177,198,0.35),_-4px_-4px_10px_rgba(255,255,255,0.9)] hover:shadow-[2px_2px_6px_rgba(163,177,198,0.35),_-2px_-2px_6px_rgba(255,255,255,0.9)] transition"
          >
            Kembali ke Daftar Kuis
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="w-full flex justify-center px-4 md:px-6 lg:px-8 py-8">
        <div className="w-full max-w-6xl flex flex-col gap-6">
          {/* TOP BAR */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-blue-500">
                Sedang mengerjakan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Kuis Pengenalan Tokoh Wayang
              </h2>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-blue-500">
                    Waktu tersisa
                  </p>
                  <p className="text-2xl font-semibold leading-none">00:45</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#e3ebff] border border-[#d1dcff] flex items-center justify-center text-lg text-blue-700 shadow-[6px_6px_14px_rgba(163,177,198,0.7),_-6px_-6px_14px_rgba(255,255,255,0.9)]">
                  ⏱
                </div>
              </div>

              <div className="text-[11px] text-blue-700">
                Soal {currentIndex + 1} dari {totalQuestions}
                <div className="mt-1 w-56 h-1.5 rounded-full bg-[#dfe7ff] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-500 transition-all"
                    style={{
                      width: `${((currentIndex + 1) / totalQuestions) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* QUESTION CARD (NEUMORPHIC) */}
          <section className="rounded-3xl p-[1px] bg-gradient-to-br from-white via-[#e6eeff] to-[#d3ddf4] shadow-[12px_12px_30px_rgba(163,177,198,0.7),_-12px_-12px_30px_rgba(255,255,255,0.9)]">
            <div className="bg-[#f7f9ff] rounded-[22px] px-6 py-6 md:px-8 md:py-7 space-y-6 border border-white/60">
              {/* Header soal */}
              <div className="flex items-start gap-3">
                <div className="mt-1 w-9 h-9 flex items-center justify-center rounded-full bg-[#e3ebff] text-blue-700 text-sm font-semibold shadow-[4px_4px_10px_rgba(163,177,198,0.5),_-4px_-4px_10px_rgba(255,255,255,0.9)]">
                  {currentIndex + 1}
                </div>
                <div className="flex-1">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-blue-500 mb-1">
                    {currentQuestion.type === "mcq"
                      ? "Pilihan Ganda"
                      : "Jawaban Singkat"}
                  </p>
                  <p className="text-xl md:text-2xl font-semibold leading-relaxed">
                    {currentQuestion.question}
                  </p>
                </div>
              </div>

              {/* ANSWER AREA */}
              {currentQuestion.type === "mcq" && (
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map((opt, idx) => {
                    const selected = answers[currentQuestion.id] === opt;

                    const colorVariants = [
                      "bg-[#edf2ff] border-[#d7e0ff] text-white",
                      "bg-[#e6fbf5] border-[#c6efe1] text-white",
                      "bg-[#ede9ff] border-[#d7cffc] text-white",
                      "bg-[#e0f5ff] border-[#c5e8fb] text-white",
                    ];
                    const unselectedStyle =
                      colorVariants[idx % colorVariants.length];

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        className={`relative flex items-center gap-3 w-full text-left px-4 py-4 md:py-5 rounded-2xl text-sm md:text-[15px] font-medium transition
                          ${
                            selected
                              ? "bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-500 text-white shadow-[6px_6px_16px_rgba(79,70,229,0.45)] translate-y-[1px]"
                              : `${unselectedStyle} shadow-[6px_6px_14px_rgba(163,177,198,0.6),_-6px_-6px_14px_rgba(255,255,255,0.95)] hover:shadow-[3px_3px_10px_rgba(163,177,198,0.5),_-3px_-3px_10px_rgba(255,255,255,0.95)] hover:translate-y-[1px]`
                          } border`}
                      >
                        <span
                          className={`inline-flex w-8 h-8 items-center justify-center rounded-full text-xs font-semibold border
                            ${
                              selected
                                ? "bg-white/15 border-white/70 text-white"
                                : "bg-white/80 border-[#d7e0ff] text-blue-700"
                            } shadow-sm`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "short" && (
                <div className="mt-2 max-w-xl">
                  <label className="block text-sm text-blue-800 mb-2">
                    Tulis jawabanmu:
                  </label>
                  <input
                    type="text"
                    value={answers[currentQuestion.id] || ""}
                    onChange={handleShortAnswer}
                    placeholder="Contoh: Amarta"
                    className="w-full px-4 py-3 rounded-2xl bg-[#edf2ff] border border-[#d3ddf4] text-sm
                      shadow-[6px_6px_14px_rgba(163,177,198,0.5),_-6px_-6px_14px_rgba(255,255,255,0.95)]
                      focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                  />
                  <p className="mt-1 text-[11px] text-blue-600">
                    Jawaban akan dicek menggunakan kemiripan semantik oleh model
                    NLP.
                  </p>
                </div>
              )}

              {/* NAVIGATION */}
              <div className="pt-2 border-t border-white/70 mt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={currentIndex === 0}
                  className="px-4 py-2 rounded-xl text-xs md:text-sm text-white border border-[#d4def7]
                    bg-[#f5f7ff] shadow-[5px_5px_12px_rgba(163,177,198,0.5),_-5px_-5px_12px_rgba(255,255,255,0.95)]
                    disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed
                    hover:shadow-[3px_3px_8px_rgba(163,177,198,0.45),_-3px_-3px_8px_rgba(255,255,255,0.95)] transition"
                >
                  ← Soal Sebelumnya
                </button>

                <div className="flex gap-3 items-center">
                  <p className="text-[11px] text-blue-600 hidden md:block">
                    Terjawab: {answeredCount}/{totalQuestions}
                  </p>
                  {currentIndex < totalQuestions - 1 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-500 
                        text-white text-xs md:text-sm font-semibold shadow-[5px_5px_14px_rgba(79,70,229,0.45)]
                        hover:brightness-105 transition"
                    >
                      Soal Selanjutnya →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 
                        text-white text-xs md:text-sm font-semibold shadow-[5px_5px_14px_rgba(16,185,129,0.45)]
                        hover:brightness-105 transition"
                    >
                      Kirim Jawaban
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* NOMOR SOAL – CLEAN DASHBOARD STYLE */}
          <section className="bg-[#f7f9ff] border border-[#dde5ff] rounded-2xl px-6 py-4 shadow-[6px_6px_14px_rgba(163,177,198,0.45),_-6px_-6px_14px_rgba(255,255,255,0.95)]">
            <p className="text-[11px] uppercase tracking-[0.18em] text-blue-500 mb-3">
              Nomor Soal
            </p>
            <div className="flex flex-wrap gap-2">
              {dummyQuestions.map((q, idx) => {
                const answered =
                  answers[q.id] !== undefined && answers[q.id] !== "";
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-8 w-8 text-xs rounded-lg flex items-center justify-center border transition
                      ${
                        isCurrent
                          ? "border-blue-500 bg-[#e0e7ff] text-white shadow-[4px_4px_10px_rgba(163,177,198,0.5),_-4px_-4px_10px_rgba(255,255,255,0.95)]"
                          : answered
                          ? "border-[#c7d2ff] bg-[#edf0ff] text-white shadow-[3px_3px_8px_rgba(163,177,198,0.45),_-3px_-3px_8px_rgba(255,255,255,0.95)]"
                          : "border-[#d7e0ff] bg-[#f7f9ff] text-white shadow-[2px_2px_6px_rgba(163,177,198,0.35),_-2px_-2px_6px_rgba(255,255,255,0.95)] hover:shadow-[3px_3px_8px_rgba(163,177,198,0.45),_-3px_-3px_8px_rgba(255,255,255,0.95)]"
                      }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
