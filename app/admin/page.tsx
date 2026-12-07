import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (error || profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="bg-blue-900 text-white rounded-2xl p-6">
          <h1 className="text-2xl font-bold">Dashboard Admin</h1>
          <p className="mt-2">
            Selamat datang, {profile.full_name || "Admin"}!
          </p>
          <p className="text-sm mt-1">Pengelolaan Tryout SKD CPNS 2026</p>
        </header>

        <section className="grid gap-4 mt-6 md:grid-cols-3">
          <div className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-bold">Bank Soal</h2>
            <p className="text-sm text-slate-600 mt-2">
              Mengelola soal TWK, TIU, dan TKP.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-bold">Peserta</h2>
            <p className="text-sm text-slate-600 mt-2">
              Mengelola akun peserta.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-bold">Hasil Tryout</h2>
            <p className="text-sm text-slate-600 mt-2">
              Melihat hasil dan riwayat tryout.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
