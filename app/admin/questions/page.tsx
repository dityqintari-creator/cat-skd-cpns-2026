
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function QuestionsPage() {
  const supabase = createClient();

  const [categories, setCategories] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {
    const { data: categoryData } = await supabase
      .from("categories")
      .select("*");

    const { data: questionData } = await supabase
      .from("questions")
      .select("id, category_id, question_text, difficulty, is_active")
      .order("created_at", { ascending: false });

    setCategories(categoryData || []);
    setQuestions(questionData || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function saveQuestion() {
    if (!categoryId || !questionText.trim() || options.some(o => !o.trim())) {
      setMessage("Lengkapi kategori, soal, dan semua pilihan jawaban.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.from("questions").insert({
      category_id: categoryId,
      question_text: questionText,
      options: options,
      difficulty: "medium",
      is_active: true
    });

    setLoading(false);

    if (error) {
      setMessage("Gagal menyimpan soal: " + error.message);
      return;
    }

    setMessage("Soal berhasil disimpan.");
    setQuestionText("");
    setOptions(["", "", "", "", ""]);
    loadData();
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <a href="/admin" className="text-blue-700">← Kembali ke Admin</a>

        <h1 className="text-2xl font-bold mt-4">Kelola Bank Soal</h1>
        <p className="text-slate-600 mt-1">Tambah soal TWK, TIU, dan TKP.</p>

        <section className="bg-white rounded-xl shadow p-5 mt-6">
          <h2 className="font-bold text-lg mb-4">Tambah Soal Baru</h2>

          <label className="block font-medium mb-2">Kategori</label>
          <select
            className="w-full border rounded-lg p-3 mb-4"
            value={categoryId}
            onChange={e => setCategoryId(e.target.value)}
          >
            <option value="">Pilih kategori</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label className="block font-medium mb-2">Pertanyaan</label>
          <textarea
            className="w-full border rounded-lg p-3 mb-4"
            rows={4}
            value={questionText}
            onChange={e => setQuestionText(e.target.value)}
            placeholder="Tulis pertanyaan di sini"
          />

          <h3 className="font-medium mb-2">Pilihan Jawaban</h3>
          {options.map((option, index) => (
            <input
              key={index}
              className="w-full border rounded-lg p-3 mb-3"
              value={option}
              onChange={e => {
                const updated = [...options];
                updated[index] = e.target.value;
                setOptions(updated);
              }}
              placeholder={`Pilihan ${String.fromCharCode(65 + index)}`}
            />
          ))}

          <button
            onClick={saveQuestion}
            disabled={loading}
            className="bg-blue-900 text-white px-5 py-3 rounded-lg"
          >
            {loading ? "Menyimpan..." : "Simpan Soal"}
          </button>

          {message && <p className="mt-4">{message}</p>}
        </section>

        <section className="bg-white rounded-xl shadow p-5 mt-6">
          <h2 className="font-bold text-lg mb-4">Daftar Soal</h2>
          {questions.length === 0 ? (
            <p className="text-slate-500">Belum ada soal.</p>
          ) : (
            questions.map((question, index) => (
              <div key={question.id} className="border-b py-4">
                <p className="font-medium">{index + 1}. {question.question_text}</p>
                <p className="text-sm text-slate-500 mt-1">
                  Tingkat kesulitan: {question.difficulty}
                </p>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
