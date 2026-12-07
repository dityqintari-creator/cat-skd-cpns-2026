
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
  const [editingId, setEditingId] = useState<string | null>(null);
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
.select("id, category_id, question_text, options, difficulty, is_active")
      .order("created_at", { ascending: false });

    setCategories(categoryData || []);
    setQuestions(questionData || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setCategoryId("");
    setQuestionText("");
    setOptions(["", "", "", "", ""]);
    setCorrectAnswer("A");
    setExplanation("");
    setScores(["5", "4", "3", "2", "1"]);
    setEditingId(null);
  }

  async function editQuestion(question: any) {
    setMessage("Memuat soal...");

    const { data: key, error } = await supabase
      .from("question_keys")
      .select("*")
      .eq("question_id", question.id)
      .single();

    if (error || !key) {
      setMessage("Gagal memuat kunci jawaban: " + (error?.message || ""));
      return;
    }

    setEditingId(question.id);
    setCategoryId(String(question.category_id));
    setQuestionText(question.question_text);
    setOptions(
  Array.isArray(question.options)
    ? question.options
    : ["", "", "", "", ""]
);
    setCorrectAnswer(key.correct_answer || "A");
    setExplanation(key.explanation || "");

    const savedScores = key.tkp_scores || {};
    setScores(
      ["A", "B", "C", "D", "E"].map((letter) =>
        String(savedScores[letter] ?? 0)
      )
    );

    setMessage("Soal siap diedit.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveQuestion() {
    if (
      !categoryId ||
      !questionText.trim() ||
      options.some((option) => !option.trim()) ||
      !explanation.trim()
    ) {
      setMessage("Lengkapi kategori, soal, pilihan, dan pembahasan.");
      return;
    }

    if (isTKP && scores.some((score) => score === "" || Number(score) < 0 || Number(score) > 5)) {
      setMessage("Skor TKP harus diisi antara 0 sampai 5.");
      return;
    }

    setLoading(true);
    setMessage("");

    const tkpScores = isTKP
      ? Object.fromEntries(
          scores.map((score, index) => [
            String.fromCharCode(65 + index),
            Number(score),
          ])
        )
      : null;

    if (editingId) {
      const { error: questionError } = await supabase
        .from("questions")
        .update({
          category_id: categoryId,
          question_text: questionText,
          options,
        })
        .eq("id", editingId);

      if (questionError) {
        setMessage("Gagal mengubah soal: " + questionError.message);
        setLoading(false);
        return;
      }

      const { error: keyError } = await supabase
        .from("question_keys")
        .update({
          correct_answer: correctAnswer,
          explanation,
          tkp_scores: tkpScores,
        })
        .eq("question_id", editingId);

      setLoading(false);

      if (keyError) {
        setMessage("Soal berubah, tetapi kunci gagal diperbarui: " + keyError.message);
        return;
      }

      setMessage("Soal berhasil diperbarui.");
    } else {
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
        setMessage("Soal tersimpan, tetapi kunci gagal disimpan: " + keyError.message);
        return;
      }

      setMessage("Soal dan kunci jawaban berhasil disimpan.");
    }

    resetForm();
    await loadData();
    setLoading(false);
  }

  async function deleteQuestion(id: string) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus soal ini beserta kunci jawabannya?"
    );

    if (!confirmed) return;

    setLoading(true);

    const { error: keyError } = await supabase
      .from("question_keys")
      .delete()
      .eq("question_id", id);

    if (keyError) {
      setMessage("Gagal menghapus kunci: " + keyError.message);
      setLoading(false);
      return;
    }

    const { error: questionError } = await supabase
      .from("questions")
      .delete()
      .eq("id", id);

    setLoading(false);

    if (questionError) {
      setMessage("Gagal menghapus soal: " + questionError.message);
      return;
    }

    setMessage("Soal berhasil dihapus.");
    if (editingId === id) resetForm();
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
          Tambah, edit, dan hapus soal TWK, TIU, dan TKP.
        </p>

        <section className="bg-white rounded-xl shadow p-5 mt-6">
          <h2 className="font-bold text-lg mb-4">
            {editingId ? "Edit Soal" : "Tambah Soal Baru"}
          </h2>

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

          <label className="block font-medium mb-2 mt-3">Jawaban Benar</label>
          <select
            className="w-full border rounded-lg p-3 mb-4"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
          >
            {["A", "B", "C", "D", "E"].map((letter) => (
              <option key={letter} value={letter}>{letter}</option>
            ))}
          </select>

          {isTKP && (
            <div className="border rounded-lg p-4 mb-4 bg-blue-50">
              <h3 className="font-bold mb-2">Skor Pilihan TKP</h3>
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

          <label className="block font-medium mb-2">Pembahasan Soal</label>
          <textarea
            className="w-full border rounded-lg p-3 mb-4"
            rows={5}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Tuliskan pembahasan..."
          />

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={saveQuestion}
              disabled={loading}
              className="bg-blue-900 text-white px-5 py-3 rounded-lg disabled:opacity-50"
            >
              {loading ? "Memproses..." : editingId ? "Simpan Perubahan" : "Simpan Soal"}
            </button>

            {editingId && (
              <button
                onClick={resetForm}
                className="bg-slate-200 px-5 py-3 rounded-lg"
              >
                Batal Edit
              </button>
            )}
          </div>

          {message && <p className="mt-4 text-sm font-medium">{message}</p>}
        </section>

        <section className="bg-white rounded-xl shadow p-5 mt-6">
          <h2 className="font-bold text-lg mb-4">
            Daftar Soal ({questions.length})
          </h2>

          {questions.map((question, index) => (
            <div key={question.id} className="border-b py-4">
              <p className="font-medium">
                {index + 1}. {question.question_text}
              </p>

              <p className="text-sm text-slate-500 mt-1">
                Tingkat kesulitan: {question.difficulty}
              </p>

              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => editQuestion(question)}
                  disabled={loading}
                  className="text-blue-700 font-medium"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteQuestion(question.id)}
                  disabled={loading}
                  className="text-red-600 font-medium"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}

