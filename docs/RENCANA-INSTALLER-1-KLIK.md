# Rencana Fitur: 1-Klik Installer ala WordPress (Vercel + Supabase)

Dokumen ini menyimpan rancangan arsitektur **1-Klik Deploy & Setup Wizard (`/install`)** untuk **Arkana-LMS**, agar pengguna/lembaga baru dapat memasang aplikasi secara mandiri tanpa perlu copy-paste environment variables maupun menjalankan SQL secara manual di Supabase.

---

## 1. Tujuan Utama
- **Tanpa setting ENV manual:** Koneksi Supabase (`URL`, `ANON_KEY`, `SERVICE_ROLE_KEY`, dan `POSTGRES_URL_NON_POOLING`) otomatis disuntikkan lewat integrasi resmi **Vercel + Supabase**.
- **Tanpa buka Supabase SQL Editor:** Seluruh tabel, RLS policy, dan migrasi dijalankan otomatis dari halaman `/install`.
- **Tanpa generate VAPID keys manual:** Kunci Web Push (VAPID public & private key) otomatis di-generate saat instalasi dan disimpan aman di database.
- **Tanpa setting `ADMIN_EMAILS` manual:** Akun Admin pertama langsung dibuat melalui form wizard `/install`, lalu halaman `/install` otomatis terkunci permanen.

---

## 2. Arsitektur & Alur Pengguna

### Tahap 1 — Tombol "Deploy with Vercel" (1-Klik)
Tambahkan tombol di `README.md` dengan integrasi resmi Supabase Marketplace (`integration-ids=oac_VqOgBHqhEoFTPzGkPd7L0iH6`):

```markdown
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fazulzulzul%2FLMS&integration-ids=oac_VqOgBHqhEoFTPzGkPd7L0iH6)
```

