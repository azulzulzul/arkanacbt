# Rencana Fitur: Kritik, Saran, & Pertanyaan Peserta Pasca-Ujian

Dokumen ini merangkum arsitektur, alur UX, skema basis data, dan desain halaman untuk fitur **Kritik, Saran, & Pertanyaan Peserta** pada **ArkanaCBT**.

---

## 1. Tujuan & Keputusan Produk
- Memberi ruang bagi peserta untuk menyampaikan **Pertanyaan** (terkait materi/soal) atau **Kritik & Saran** secara terpisah dan terstruktur.
- **Saklar ON/OFF per Ujian:** Dapat diaktifkan atau dimatikan oleh **Admin** maupun **Editor Soal** pada form Buat/Edit Ujian, dengan nilai bawaan (**default**) **OFF**.
- **Hak Akses Panel Admin (`/admin/masukan`):** Dapat dibuka, dibaca, ditandai statusnya, dan diekspor CSV oleh **Admin & Editor Soal** *(aksi hapus permanen khusus Admin)*.

---

## 2. Alur UX Peserta (Posisi #2: Setelah Submit, Sebelum Lihat Nilai)

### Alasan Pemilihan Posisi
- Jawaban sudah tersimpan aman (`POST /api/ujian/kumpul`), timer sudah berhenti, dan mode anti-cheat/fullscreen sudah nonaktif → **nol risiko mengganggu pengerjaan ujian**.
- *Response rate* jauh lebih tinggi karena peserta sedang menunggu skor, dan masukan lebih objektif (belum terpengaruh emosi nilai).

### Desain Layar Transisi (`/ujian/[id]/hasil`)
Ketika `ujian.aktif_masukan_peserta === true` dan peserta belum mengirim masukan maupun belum klik *Lewati* untuk percobaan tersebut:
1. **Badge penenang di atas:** `✓ Jawaban berhasil disimpan`
2. **Judul & subjudul singkat:** *"Ada pertanyaan atau masukan? Sampaikan dulu sebelum melihat nilai (opsional)."*
3. **Segmented Control 50/50 (Ikon + Teks):**
   - Tab 1: **Pertanyaan**
   - Tab 2: **Kritik & Saran**
   - **State Preservation:** Teks di kedua tab disimpan terpisah sehingga tidak hilang saat berpindah tab; peserta bahkan dapat mengisi **keduanya sekaligus** (ditandai titik indikator kecil pada tab yang sudah terisi) dan mengirim dalam 1 kali klik.
4. **Input Teks Minimal Friksi (Gaya Tally / Linear):**
   - Placeholder dinamis sesuai tab, batas maksimal 1.000 karakter per tab, dan dukungan `Ctrl + Enter` di desktop.
5. **Hierarki Tombol Ramah Mobile (Thumb-Zone):**
   - Tombol utama (filled biru): **Kirim & Lihat Nilai**
   - Tombol lewati (ghost/netral, 1-tap): **Lewati, Langsung Lihat Nilai** (diingat per `percobaan_id` di `sessionStorage` agar tidak muncul berulang saat refresh).
6. **Jalur Cadangan di Halaman Hasil:** Jika peserta memilih *Lewati*, di bagian bawah halaman hasil tetap tersedia 1 kartu kecil opsional (*"Ada pertanyaan setelah melihat pembahasan?"*) yang dapat diisi maksimal 1 kali per percobaan.

---

## 3. Desain Database (`supabase/migrations/0002_masukan_peserta.sql`)

Menggunakan sistem **Migration Runner** yang sudah dibangun (`scripts/gabung-sql.mjs` → `/api/admin/migrasi`):

1. **Perubahan tabel `public.ujian`:**
   - `aktif_masukan_peserta boolean NOT NULL DEFAULT false`
   - `prompt_masukan_peserta text` *(opsional, kalimat pengantar khusus dari pembuat soal)*
