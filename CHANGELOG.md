# Changelog ArkanaCBT

Semua pembaruan penting pada **ArkanaCBT** dicatat pada berkas ini.

## [v1.0.1] - 2026-12-05
### Fitur Baru & Peningkatan
- **Panduan Aktivasi Login Google:** Pop-up panduan langkah demi langkah di panel Admin jika Google Auth belum diaktifkan di Supabase, sekaligus menonaktifkan tombol Login Google secara rapi di halaman masuk.
- **Pemberitahuan Update & Changelog:** Pengecekan versi rilis terbaru bebas rate-limit GitHub API lengkap dengan indikator versi di topbar, changelog, dan panduan update 100% online via GitHub Codespaces.
- **Migration Runner 1-Klik:** Deteksi pembaruan skema database otomatis di panel Admin (`/api/admin/migrasi`).
- **Tampilan Mobile Admin:** Perbaikan stat card, filter ringkas, tab horizontal, dan modal detail pada menu Pengguna & Peran.

## [v1.0.0] - 2026-12-05
### Rilis Awal Open Source
- **1-Klik Installer (`/install`):** Setup wizard untuk inisialisasi database, akun Admin pertama, dan auto-generate kunci Web Push (VAPID) secara otomatis.
- **Modul Lengkap Ujian Online:** Manajemen ujian, bank soal (teks Arab RTL, gambar, YouTube, impor Excel/CSV), anti-cheat fullscreen, papan peringkat, dan desainer sertifikat PDF/PNG dengan QR verifikasi publik.