Yang terjadi otomatis saat tombol diklik:
1. Repository di-clone ke akun GitHub pengguna.
2. Vercel meminta pengguna klik **Create / Connect Supabase** di layar yang sama.
3. Supabase otomatis menyuntikkan env ke project Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (atau `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
   - `SUPABASE_SERVICE_ROLE_KEY` (atau `SUPABASE_SECRET_KEY`)
   - `POSTGRES_URL_NON_POOLING` / `POSTGRES_URL`
4. URL domain Vercel otomatis terdaftar pada pengaturan Auth Supabase.

> **Catatan kompatibilitas env:** Pastikan helper Supabase di `src/lib/supabase/*` mendukung fallback nama env baru dari Vercel Marketplace (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_SECRET_KEY`) selain nama lama (`NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`).

---

### Tahap 2 — Setup Wizard `/install` ala WordPress

Saat aplikasi dibuka pertama kali (`/` atau `/login`):
- Middleware / server mengecek apakah instalasi sudah selesai (tabel `pengaturan_situs` sudah ada & minimal 1 akun ber-peran `admin` sudah terdaftar).
- Jika **belum**, pengguna otomatis diarahkan ke **`/install`**.
- Jika **sudah**, rute `/install` dan API `/api/install/*` **terkunci permanen (HTTP 403 / redirect ke `/`)**.

#### Langkah di Halaman `/install`:
1. **Pemeriksaan Sistem (Otomatis):**
   - Mengecek ketersediaan koneksi Supabase & `POSTGRES_URL_NON_POOLING`.
   - Jika belum terhubung, tampilkan panduan singkat menghubungkan Supabase Integration di Vercel.
2. **Langkah 1 — Inisialisasi Database (1 Klik):**
   - Endpoint `POST /api/install/database` memakai driver Postgres ringan (`pg` / `postgres`) dengan `POSTGRES_URL_NON_POOLING`.
   - Menjalankan 1 file SQL gabungan yang bersifat **idempoten** (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `DROP POLICY IF EXISTS ... CREATE POLICY ...`) yang menggabungkan `schema.sql` + `migrasi-fase-8.sql` + `migrasi-fase-9.sql` + `migrasi-fase-10.sql`.
3. **Langkah 2 — Identitas Lembaga & Akun Admin Pertama:**
   - Form input:
     - Nama Situs / Lembaga
     - Deskripsi Singkat (opsional)
     - Nama Lengkap Admin
     - Email Admin
     - Kata Sandi Admin
   - Endpoint `POST /api/install/selesai`:
     - Membuat user admin lewat `supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true })`.
     - Menyimpan baris `profil` dengan `peran = 'admin'` & `profil_lengkap = true`.
     - Menyimpan `pengaturan_situs` awal.
4. **Langkah 3 — Auto-Generate VAPID Keys & Konfigurasi Domain (Dinamis):**
   - Server otomatis menjalankan `webpush.generateVAPIDKeys()` saat instalasi selesai.
   - Menyimpan `vapid_public_key` dan `vapid_private_key` ke tabel `pengaturan_situs` (kolom private hanya dibaca lewat `buatKlienSupabaseAdmin()` di server; client mengambil public key via `GET /api/push/config`).
   - Memperbarui `src/lib/push.ts`, `TombolPushNotifikasi.tsx`, dan `BannerPushMelayang.tsx` agar bisa membaca VAPID key dari database sebagai fallback jika env `VAPID_*` tidak diset.
   - **Konfigurasi Auth Domain Dinamis (Opsional):**
     - Di form wizard `/install` disediakan input **opsional** *Supabase Personal Access Token (PAT)* (tidak disimpan ke DB, hanya dipakai sekali saat instalasi).
     - **Jika diisi:** Server otomatis memanggil Supabase Management API (`PATCH /v1/projects/{ref}/config/auth`) untuk mengatur `site_url` dan `uri_allow_list` (`https://<domain-aktif>/auth/callback`) sesuai domain yang sedang dipakai (termasuk custom domain TLD).
     - **Jika dikosongkan:** Wizard tetap lanjut normal tanpa error, dan di halaman selesai menampilkan catatan singkat 1 baris agar admin menambahkan custom domain TLD di *Supabase Dashboard → Authentication → URL Configuration* jika kelak memakai custom domain.

---

## 3. Catatan Fitur Opsional Pasca-Instalasi
- **Login Email & Password, Database, Bank Soal, Ujian, Sertifikat PDF, PWA, & Push Notifikasi:** Langsung aktif 100% setelah selesai wizard `/install`.
- **Login Google (Gmail):** Bersifat opsional — admin dapat mengaktifkannya kapan saja di Dashboard Supabase (*Authentication → Providers → Google*) menggunakan OAuth Client ID dari Google Cloud Console milik lembaga masing-masing.

---

## 4. Daftar Tugas Implementasi (Saat Siap Dikerjakan)
- [ ] Satukan `supabase/schema.sql` + migrasi 8, 9, 10 + kolom `vapid_public_key`, `vapid_private_key`, `sudah_terinstal` ke dalam 1 file SQL idempoten (`supabase/install-lengkap.sql`).
- [ ] Tambahkan fallback nama env Supabase Marketplace (`PUBLISHABLE_KEY` / `SECRET_KEY`) di `src/lib/supabase/*` dan `src/middleware.ts`.
- [ ] Jadikan `metadataBase` di `src/app/layout.tsx` otomatis membaca `NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL` (hilangkan fallback hardcoded `arkana-lms.vercel.app`), serta gunakan email admin dari DB untuk `VAPID_SUBJECT` di `src/lib/push.ts`.
- [ ] Pasang driver `pg` (atau `postgres`) + buat API `/api/install/status`, `/api/install/database`, dan `/api/install/selesai`.
- [ ] Buat halaman UI wizard `/install` (3 langkah + progress indikator + penguncian otomatis setelah selesai).
- [ ] Buat endpoint publik `GET /api/push/config` untuk mengambil `vapid_public_key` dari DB/env agar Push Notifikasi tetap jalan tanpa perlu setting env VAPID manual.
- [ ] Tambahkan tombol **Deploy with Vercel** + panduan singkat di `README.md`.