2. **Tabel baru `public.masukan_peserta`:**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `ujian_id uuid NOT NULL REFERENCES public.ujian(id) ON DELETE CASCADE`
   - `percobaan_id uuid NOT NULL REFERENCES public.percobaan_ujian(id) ON DELETE CASCADE`
   - `peserta_id uuid NOT NULL REFERENCES public.profil(id) ON DELETE CASCADE`
   - `kategori text NOT NULL CHECK (kategori IN ('pertanyaan', 'kritik_saran'))`
   - `isi text NOT NULL CHECK (char_length(trim(isi)) BETWEEN 1 AND 1500)`
   - `status_baca text NOT NULL DEFAULT 'belum_dibaca' CHECK (status_baca IN ('belum_dibaca', 'sudah_dibaca', 'selesai'))`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - Constraint `UNIQUE (percobaan_id, kategori)` → setiap percobaan maksimal mengirim 1 **Pertanyaan** dan 1 **Kritik & Saran** (anti-spam sekaligus mendukung pengisian keduanya bersamaan).
3. **Keamanan & RLS:**
   - RLS aktif: peserta hanya bisa `SELECT` miliknya; Admin & Editor Soal bisa `SELECT`/`UPDATE` status baca.
   - Penulisan dilakukan lewat server (`POST /api/ujian/masukan`) dengan verifikasi kepemilikan `percobaan_id` dan dirender sebagai teks biasa (anti-XSS).

---

## 4. Desain Panel Admin & Editor Soal (`/admin/masukan`)

- **Navigasi:** Menu baru **"Masukan"** (ikon `MessageSquareText`) di `AdminSidebar.tsx` (desktop + drawer mobile) dengan badge jumlah pesan `belum_dibaca`. Izinkan rute `/admin/masukan` untuk `editor_soal` di `src/middleware.ts`.
- **Tata Letak Gaya Inbox (Mobile-First):**
  - **Stat Card 3 kolom ringkas di mobile:** `Belum Dibaca`, `Pertanyaan`, `Kritik & Saran`.
  - **Tab pemisah tegas:** `Semua` | `Pertanyaan (n)` | `Kritik & Saran (n)`.
  - **Filter ringkas:** per Ujian, Status Baca (`Belum Dibaca` / `Sudah Dibaca` / `Selesai`), dan Pencarian.
  - **Daftar & Modal Detail:**
    - Indikator titik biru untuk pesan `belum_dibaca` (otomatis berubah `sudah_dibaca` saat dibuka).
    - Badge warna pembeda (**Biru** = Pertanyaan, **Oranye/Teal** = Kritik & Saran).
    - Modal detail menampilkan isi lengkap, nama & email peserta, judul ujian, nilai percobaan peserta, tombol **Tandai Selesai**, tombol **Hubungi via WhatsApp** (jika ada nomor WA), serta **Hapus** (khusus Admin).
  - **Ekspor CSV:** Unduh rekap pertanyaan/masukan (UTF-8 BOM, siap buka di Excel).

---

## 5. Urutan Implementasi (Saat Siap Dieksekusi)
- [ ] **Tahap 1:** Buat `supabase/migrations/0002_masukan_peserta.sql` lalu jalankan `node scripts/gabung-sql.mjs` & perbarui `src/types/database.ts`.
- [ ] **Tahap 2:** Tambah saklar `aktif_masukan_peserta` (default OFF) pada `POST/PATCH /api/admin/ujian` dan UI `DasborUjian.tsx`.
- [ ] **Tahap 3:** Buat `POST /api/ujian/masukan` dan komponen layar transisi `FormMasukanPascaUjian.tsx` pada `/ujian/[id]/hasil/page.tsx`.
- [ ] **Tahap 4:** Buat API `GET/PATCH/DELETE /api/admin/masukan`, halaman `/admin/masukan/page.tsx`, komponen `DasborMasukanAdmin.tsx`, tambahkan menu di `AdminSidebar.tsx`, dan izinkan `editor_soal` di `src/middleware.ts`.
- [ ] **Tahap 5:** Uji build (`gabung-sql.mjs --cek`, `cek-atribusi.mjs`, `tsc --noEmit`, `npm run build`) dan uji tombol 1-klik **Perbarui Database** di `/admin`.
