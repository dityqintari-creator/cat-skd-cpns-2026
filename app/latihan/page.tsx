
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function LatihanPage() {
  const supabase = createClient();

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [doubtful, setDoubtful] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptId, setAttemptId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true);

      if (error) {
        setMessage("Gagal memuat kategori: " + error.message);
      } else {
        setCategories(data || []);
      }

      setLoading(false);
    }

    loadCategories();
  }, []);

  async function loadQuestions(categoryId: string) {
    setMessage("");
    setLoadingQuestions(true);
    setSelectedCategory(categoryId);
    setQuestions([]);
    setSelectedAnswers({});
    setDoubtful([]);
    setCurrentIndex(0);
    setAttemptId("");

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setMessage("Silakan login terlebih dahulu.");
      setLoadingQuestions(false);
      return;
    }

    const { data: attempt, error: attemptError } = await supabase
      .from("attempts")
      .insert({
        user_id: userData.user.id,
        category_id: categoryId,
        status: "in_progress"
      })
      .select("id")
      .single();

    if (attemptError || !attempt) {
      setMessage("Gagal membuat sesi latihan: " + (attemptError?.message || ""));
      setLoadingQuestions(false);
      return;
    }

    setAttemptId(attempt.id);

    const { data, error } = await supabase
      .from("questions")
      .select("id, question_text, options, difficulty")
      .eq("category_id", categoryId)
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (error) {
      setMessage("Gagal memuat soal: " + error.message);
    } else {
      setQuestions(data || []);
    }

    setLoadingQuestions(false);
  }

  async function saveAnswer(questionId: string, answer: string) {
    if (!attemptId || savingAnswer) return;

    setSavingAnswer(true);
    setMessage("");

    const { data: existing, error: findError } = await supabase
      .from("answers")
      .select("id")
      .eq("attempt_id", attemptId)
      .eq("question_id", questionId)
      .maybeSingle();

    if (findError) {
      setMessage("Gagal memeriksa jawaban: " + findError.message);
      setSavingAnswer(false);
      return;
    }

    let saveError;

    if (existing) {
      const result = await supabase
        .from("answers")
        .update({ selected_answer: answer })
        .eq("id", existing.id);

      saveError = result.error;
    } else {
      const result = await supabase
        .from("answers")
        .insert({
          attempt_id: attemptId,
          question_id: questionId,
          selected_answer: answer
        });

      saveError = result.error;
    }

    if (saveError) {
      setMessage("Jawaban gagal disimpan: " + saveError.message);
    } else {
      setSelectedAnswers((previous) => ({
        ...previous,
        [questionId]: answer
      }));
    }

    setSavingAnswer(false);
  }

  function toggleDoubt(questionId: string) {
    setDoubtful((previous) =>
      previous.includes(questionId)
        ? previous.filter((id) => id !== questionId)
        : [...previous, questionId]
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <main style={{
      maxWidth: "1000px",
      margin: "30px auto",
      padding: "20px",
      fontFamily: "Arial, sans-serif",
      color: "#222"
    }}>
      <h1>CAT SKD CPNS 2026</h1>
      <p>Latihan soal berdasarkan kategori.</p>

      {loading && <p>Memuat kategori...</p>}
      {message && <p style={{ color: "red" }}>{message}</p>}

      {!loading && (
        <div style={{
          display: "flex",
          gap: "10px",
          margin: "20px 0",
          flexWrap: "wrap"
        }}>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => loadQuestions(category.id)}
              disabled={loadingQuestions || savingAnswer}
              style={{
                padding: "12px 22px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                background: selectedCategory === category.id ? "#2563eb" : "white",
                color: selectedCategory === category.id ? "white" : "#222",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {loadingQuestions && <p>Memuat soal...</p>}

      {selectedCategory && !loadingQuestions && questions.length > 0 && (
        <section>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "18px"
          }}>
            <strong>Soal {currentIndex + 1} dari {questions.length}</strong>
            <span>
              Terjawab: {Object.keys(selectedAnswers).length} / {questions.length}
            </span>
          </div>

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            padding: "15px",
            border: "1px solid #ddd",
            borderRadius: "10px",
            marginBottom: "20px"
          }}>
            {questions.map((question, index) => {
              const answered = Boolean(selectedAnswers[question.id]);
              const isDoubtful = doubtful.includes(question.id);

              return (
                <button
                  key={question.id}
                  onClick={() => setCurrentIndex(index)}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "7px",
                    border: currentIndex === index ? "3px solid #111" : "1px solid #ccc",
                    background: isDoubtful ? "#f59e0b" : answered ? "#16a34a" : "#eee",
                    color: answered || isDoubtful ? "white" : "#222",
                    fontWeight: "bold",
                    cursor: "pointer"
                  }}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div style={{
            border: "1px solid #ddd",
            borderRadius: "12px",
            padding: "24px",
            minHeight: "280px"
          }}>
            <h2>Soal Nomor {currentIndex + 1}</h2>
            <p style={{ fontSize: "17px", lineHeight: "1.7" }}>
              {currentQuestion.question_text}
            </p>

            {Array.isArray(currentQuestion.options) &&
              currentQuestion.options.map((option: string, i: number) => {
                const letter = String.fromCharCode(65 + i);
                const selected = selectedAnswers[currentQuestion.id] === letter;

                return (
                  <button
                    key={i}
                    disabled={savingAnswer}
                    onClick={() => saveAnswer(currentQuestion.id, letter)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "15px",
                      margin: "10px 0",
                      borderRadius: "8px",
                      border: selected ? "2px solid #2563eb" : "1px solid #ccc",
                      background: selected ? "#eff6ff" : "white",
                      cursor: "pointer",
                      fontSize: "16px"
                    }}
                  >
                    {letter}. {option} {selected ? "✓" : ""}
                  </button>
                );
              })}

            {savingAnswer && <p>Menyimpan jawaban...</p>}

            <button
              onClick={() => toggleDoubt(currentQuestion.id)}
              style={{
                marginTop: "15px",
                padding: "11px 16px",
                borderRadius: "8px",
                border: "1px solid #d97706",
                background: doubtful.includes(currentQuestion.id) ? "#f59e0b" : "white",
                color: doubtful.includes(currentQuestion.id) ? "white" : "#92400e",
                cursor: "pointer"
              }}
            >
              {doubtful.includes(currentQuestion.id)
                ? "Batalkan Ragu-ragu"
                : "Tandai Ragu-ragu"}
            </button>
          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "10px",
            marginTop: "20px"
          }}>
            <button
              disabled={currentIndex === 0 || savingAnswer}
              onClick={() => setCurrentIndex((i) => i - 1)}
            >
              Sebelumnya
            </button>

            <button
              disabled={currentIndex === questions.length - 1 || savingAnswer}
              onClick={() => setCurrentIndex((i) => i + 1)}
            >
              Berikutnya
            </button>
          </div>

          <p style={{ marginTop: "18px", fontSize: "13px", color: "#666" }}>
            Hijau: sudah dijawab. Oranye: ragu-ragu. Abu-abu: belum dijawab.
          </p>
        </section>
      )}

      {selectedCategory && !loadingQuestions && questions.length === 0 && (
        <p>Belum ada soal aktif untuk kategori ini.</p>
      )}
    </main>
  );
}
