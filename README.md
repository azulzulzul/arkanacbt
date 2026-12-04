# ArkanaCBT

Sistem ulangan online pilihan ganda berbasis web modern (**Next.js 15 App Router + TypeScript + Tailwind CSS v4 + Supabase + Vercel**) yang dirancang **mobile-first** untuk peserta di handphone serta memiliki antarmuka berbahasa Indonesia penuh.

> **Peringatan Atribusi (Wajib):** Anda bebas memodifikasi, mengganti tema, dan menyesuaikan **ArkanaCBT** untuk kebutuhan lembaga Anda. Namun **credit kecil *"Made by Azul (Andika Zulfa Saputra)"* beserta tautan [instagram.com/andika.zulfa](https://instagram.com/andika.zulfa) di antarmuka aplikasi tidak boleh dihapus atau disembunyikan** (lihat berkas [NOTICE](./NOTICE)).

---

## 1. Fitur Utama & Modul Sistem

Sistem ArkanaCBT telah selesai dibangun secara lengkap dari **Fase 1 hingga Fase 8**:

1. **Autentikasi & Manajemen Pengguna (Fase 1)**:
   - Login ganda: Email + Kata Sandi dan Google OAuth (dengan tombol Tautkan Gmail).
   - Pengisian profil wajib (Nama Lengkap & Nomor WhatsApp) sebelum memulai ujian.
   - Hak akses berjenjang (*Admin*, *Editor Soal*, dan *Peserta*) dengan Row Level Security (RLS) di Supabase.
   - Bootstrap Admin pertama otomatis via variabel lingkungan `ADMIN_EMAILS`.

2. **Pengaturan Situs & Beranda Fleksibel (Fase 2)**:
   - Pengaturan nama situs, logo, teks sambutan, nilai kelulusan bawaan, dan batas pelanggaran.
   - Pilihan mode beranda: Landing Page interaktif atau langsung diarahkan ke halaman login.
   - Pilihan sumber landing page: Landing Page Bawaan atau Folder Khusus (`src/landing-custom`).

3. **Manajemen Ujian & Bank Soal (Fase 3)**:
   - Pembuatan ujian dengan kontrol durasi, mode jadwal (dadakan/terjadwal/berulang), batas pelanggaran, dan kebijakan pembahasan (langsung, setelah tutup, tidak pernah).
   - Editor soal pilihan ganda (A, B, C, D) dengan dukungan teks Arab RTL (*Right-to-Left*), upload gambar ke Supabase Storage, dan embed video YouTube.
   - Fitur impor soal massal melalui berkas CSV dan Excel (.xlsx).

4. **Sistem Pengerjaan Ujian Anti-Curang (Fase 4)**:
   - Mode layar penuh (*Fullscreen*) wajib saat ujian dimulai.
   - Deteksi kehilangan fokus layar, perpindahan tab (`visibilitychange`), dan *window blur*.
   - Pemblokiran klik kanan, inspect element / devtools, dan salin-tempel (*copy-paste*).
   - Pengacakan soal dan pengacakan opsi jawaban unik per peserta.
   - Hitung mundur waktu pengerjaan tersinkronisasi dan *auto-submit* saat waktu habis atau pelanggaran melampaui batas toleransi.

5. **Hasil Ujian, Pembahasan, & Papan Peringkat (Fase 5 & 6)**:
   - Evaluasi nilai otomatis langsung setelah ujian diserahkan.
   - Tampilan pembahasan interaktif sesuai kebijakan privasi ujian.
   - Papan peringkat (*Leaderboard*) peserta: Mingguan, Bulanan, dan Sepanjang Waktu dengan mode nilai terbaik atau nilai rata-rata.
   - Halaman publik papan peringkat yang aman dari kebocoran data privasi.

6. **Desainer Sertifikat Visual Canvas & Generator PDF/PNG (Fase 7)**:
   - Desainer visual berbasis canvas drag-and-drop di `/admin/sertifikat` menggunakan Pointer Events.
   - Pilihan 15 Google Fonts kurasi, konfigurasi warna, ukuran, alignment, dan koordinat persentase (0–100%).
   - Generator PDF A4 Landscape sisi server berbasis `pdf-lib` dan generator PNG/SVG dengan kode QR dinamis.
   - Halaman verifikasi publik di `/verify/[kode]` yang dapat diakses siapa saja via scan QR code tanpa login dan tetap menjaga kerahasiaan data pribadi peserta.

7. **Dasbor Hasil Ujian Admin, Anulir Nilai, & Ekspor CSV (Fase 8)**:
   - Dasbor rekapitulasi nilai lengkap di `/admin/hasil` dengan metrik kelulusan, rata-rata skor, dan total pelanggaran.
   - Filter dinamis berdasarkan ujian, status pengerjaan, rentang tanggal, dan pencarian peserta.
   - Modal inspeksi detail log pelanggaran anti-curang per percobaan ujian.
   - Fitur pembatalan / anulir nilai resmi oleh admin disertai catatan alasan dan pembatalan otomatis sertifikat terkait.
   - Fitur ekspor data rekapitulasi ke berkas CSV berformat UTF-8 dengan BOM (kompatibel penuh dengan Microsoft Excel).

---

## 2. Persyaratan Awal

- **Node.js** versi 20 atau lebih baru (`node -v`)
- Akun gratis **Supabase** (https://supabase.com)
- Akun gratis **Vercel** (https://vercel.com) — paket **Hobby**
- Akun **Google Cloud Console** (jika ingin mengaktifkan tombol *Masuk dengan Google*)

---

## 3. Cara Menyiapkan Supabase

1. Buat proyek baru di dasbor Supabase (pilih region terdekat, misalnya Singapore).
2. Buka menu **SQL Editor** -> **New Query**.
3. Salin seluruh isi berkas `supabase/schema.sql`, tempel ke SQL Editor, lalu klik **Run**.
   - Skrip ini otomatis membuat semua tabel, indeks, trigger, kebijakan **Row Level Security (RLS)**, serta 3 bucket penyimpanan (`media-soal`, `aset-situs`, dan `template-sertifikat`).
4. Ambil kunci koneksi dari **Project Settings -> API**:
   - `Project URL` -> untuk `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key -> untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key -> untuk `SUPABASE_SERVICE_ROLE_KEY` (**rahasia, hanya di server**)

---

## 4. Mengaktifkan Login Email + Kata Sandi dan Google

1. Di dasbor Supabase, buka **Authentication -> Providers**:
   - Pastikan **Email** dalam keadaan aktif.
   - Aktifkan **Google**: masukkan *Client ID* dan *Client Secret* dari Google Cloud Console (OAuth 2.0 Client ID).
   - Pada Google Cloud Console, tambahkan *Authorized redirect URI* yang diberikan oleh Supabase (berbentuk `https://<project-ref>.supabase.co/auth/v1/callback`).
2. Buka **Authentication -> URL Configuration**:
   - Isi **Site URL** dengan alamat situs Anda (untuk lokal: `http://localhost:3000`; setelah deploy isi dengan subdomain Vercel atau subdomain domain Anda).
   - Tambahkan ke **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `https://<subdomain-anda>/auth/callback` (isi setelah subdomain final ditentukan)

---

## 5. Membuat Akun Admin Pertama

1. Buka dasbor Supabase -> **Authentication -> Users** -> **Add User** -> **Create new user**.
2. Masukkan alamat email admin asli Anda (jangan gunakan email `.test` saat go-live) dan buat kata sandi yang kuat, lalu centang **Auto Confirm User**.
3. Masukkan alamat email tersebut ke variabel lingkungan `ADMIN_EMAILS` (contoh: `ADMIN_EMAILS=admin@domainanda.com`).
4. Masuk melalui halaman `/login` memakai email + kata sandi tersebut. Sistem otomatis menetapkan peran **Admin** pada akun Anda.

### Menghubungkan Gmail ke Akun Admin
Setelah masuk sebagai Admin, Anda dapat menghubungkan akun Gmail ke akun yang sama melalui menu **Pengaturan -> Akun Saya** (atau `/profil`) dengan menekan **Hubungkan Gmail**. Setelah tertaut, Anda bisa masuk memakai tombol **Masuk dengan Google** dan tetap masuk ke akun Admin yang sama.

### Menambah Admin atau Editor Soal Lain
Penambahan staf sehari-hari dilakukan langsung dari aplikasi di menu **Pengguna & Peran** (`/admin/pengguna`), bukan dari `ADMIN_EMAILS`. Jumlah Admin dan Editor Soal tidak dibatasi.

---

## 6. Menjalankan Proyek Secara Lokal

1. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   *(Di Windows PowerShell: `Copy-Item .env.example .env.local`)*
2. Lengkapi seluruh nilai di `.env.local` (gunakan `NEXT_PUBLIC_SITE_URL=http://localhost:3000` untuk lokal).
3. Pasang dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:3000` di browser.

---

## 7. Cara Deploy ke Vercel & Mengatur Subdomain

1. Unggah kode ke repositori Git (GitHub / GitLab / Bitbucket).
2. Buka Vercel -> **Add New Project** -> pilih repositori Anda.
3. Pada bagian **Environment Variables**, masukkan semua variabel dari `.env.example`:
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAILS`
4. Klik **Deploy**.
5. **Mengatur Subdomain Nanti (Tanpa Mengubah Kode)**:
   - Di Vercel -> **Project Settings -> Domains**, tambahkan subdomain pilihan Anda (misalnya `ujian.domainanda.com` atau subdomain `.vercel.app`).
   - Perbarui `NEXT_PUBLIC_SITE_URL` di Vercel Environment Variables agar sesuai dengan subdomain baru, lalu lakukan **Redeploy**.
   - Perbarui **Site URL** dan **Redirect URLs** di Supabase Authentication.

---

## 8. Anti-Tidur Supabase Free (`/api/health`)

Proyek Supabase paket gratis dapat berhenti sementara (*auto-pause*) jika tidak ada aktivitas sekitar 7 hari.
- Aplikasi menyediakan rute ringan **`GET /api/health`** yang hanya membaca 1 baris dari tabel `pengaturan_situs`.
- Pasang layanan cron gratis (misalnya cron-job.org atau UptimeRobot) untuk memanggil `https://<subdomain-anda>/api/health` setiap hari (1x per 24 jam).
- Jika proyek terlanjur *paused*, buka dasbor Supabase lalu klik **Restore / Resume project** dan tunggu beberapa menit.

---

## 9. Checklist Go-Live

Panduan langkah demi langkah dan checklist verifikasi produksi secara mendalam dapat dilihat pada berkas:
👉 **[DOKUMENTASI-GO-LIVE.md](DOKUMENTASI-GO-LIVE.md)**

---

## 10. Batasan Tingkat Gratis & Catatan Penting

- **Vercel Hobby**: Hanya untuk penggunaan non-komersial.
- **Supabase Free**: Kapasitas database 500 MB dan Storage 1 GB. Semua gambar soal yang diunggah otomatis dikompres ke format **WebP** agar hemat ruang.
- **Catatan Anti-Curang**: Mekanisme anti-curang berbasis browser (layar penuh, deteksi pindah tab, blokir salin-tempel, deteksi multi-tab) mempersulit kecurangan dan mencatat log pelanggaran di server, namun secara teknis tidak dapat mencegah 100% kecurangan fisik (misalnya memotret layar dengan ponsel lain).
- **Data Uji**: Jika saat pengembangan terdapat soal uji bertanda `SOAL UJI - HAPUS`, hapus seluruhnya melalui halaman Bank Soal sebelum ujian resmi dimulai.
