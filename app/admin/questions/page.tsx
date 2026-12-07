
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
  const [correctAnswer, setCorrectAnswer] = useState("A");
  const [explanation, setExplanation] = useState("");
  const [scores, setScores] = useState(["5", "4", "3", "2", "1"]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const selectedCategory = categories.find(
    (category) => String(category.id) === categoryId
  );

  const isTKP = selectedCategory?.name?.toUpperCase().includes("TKP");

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
    if (
      !categoryId ||
      !questionText.trim() ||
      options.some((option) => !option.trim()) ||
      !explanation.trim()
    ) {
      setMessage("Lengkapi semua kolom terlebih dahulu.");
      return;
    }

    if (isTKP && scores.some((score) => score === "" || Number(score) < 0)) {
      setMessage("Lengkapi skor setiap pilihan TKP.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { data: newQuestion, error: questionError } = await supabase
      .from("questions")
      .insert({
        category_id: categoryId,
        question_text: questionText,
        options,
        difficulty: "medium",
        is_active: true,
      })
      .select("id")
      .single();

    if (questionError || !newQuestion) {
      setMessage("Gagal menyimpan soal: " + (questionError?.message || ""));
      setLoading(false);
      return;
    }

    const tkpScores = isTKP
      ? Object.fromEntries(
          scores.map((score, index) => [
            String.fromCharCode(65 + index),
            Number(score),
          ])
        )
      : null;

    const { error: keyError } = await supabase
      .from("question_keys")
      .insert({
        question_id: newQuestion.id,
        correct_answer: correctAnswer,
        explanation,
        tkp_scores: tkpScores,
      });

    setLoading(false);

    if (keyError) {
      setMessage(
        "Soal tersimpan, tetapi kunci jawaban gagal disimpan: " +
          keyError.message
      );
      return;
    }

    setMessage("Soal dan kunci jawaban berhasil disimpan.");
    setQuestionText("");
    setOptions(["", "", "", "", ""]);
    setCorrectAnswer("A");
    setExplanation("");
    setScores(["5", "4", "3", "2", "1"]);
    await loadData();
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <a href="/admin" className="text-blue-700">
          ← Kembali ke Admin
        </a>

        <h1 className="text-2xl font-bold mt-4">Kelola Bank Soal</h1>
        <p className="text-slate-600 mt-1">
          Tambah dan kelola soal TWK, TIU, dan TKP.
        </p>

        <section className="bg-white rounded-xl shadow p-5 mt-6">
          <h2 className="font-bold text-lg mb-4">Tambah Soal Baru</h2>

          <label className="block font-medium mb-2">Kategori</label>
          <select
            className="w-full border rounded-lg p-3 mb-4"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Pilih kategori</option>
            {categories.map((category) => (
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
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Tulis pertanyaan di sini"
          />

          <h3 className="font-medium mb-2">Pilihan Jawaban</h3>

          {options.map((option, index) => (
            <input
              key={index}
              className="w-full border rounded-lg p-3 mb-3"
              value={option}
              onChange={(e) => {
                const updated = [...options];
                updated[index] = e.target.value;
                setOptions(updated);
              }}
              placeholder={`Pilihan ${String.fromCharCode(65 + index)}`}
            />
          ))}

          <label className="block font-medium mb-2 mt-3">
            Jawaban Benar
          </label>
          <select
            className="w-full border rounded-lg p-3 mb-4"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
          >
            {["A", "B", "C", "D", "E"].map((letter) => (
              <option key={letter} value={letter}>
                {letter}
              </option>
            ))}
          </select>

          {isTKP && (
            <div className="border rounded-lg p-4 mb-4 bg-blue-50">
              <h3 className="font-bold mb-2">Skor Pilihan TKP</h3>
              <p className="text-sm text-slate-600 mb-3">
                Masukkan skor untuk masing-masing pilihan.
              </p>

              {scores.map((score, index) => (
                <label key={index} className="block mb-3">
                  Pilihan {String.fromCharCode(65 + index)}
                  <input
                    type="number"
                    min="0"
                    max="5"
                    className="w-full border rounded-lg p-2 mt-1"
                    value={score}
                    onChange={(e) => {
                      const updated = [...scores];
                      updated[index] = e.target.value;
                      setScores(updated);
                    }}
                  />
                </label>
              ))}
            </div>
          )}

          <label className="block font-medium mb-2">
            Pembahasan Soal
          </label>
          <textarea
            className="w-full border rounded-lg p-3 mb-4"
            rows={5}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Tuliskan penjelasan jawaban..."
          />

          <button
            onClick={saveQuestion}
            disabled={loading}
            className="bg-blue-900 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan Soal"}
          </button>

          {message && (
            <p className="mt-4 text-sm font-medium">{message}</p>
          )}
        </section>

        <section className="bg-white rounded-xl shadow p-5 mt-6">
          <h2 className="font-bold text-lg mb-4">
            Daftar Soal ({questions.length})
          </h2>

          {questions.length === 0 ? (
            <p className="text-slate-500">Belum ada soal.</p>
          ) : (
            questions.map((question, index) => (
              <div key={question.id} className="border-b py-4">
                <p className="font-medium">
                  {index + 1}. {question.question_text}
                </p>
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
