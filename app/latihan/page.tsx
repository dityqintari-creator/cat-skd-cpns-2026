
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function LatihanPage() {
  const supabase = createClient();
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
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
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginTop: "24px"
        }}>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              style={{
                padding: "24px",
                borderRadius: "12px",
                border: selectedCategory === category.id
                  ? "2px solid #2563eb"
                  : "1px solid #ddd",
                background: "white",
                cursor: "pointer",
                fontSize: "18px"
              }}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {selectedCategory && (
        <p style={{ marginTop: "24px" }}>
          Kategori dipilih. Fitur menampilkan soal akan kita buat berikutnya.
        </p>
      )}

      {!loading && categories.length === 0 && !message && (
        <p>Belum ada kategori aktif. Silakan hubungi admin.</p>
      )}
    </main>
  );
}
