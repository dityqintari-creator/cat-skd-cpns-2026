"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function DashboardPage() {
  const supabase = createClient();
  const [name, setName] = useState("Peserta");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        window.location.href = "/login";
        return;
      }

      setName(
        data.user.user_metadata?.full_name || data.user.email || "Peserta"
      );
      setLoading(false);
    }

    checkUser();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) {
    return <main className="p-8">Memuat dashboard...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="bg-blue-900 text-white rounded-2xl p-6">
          <h1 className="text-2xl font-bold">
            Dashboard Peserta
          </h1>
          <p className="mt-2">Selamat datang, {name}!</p>
          <p className="text-sm mt-1">
            Tryout SKD CPNS 2026
          </p>
        </header>

        <section className="grid gap-4 mt-6 md:grid-cols-3">
          <div className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-bold text-lg">TWK</h2>
            <p className="text-sm text-slate-600 mt-2">
              Tes Wawasan Kebangsaan
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-bold text-lg">TIU</h2>
            <p className="text-sm text-slate-600 mt-2">
              Tes Intelegensia Umum
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-bold text-lg">TKP</h2>
            <p className="text-sm text-slate-600 mt-2">
              Tes Karakteristik Pribadi
            </p>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 mt-6 shadow">
          <h2 className="font-bold text-lg">Menu Peserta</h2>
          <p className="text-slate-600 mt-2">
            Fitur latihan, tryout, pembahasan, dan riwayat nilai akan
            dikembangkan pada tahap berikutnya.
          </p>
        </section>

        <button
          onClick={handleLogout}
          className="mt-6 bg-red-600 text-white px-5 py-3 rounded-lg"
        >
          Keluar
        </button>
      </div>
    </main>
  );
}
