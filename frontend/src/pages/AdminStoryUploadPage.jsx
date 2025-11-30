// src/pages/AdminStoryUploadPage.jsx
import React, { useState } from "react";

const dummyStories = [
  {
    id: 1,
    title: "Arjuna dan Perang Baratayuda",
    createdAt: "2025-11-20 14:30",
    tokens: 1250,
    quizCount: 10,
    status: "Sudah dibuat kuis",
    text: `Arjuna adalah salah satu tokoh utama dari Pandawa dalam epos Mahabharata. 
Ia dikenal sebagai ksatria pemanah yang sangat tangguh, berhati lembut, namun tegas dalam menjalankan dharma.

Dalam Perang Baratayuda di Kuruksetra, Arjuna memegang peran penting sebagai ujung tombak pasukan Pandawa. 
Ia sering kali diliputi keraguan untuk berperang melawan saudara dan gurunya sendiri, namun pada akhirnya ia diteguhkan oleh ajaran tentang kewajiban seorang ksatria dan keadilan.

Melalui perjalanan batin dan pertempuran yang ia lalui, Arjuna menjadi simbol keberanian, keraguan manusiawi, dan keteguhan menjalankan kebenaran.`,
  },
  {
    id: 2,
    title: "Kisah Rama dan Shinta dalam Ramayana",
    createdAt: "2025-11-21 09:15",
    tokens: 980,
    quizCount: 0,
    status: "Belum dibuat kuis",
    text: `Rama dan Shinta adalah pasangan utama dalam kisah Ramayana. 
Rama, sebagai titisan Dewa Wisnu, menjalankan pengembaraan panjang untuk menyelamatkan Shinta yang diculik Rahwana.

Dalam versi wayang, kisah ini sarat dengan nilai kesetiaan, pengorbanan, dan kehormatan. 
Perjalanan Rama ditemani oleh Laksmana dan pasukan kera yang dipimpin oleh Hanoman. 
Setiap adegan mengandung ajaran moral tentang kesetiaan, kebajikan, dan kesabaran dalam menghadapi ujian hidup.`,
  },
];

