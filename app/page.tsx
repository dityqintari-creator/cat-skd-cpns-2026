
"use client";

import { useState } from "react";

export default function Home() {
  const [menu, setMenu] = useState("Beranda");

  return (
    <main>
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">CAT</span>
          <div>
            <strong>SKD CPNS 2026</strong>
            <small>Platform Latihan Seleksi ASN</small>
          </div>
        </div>
        <button className="login-btn" onClick={() => setMenu("Login")}>
          Masuk / Daftar
        </button>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="tag">PERSIAPAN SKD CPNS 2026</span>
          <h1>Raih Mimpimu Menjadi <span>ASN Indonesia</span></h1>
          <p>
            Persiapkan dirimu menghadapi Seleksi Kompetensi Dasar
            melalui latihan soal dan simulasi CAT secara gratis.
          </p>
          <button className="primary-btn" onClick={() => setMenu("Login")}>
            Mulai Tryout Gratis →
          </button>
          <p className="note">Gratis untuk seluruh peserta. Wajib memiliki akun.</p>
        </div>
        <div className="hero-card">
          <div className="card-top">SIMULASI CAT SKD</div>
          <div className="score-circle">500</div>
          <h3>Target Nilai SKD</h3>
          <p>TWK • TIU • TKP</p>
          <div className="progress"><span /></div>
          <small>Persiapkan dirimu mulai sekarang!</small>
        </div>
      </section>

      <section className="features">
        <h2>Fasilitas Latihan</h2>
        <p>Semua kebutuhan persiapan SKD dalam satu platform.</p>
        <div className="feature-grid">
          <article><b>01</b><h3>Tryout CAT</h3><p>Simulasi ujian dengan batas waktu dan navigasi soal.</p></article>
          <article><b>02</b><h3>Pembahasan Soal</h3><p>Pelajari jawaban dan penjelasan setiap soal.</p></article>
          <article><b>03</b><h3>Analisis Nilai</h3><p>Pantau hasil TWK, TIU, dan TKP.</p></article>
          <article><b>04</b><h3>Ranking Nasional</h3><p>Bandingkan hasil latihan dengan peserta lainnya.</p></article>
        </div>
      </section>

      <footer>
        <strong>CAT SKD CPNS 2026</strong>
        <p>Platform latihan mandiri. Tidak berafiliasi dengan BKN atau instansi pemerintah.</p>
      </footer>

      {menu === "Login" && (
        <div className="modal">
          <div className="modal-box">
            <button className="close" onClick={() => setMenu("Beranda")}>×</button>
            <h2>Selamat Datang!</h2>
            <p>Fitur pendaftaran dan login akan kita hubungkan pada tahap berikutnya.</p>
            <button className="primary-btn" onClick={() => setMenu("Beranda")}>Kembali</button>
          </div>
        </div>
      )}
    </main>
  );
}
