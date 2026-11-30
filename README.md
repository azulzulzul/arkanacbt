# Arkana-LMS

Sistem ulangan online pilihan ganda berbasis web (**Next.js App Router + TypeScript + Tailwind CSS + Supabase + Vercel**) yang dirancang **mobile-first** untuk peserta di handphone serta memiliki antarmuka berbahasa Indonesia penuh.

---

## 1. Persyaratan Awal

- **Node.js** versi 20 atau lebih baru (`node -v`)
- Akun gratis **Supabase** (https://supabase.com)
- Akun gratis **Vercel** (https://vercel.com) — paket **Hobby**
- Akun **Google Cloud Console** (jika ingin mengaktifkan tombol *Masuk dengan Google*)

---

## 2. Cara Menyiapkan Supabase

1. Buat proyek baru di dasbor Supabase (pilih region terdekat, misalnya Singapore).
2. Buka menu **SQL Editor** -> **New Query**.
3. Salin seluruh isi berkas `supabase/schema.sql`, tempel ke SQL Editor, lalu klik **Run**.
   - Skrip ini otomatis membuat semua tabel, indeks, trigger, kebijakan **Row Level Security (RLS)**, serta 3 bucket penyimpanan (`media-soal`, `aset-situs`, dan `template-sertifikat`).
4. Ambil kunci koneksi dari **Project Settings -> API**:
   - `Project URL` -> untuk `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key -> untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key -> untuk `SUPABASE_SERVICE_ROLE_KEY` (**rahasia, hanya di server**)

---

## 3. Mengaktifkan Login Email + Kata Sandi dan Google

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

## 4. Membuat Akun Admin Pertama

1. Buka dasbor Supabase -> **Authentication -> Users** -> **Add User** -> **Create new user**.
2. Masukkan alamat email admin asli Anda (jangan gunakan email `.test` saat go-live) dan buat kata sandi yang kuat, lalu centang **Auto Confirm User**.
3. Masukkan alamat email tersebut ke variabel lingkungan `ADMIN_EMAILS` (contoh: `ADMIN_EMAILS=admin@domainanda.com`).
4. Masuk melalui halaman `/login` memakai email + kata sandi tersebut. Sistem otomatis menetapkan peran **Admin** pada akun Anda.

### Menghubungkan Gmail ke Akun Admin
Setelah masuk sebagai Admin, Anda dapat menghubungkan akun Gmail ke akun yang sama melalui menu **Pengaturan -> Akun Saya** (atau `/profil`) dengan menekan **Hubungkan Gmail**. Setelah tertaut, Anda bisa masuk memakai tombol **Masuk dengan Google** dan tetap masuk ke akun Admin yang sama.

### Menambah Admin atau Editor Soal Lain
Penambahan staf sehari-hari dilakukan langsung dari aplikasi di menu **Pengguna & Peran** (`/admin/pengguna`), bukan dari `ADMIN_EMAILS`. Jumlah Admin dan Editor Soal tidak dibatasi.

---

## 5. Menjalankan Proyek Secara Lokal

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

## 6. Cara Deploy ke Vercel & Mengatur Subdomain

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

## 7. Anti-Tidur Supabase Free (`/api/health`)

Proyek Supabase paket gratis dapat berhenti sementara (*auto-pause*) jika tidak ada aktivitas sekitar 7 hari.
- Aplikasi menyediakan rute ringan **`GET /api/health`** yang hanya membaca 1 baris dari tabel `pengaturan_situs`.
- Pasang layanan cron gratis (misalnya cron-job.org atau UptimeRobot) untuk memanggil `https://<subdomain-anda>/api/health` setiap hari (1x per 24 jam).
- Jika proyek terlanjur *paused*, buka dasbor Supabase lalu klik **Restore / Resume project** dan tunggu beberapa menit.

---

## 8. Batasan Tingkat Gratis & Catatan Penting

- **Vercel Hobby**: Hanya untuk penggunaan non-komersial.
- **Supabase Free**: Kapasitas database 500 MB dan Storage 1 GB. Semua gambar soal yang diunggah otomatis dikompres ke format **WebP** agar hemat ruang.
- **Catatan Anti-Curang**: Mekanisme anti-curang berbasis browser (layar penuh, deteksi pindah tab, blokir salin-tempel, deteksi multi-tab) mempersulit kecurangan dan mencatat log pelanggaran di server, namun secara teknis tidak dapat mencegah 100% kecurangan fisik (misalnya memotret layar dengan ponsel lain).
- **Data Uji**: Jika saat pengembangan terdapat soal uji bertanda `SOAL UJI - HAPUS`, hapus seluruhnya melalui halaman Bank Soal sebelum ujian resmi dimulai.