export default function AdminStoryUploadPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // daftar cerita bisa bertambah & berkurang
  const [stories, setStories] = useState(dummyStories);

  // state untuk modal lihat teks
  const [selectedStory, setSelectedStory] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage("");

    const payload = {
      title,
      content,
      source,
      note,
    };
    console.log("Payload dikirim ke /story/upload:", payload);

    // Simulasi delay + tambah ke daftar stories
    setTimeout(() => {
      const tokenCount = content
        .split(/\s+/)
        .filter((w) => w.trim() !== "").length;

      const now = new Date();
      const createdAt = now.toLocaleString("id-ID", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });

      const newStory = {
        id: Date.now(), // sementara pakai timestamp
        title: title || "Tanpa Judul",
        createdAt,
        tokens: tokenCount || 0,
        quizCount: 0,
        status: "Belum dibuat kuis",
        text: content, // simpan teks cerita untuk modal
      };

      setStories((prev) => [newStory, ...prev]);

      setIsSubmitting(false);
      setSuccessMessage("Cerita berhasil diunggah. Model siap dibuatkan kuis.");

      setTitle("");
      setContent("");
      setSource("");
      setNote("");
    }, 700);
  };

  const handleDeleteStory = (id) => {
    const confirmDelete = window.confirm(
      "Yakin ingin menghapus cerita ini? Tindakan ini hanya menghapus di tampilan frontend (simulasi)."
    );
    if (!confirmDelete) return;

    setStories((prev) => prev.filter((story) => story.id !== id));
    console.log(`Cerita dengan ID ${id} dihapus (DELETE /story/${id})`);
  };

  const openTextModal = (story) => {
    setSelectedStory(story);
  };

  const closeTextModal = () => {
    setSelectedStory(null);
  };

  return (
    <div className="min-h-screen w-screen bg-[#f3f6ff] text-slate-900">
      {/* Soft background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-24 -left-10 w-72 h-72 bg-[#dbe6ff] rounded-full blur-3xl opacity-70" />
        <div className="absolute -bottom-24 -right-10 w-80 h-80 bg-[#c7e5ff] rounded-full blur-3xl opacity-80" />
      </div>

      {/* NAVBAR ADMIN */}
      <header className="w-full border-b border-[#dde5ff] bg-white/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#4f7cff] to-[#37b4ff] flex items-center justify-center text-base font-semibold text-white">
              QW
            </div>
            <div>
              <p className="text-[13px] uppercase tracking-[0.18em] text-slate-500">
                Admin Panel
              </p>
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                Upload Cerita Wayang
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden md:inline-flex items-center gap-2 rounded-full border border-[#c4d4ff] bg-white px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/90 hover:border-[#9fb8ff] transition">
              Kembali ke Home
            </button>
            <button className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full flex justify-center px-4 md:px-6 lg:px-8 py-10 md:py-14">
        <div className="w-full max-w-6xl flex flex-col gap-10">
          {/* TITLE + DESCRIPTION */}
          <section className="space-y-3">
            <h2 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Kelola Cerita & Dataset Wayang
            </h2>
            <p className="text-sm md:text-base text-slate-700 max-w-3xl">
              Unggah teks cerita wayang yang akan dijadikan sumber pembuatan
              soal. Sistem LLM akan membaca teks di bawah, lalu menghasilkan
              kuis secara otomatis berdasarkan isi cerita.
            </p>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr,1.3fr] gap-8 items-start">
            {/* FORM UPLOAD CERITA */}
            <section className="relative">
              <div className="absolute -inset-3 bg-gradient-to-tr from-[#bfdbfe]/60 via-[#e0f2fe]/60 to-[#e0e7ff]/70 blur-2xl rounded-3xl opacity-70" />
              <div className="relative rounded-[24px] border border-white/80 bg-white/95 backdrop-blur-xl shadow-[0_22px_60px_rgba(148,163,184,0.55)] px-6 md:px-8 py-6 md:py-7 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-[0.2em]">
                      Form Cerita Baru
                    </p>
                    <h3 className="text-lg md:text-xl font-semibold text-slate-900 mt-1">
                      Upload teks cerita wayang
                    </h3>
                  </div>
                  <div className="hidden md:flex flex-col items-end text-xs text-slate-500">
                    <span>Endpoint contoh:</span>
                    <code className="text-[11px] bg-slate-100 px-2 py-0.5 rounded-md mt-1">
                      POST /story/upload
                    </code>
                  </div>
                </div>

                {successMessage && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {successMessage}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Judul */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-800">
                      Judul Cerita <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Arjuna dan Perang Baratayuda"
                      required
                      className="w-full rounded-2xl border border-[#d3ddf4] bg-[#f7f9ff] px-4 py-3 text-sm md:text-base text-slate-900 shadow-[4px_4px_12px_rgba(148,163,184,0.35),_-4px_-4px_12px_rgba(255,255,255,0.9)] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                    />
                  </div>

                  {/* Sumber / Referensi */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-800">
                      Sumber / Referensi
                      <span className="text-slate-400 text-xs font-normal ml-1">
                        (opsional)
                      </span>
                    </label>
                    <input
                      type="text"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      placeholder="Contoh: Buku Wayang Jawa Tengah, halaman 23-31"
                      className="w-full rounded-2xl border border-[#d3ddf4] bg-[#f7f9ff] px-4 py-3 text-sm md:text-base text-slate-900 shadow-[4px_4px_12px_rgba(148,163,184,0.35),_-4px_-4px_12px_rgba(255,255,255,0.9)] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                    />
                  </div>

                  {/* Konten Cerita */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-800">
                      Teks Cerita Wayang <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      rows={10}
                      placeholder="Tulis atau tempel teks cerita wayang di sini. Minimal beberapa paragraf agar model bisa membuat soal yang kaya konteks."
                      required
                      className="w-full rounded-2xl border border-[#d3ddf4] bg-[#f7f9ff] px-4 py-3 text-sm md:text-base text-slate-900 shadow-[4px_4px_12px_rgba(148,163,184,0.35),_-4px_-4px_12px_rgba(255,255,255,0.9)] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 resize-y"
                    />
                    <p className="text-[11px] md:text-xs text-slate-500">
                      *Disarankan panjang minimal 3–5 paragraf, berisi tokoh, konflik, dan alur.
                    </p>
                  </div>

                  {/* Catatan Internal */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-800">
                      Catatan Internal Admin
                      <span className="text-slate-400 text-xs font-normal ml-1">
                        (tidak dikirim ke LLM)
                      </span>
                    </label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                      placeholder="Contoh: Fokus soal ke sisi kepemimpinan Arjuna dan nilai dharma."
                      className="w-full rounded-2xl border border-[#e2e8f0] bg-white px-4 py-3 text-sm md:text-base text-slate-900 shadow-[2px_2px_8px_rgba(148,163,184,0.25)] focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 resize-y"
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0ea5e9] px-6 py-2.5 text-sm md:text-base font-semibold text-white shadow-[0_14px_35px_rgba(37,99,235,0.45)] hover:brightness-110 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? "Mengunggah..." : "Upload Cerita"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTitle("");
                        setContent("");
                        setSource("");
                        setNote("");
                        setSuccessMessage("");
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#c4d4ff] bg-white px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/90 hover:border-[#9fb8ff] transition"
                    >
                      Reset Form
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* DAFTAR CERITA YANG SUDAH DI-UPLOAD */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                    Dataset Cerita
                  </p>
                  <h3 className="text-lg md:text-xl font-semibold text-slate-900">
                    Cerita wayang yang sudah diunggah
                  </h3>
                </div>
                <span className="text-xs md:text-sm text-slate-500">
                  Total: {stories.length} cerita
                </span>
              </div>

              <div className="space-y-3">
                {stories.map((story) => {
                  const isDone = story.quizCount > 0;
                  const badgeStyle = isDone
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200";

                  return (
                    <article
                      key={story.id}
                      className="rounded-2xl border border-[#dde5ff] bg-white/90 px-5 py-4 shadow-[0_14px_30px_rgba(148,163,184,0.35)]"
                    >
                      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-500">
                            Story ID: {story.id}
                          </p>
                          <h4 className="text-base md:text-lg font-semibold text-slate-900">
                            {story.title}
                          </h4>
                          <p className="text-xs md:text-sm text-slate-500">
                            Diunggah: {story.createdAt} · Perkiraan panjang:{" "}
                            <span className="font-medium">{story.tokens}</span>{" "}
                            token
                          </p>
                          <p className="text-xs md:text-sm text-slate-500">
                            Soal terbentuk:{" "}
                            <span className="font-medium">
                              {story.quizCount} soal
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2 mt-2 md:mt-0">
                          <span
                            className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] md:text-xs font-medium ${badgeStyle}`}
                          >
                            {story.status}
                          </span>
                          <div className="flex flex-wrap gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => openTextModal(story)}
                              className="px-3 py-1.5 rounded-full bg-[#eff4ff] border border-[#c4d4ff] text-[11px] md:text-xs font-medium text-white hover:bg-white transition"
                            >
                              Lihat Teks
                            </button>
                            <button className="px-3 py-1.5 rounded-full bg-[#2563eb] text-[11px] md:text-xs font-medium text-white hover:bg-[#1d4ed8] transition">
                              Generate Kuis
                            </button>
                            <button
                              onClick={() => handleDeleteStory(story.id)}
                              className="px-3 py-1.5 rounded-full !bg-red-500 !text-white border border-red-600 text-[11px] md:text-xs font-medium hover:!bg-red-600 transition"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}

                {stories.length === 0 && (
                  <p className="text-xs md:text-sm text-slate-500 italic">
                    Belum ada cerita. Silakan upload cerita baru di form sebelah kiri.
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* MODAL LIHAT TEKS */}
      {selectedStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="max-w-3xl w-full rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            {/* Header modal */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Teks Cerita Wayang
                </p>
                <h4 className="text-sm md:text-base font-semibold text-slate-900">
                  {selectedStory.title}
                </h4>
              </div>
              <button
                onClick={closeTextModal}
                className="px-2.5 py-1.5 rounded-full bg-slate-100 text-xs font-medium text-slate-700 hover:bg-slate-200 transition"
              >
                Tutup
              </button>
            </div>

            {/* Body modal */}
            <div className="px-5 py-4 max-h-[70vh] overflow-y-auto text-sm md:text-base leading-relaxed text-slate-800">
              {selectedStory.text && selectedStory.text.trim() !== "" ? (
                selectedStory.text.split("\n").map((para, idx) => (
                  <p key={idx} className="mb-3 whitespace-pre-wrap">
                    {para.trim()}
                  </p>
                ))
              ) : (
                <p className="italic text-slate-500">
                  Teks cerita belum tersedia untuk entri ini.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
