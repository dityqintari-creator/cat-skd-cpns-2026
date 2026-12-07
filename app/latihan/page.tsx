
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function LatihanPage() {
  const supabase = createClient();

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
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
    setSelectedCategory(categoryId);
    setQuestions([]);
    setSelectedAnswers({});
    setMessage("");
    setLoadingQuestions(true);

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

  return (
    <main style={{
      maxWidth: "900px",
      margin: "40px auto",
      padding: "24px",
      fontFamily: "Arial, sans-serif"
    }}>
      <h1>Bank Soal Latihan SKD CPNS 2026</h1>
      <p>Pilih kategori latihan yang ingin kamu kerjakan.</p>

      {loading && <p>Memuat kategori...</p>}
      {message && <p style={{ color: "red" }}>{message}</p>}

      {!loading && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "12px",
          marginTop: "24px"
        }}>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => loadQuestions(category.id)}
              style={{
                padding: "20px",
                borderRadius: "12px",
                border: selectedCategory === category.id
                  ? "2px solid #2563eb"
                  : "1px solid #ddd",
                background: selectedCategory === category.id
                  ? "#eff6ff"
                  : "white",
                cursor: "pointer",
                fontSize: "18px",
                fontWeight: "bold"
              }}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {loadingQuestions && <p>Memuat soal...</p>}

      {selectedCategory && !loadingQuestions && (
        <section style={{ marginTop: "32px" }}>
          <h2>Daftar Soal</h2>
          <p>Jumlah soal: {questions.length}</p>

          {questions.map((question, index) => (
            <div
              key={question.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "16px"
              }}
            >
              <strong>Soal {index + 1}</strong>
              <p>{question.question_text}</p>

              {Array.isArray(question.options) &&
                question.options.map((option: string, i: number) => {
                  const letter = String.fromCharCode(65 + i);
                  const isSelected = selectedAnswers[question.id] === letter;

                  return (
                    <button
                      key={i}
                      onClick={() =>
                        setSelectedAnswers((previous) => ({
                          ...previous,
                          [question.id]: letter
                        }))
                      }
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "14px",
                        marginBottom: "8px",
                        borderRadius: "8px",
                        border: isSelected
                          ? "2px solid #2563eb"
                          : "1px solid #ddd",
                        background: isSelected ? "#eff6ff" : "white",
                        cursor: "pointer",
                        fontSize: "15px"
                      }}
                    >
                      {letter}. {option}
                      {isSelected ? " ✓" : ""}
                    </button>
                  );
                })}

              <small>Tingkat kesulitan: {question.difficulty}</small>
            </div>
          ))}

          {questions.length === 0 && (
            <p>Belum ada soal aktif untuk kategori ini.</p>
          )}

          <p>
            Jawaban dipilih: {Object.keys(selectedAnswers).length} dari {questions.length} soal
          </p>
        </section>
      )}
    </main>
  );
}
