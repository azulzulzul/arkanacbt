# Rencana Rilis Open Source, Akun Demo Admin, & Perlindungan Atribusi (Credit)

Dokumen ini merangkum arsitektur dan aturan untuk merilis **ArkanaCBT** sebagai proyek *open source* yang tetap menjaga keamanan repositori pengembangan internal, menyediakan akun Demo Admin *read-only*, serta melindungi atribusi pembuatnya secara hukum maupun teknis.

---

## 1. Strategi 2 Repositori (Private Dev + Public Open Source)

Agar pengembangan fitur baru tetap leluasa tanpa mengganggu stabilitas rilis publik:
- **Repo Private (`origin`):** Digunakan untuk eksperimen, pengembangan harian, dan data/konfigurasi internal.
- **Repo Public (`public`):** Khusus rilis stabil (*clean release*) untuk komunitas *open source*.
- **Aturan Rilis Bersih:**
  1. Pastikan `.env.local`, kunci privat, dan URL/email pribadi tidak pernah masuk ke repo *public*.
  2. Rilis perdana (`v1.0.0`) ke repo *public* dilakukan sebagai **1 commit awal bersih** agar riwayat eksperimen internal tidak ikut terbawa.
  3. Kelengkapan wajib di repo *public*: `LICENSE`, `NOTICE`, `README.md` (termasuk tombol *Deploy with Vercel* & peringatan atribusi), serta `.env.example`.

---

## 2. Akun Demo Admin (*Read-Only*)

Digunakan di situs demo publik agar calon pengguna bisa mengeksplorasi seluruh halaman Admin tanpa risiko merusak data:

- **Identifikasi Akun Demo:** Menggunakan peran `demo_admin` atau env `DEMO_ADMIN_EMAIL`.
- **Akses Tampilan (UI):**
  - Diizinkan membuka seluruh halaman Admin (`/admin`, `/admin/ujian`, `/admin/hasil`, `/admin/leaderboard`, `/admin/sertifikat`, `/admin/pengguna`, `/admin/pengaturan`).
  - Menampilkan *banner* info tipis di atas halaman admin: *"Mode Demo Admin (Hanya Baca) — Anda dapat melihat seluruh fitur tanpa mengubah data."*
  - Opsional: Tombol *"Masuk sebagai Demo Admin"* di halaman `/login` khusus pada situs demo.
- **Penjagaan Ketat di Server (`/api/admin/*`):**
  - Seluruh *endpoint* tulis (`POST`, `PUT`, `PATCH`, `DELETE`) wajib mengecek di baris teratas: jika pengakses adalah akun demo, tolak dengan **HTTP `403`** dan pesan: *"Mode Demo: Akun uji coba tidak diizinkan mengubah atau menghapus data."*
  - Tidak cukup hanya menonaktifkan tombol di UI agar aman dari permintaan API langsung lewat DevTools.

---

## 3. Lisensi: Bebas Dimodifikasi, Credit Wajib Tetap Ada

Pengguna *open source* bebas mengubah kode, tampilan, warna, maupun menambah fitur untuk kebutuhan lembaganya, **kecuali menghapus atau menyembunyikan atribusi/credit pembuat asli**.

### Pilihan Lisensi
1. **Opsi 1 — MIT + Klausul Atribusi UI Wajib *(Paling Simpel & Jelas)*:**
   - Menggunakan teks lisensi MIT yang familiar, ditambah 1 klausul khusus (*Additional Terms*): *"Pengguna bebas memodifikasi dan menggunakan perangkat lunak ini, namun dilarang menghapus, menyembunyikan, atau memalsukan pemberitahuan atribusi/credit yang tampil pada antarmuka aplikasi maupun berkas NOTICE."*
2. **Opsi 2 — CPAL-1.0 (*Common Public Attribution License*):**
   - Lisensi *open source* resmi yang disetujui OSI (*Open Source Initiative*) dan memang dirancang khusus untuk mewajibkan atribusi tetap tampil di antarmuka pengguna (*UI attribution*).

### Peringatan di `README.md` & `NOTICE`
Tambahkan bagian khusus di `README.md` dan file `NOTICE` yang menegaskan:
> **Peringatan Atribusi:** Aplikasi ini boleh dimodifikasi dan disesuaikan untuk lembaga Anda, namun **atribusi/credit kecil di footer, halaman masuk, dan panel verifikasi tidak boleh dihapus atau disembunyikan**. Penghapusan atribusi merupakan pelanggaran ketentuan lisensi.

---

## 4. Perlindungan Teknis Atribusi (Anti-Hapus Tidak Sengaja oleh AI/Pengguna)

Secara teknis di dunia *open source*, tidak ada kode yang 100% mustahil dihapus, tetapi kita bisa membuatnya **cukup sulit untuk dihapus sembarangan** sekaligus **langsung menggagalkan build** jika dihapus:

1. **Komponen Terpusat (`<KreditArkana />`):**
   - Satu komponen kecil, rapi, dan elegan (misal: *"Ditenagai oleh ArkanaCBT · oleh [Nama Anda]"*), tidak mengganggu estetika.
   - Teks dan tautan dirakit melalui *helper* dan konstanta di `src/lib/atribusi.ts` (bukan string mentah yang mudah dicari-hapus di satu baris).
2. **Tersebar di Banyak Titik Kritis:**
   - Dipasang di footer `LandingBawaan.tsx`, halaman `/login`, footer `AdminSidebar.tsx`, halaman publik `/verify/[kode]`, serta metadata aplikasi.
   - Jika salah satu titik dihapus atau disembunyikan, komponen lain tetap menampilkan atribusi.
3. **Pemeriksaan Integritas Saat Build (`prebuild` script):**
   - Menambahkan skrip `scripts/cek-atribusi.mjs` yang dijalankan otomatis sebelum `next build` (`"prebuild": "node scripts/cek-atribusi.mjs"`).
   - Skrip memverifikasi bahwa file `atribusi.ts`, `<KreditArkana />`, `LICENSE`, dan seluruh titik render masih utuh dan sesuai *checksum/hash*.
   - Jika AI atau pengguna menghapus credit, proses `npm run build` / deploy Vercel akan **otomatis gagal** dengan pesan jelas yang merujuk ke `LICENSE`.
4. **Pemeriksaan di CI (GitHub Actions):**
   - Menjalankan `cek-atribusi` pada setiap *Pull Request* di repo *public* agar kontribusi yang menghapus credit otomatis ditolak.
5. **Batasan Sehat (Yang Tidak Dilakukan):**
   - Tidak menggunakan *kill-switch*, *phone-home* pelacak diam-diam, ataupun *obfuscation* berat yang merusak kepercayaan komunitas *open source* serta menyulitkan pemeliharaan kode sendiri.

---

## 5. Urutan Pengerjaan (Saat Siap Dieksekusi)

- [ ] **Tahap 1:** Selesaikan Fase A — 1-Klik Installer `/install` (Vercel + Supabase) sesuai `docs/RENCANA-INSTALLER-1-KLIK.md`.
- [ ] **Tahap 2:** Implementasikan akun **Demo Admin (*Read-Only*)** beserta penjagaan `403` di seluruh `/api/admin/*`.
- [ ] **Tahap 3:** Buat `src/lib/atribusi.ts`, komponen `<KreditArkana />`, dan skrip `prebuild` pemeriksa integritas.
- [ ] **Tahap 4:** Siapkan `LICENSE`, `NOTICE`, `.env.example`, dan `README.md` (dengan tombol *Deploy with Vercel* & peringatan atribusi).
- [ ] **Tahap 5:** Lakukan *clean initial push* ke repositori *public* baru.
