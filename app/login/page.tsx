"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
      <form onSubmit={handleLogin} className="w-full max-w-md bg-white p-8 rounded-2xl shadow space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Login Peserta</h1>
        <p className="text-sm text-slate-600">Tryout SKD CPNS 2026</p>

        <input
          className="w-full border rounded-lg p-3"
          type="email"
          placeholder="Email terdaftar"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="w-full border rounded-lg p-3"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          className="w-full bg-blue-700 text-white rounded-lg p-3 font-semibold disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>

        {message && <p className="text-sm text-red-600">{message}</p>}

        <p className="text-sm text-slate-600">
          Belum punya akun? <a href="/register" className="text-blue-700 font-semibold">Daftar di sini</a>
        </p>
      </form>
    </main>
  );
}
