"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";

export default function RegisterPage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Pendaftaran berhasil. Silakan cek email untuk verifikasi akun.");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
      <form onSubmit={handleRegister} className="w-full max-w-md bg-white p-8 rounded-2xl shadow space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Daftar Peserta</h1>
        <p className="text-sm text-slate-600">Tryout SKD CPNS 2026</p>

        <input
          className="w-full border rounded-lg p-3"
          placeholder="Nama lengkap"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          className="w-full border rounded-lg p-3"
          type="email"
          placeholder="Email aktif"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="w-full border rounded-lg p-3"
          type="password"
          placeholder="Password minimal 8 karakter"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          className="w-full bg-blue-700 text-white rounded-lg p-3 font-semibold disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Memproses..." : "Daftar"}
        </button>

        {message && <p className="text-sm text-slate-700">{message}</p>}
      </form>
    </main>
  );
}
