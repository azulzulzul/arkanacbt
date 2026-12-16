<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./docs/screenshots/banner-light.svg" />
  <img alt="ArkanaCBT" src="./docs/screenshots/banner-light.svg" width="520" />
</picture>

### Platform Ujian Online, Evaluasi Kajian & Hafalan Juz 30

<p>
  <a href="https://arkana-lms.vercel.app">Demo</a> &middot;
  <a href="#tampilan">Tampilan</a> &middot;
  <a href="#fitur-utama">Fitur</a> &middot;
  <a href="#instalasi-cepat">Instalasi</a> &middot;
  <a href="#pembaruan">Update</a> &middot;
  <a href="./DOKUMENTASI-GO-LIVE.md">Go-Live</a> &middot;
  <a href="./CHANGELOG.md">Changelog</a>
</p>

<p>
  <img src="https://img.shields.io/badge/versi-v1.2.0-2563EB?style=flat-square" alt="Versi v1.2.0" />
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-10B981?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 20+" />
  <img src="https://img.shields.io/badge/PWA-Mobile--First-6366F1?style=flat-square" alt="PWA Mobile-First" />
</p>

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fazulzulzul%2Farkanacbt&products=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22productSlug%22%3A%22supabase%22%2C%22integrationSlug%22%3A%22supabase%22%7D%5D&env=INSTALL_TOKEN&envDescription=Buat%20Kode%20Keamanan%20Instalasi%20%28min.%205%20karakter%3A%20huruf%2C%20angka%2C%20-%2C%20_%20tanpa%20spasi%29%20dan%20ingat%20kode%20ini%20untuk%20halaman%20%2Finstall)

</div>

---

**ArkanaCBT** adalah aplikasi CBT & evaluasi kajian berbasis **Next.js 15 + Supabase + Vercel** yang dirancang *mobile-first* dan berbahasa Indonesia penuh. Mulai dari ujian anti-curang berjadwal, bank soal Arab-Latin (RTL) + impor Excel/CSV, sertifikat PDF ber-QR verifikasi, ruang **Tanya Ustadz anonim**, hingga **Mini-Game Hafalan Juz 30** — semuanya siap jalan gratis di paket *free tier* Vercel & Supabase lewat wizard `/install`.

> **Atribusi Wajib:** Anda bebas memodifikasi dan menyesuaikan **ArkanaCBT** untuk lembaga Anda, namun kredit kecil *"Made by Azul (Andika Zulfa Saputra)"* beserta tautan [instagram.com/andika.zulfa](https://instagram.com/andika.zulfa) tidak boleh dihapus atau disembunyikan. Lihat [NOTICE](./NOTICE).

---

## Tampilan

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/landing-fitur.jpg" alt="Landing Page ArkanaCBT" />
      <br />
      <sub><strong>Landing Page Editorial</strong> — Preview ruang baca offline & fitur sistem</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/admin-bank-soal.jpg" alt="Panel Admin Bank Soal" />
      <br />
      <sub><strong>Panel Admin & Bank Soal</strong> — Editor Arab/Latin, impor Excel/CSV & filter cepat</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/desainer-sertifikat.jpg" alt="Desainer Sertifikat Canvas" />
      <br />
      <sub><strong>Desainer Sertifikat WYSIWYG</strong> — Drag-to-resize, warna inline & QR verifikasi</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/minigame-juz30.png" alt="Mini-Game Hafalan Juz 30" />
      <br />
      <sub><strong>Mini-Game Hafalan Juz 30</strong> — Mode Menghafal & Murojaah (37 surat Tanzil v1.1)</sub>
    </td>
  </tr>
</table>

---

## Fitur Utama

| Modul | Ringkasan Kemampuan |
| :--- | :--- |
| **Ujian Anti-Curang** | Fullscreen wajib, deteksi pindah tab & *window blur*, blokir salin-tempel, acak soal & opsi unik per peserta, *auto-save* offline, serta *auto-submit* saat waktu habis atau batas pelanggaran terlewati. |
| **Bank Soal & Impor** | Pilihan ganda tunggal/multi-jawaban, teks Arab **RTL**, unggah gambar terkompres WebP, embed YouTube, serta impor massal **Excel (`.xlsx`) & CSV**. |
| **Desainer Sertifikat** | Editor visual *drag-and-drop* & *resize* langsung di canvas, teks WYSIWYG (Bold/Italic/warna Hex), unggah latar kustom A4 Landscape, generator PDF server (`pdf-lib`), saklar ON/OFF per ujian, & verifikasi QR publik `/verify/[kode]`. |
| **Mini-Game Juz 30** | 37 surat Juz 30 verbatim (Tanzil Uthmani v1.1 + SHA-256 guard), mode **Menghafal** (bayangan huruf 10%) & **Murojaah**, penilaian ketat 3 bintang, combo *MasyaAllah!*, papan peringkat, & generator thumbnail share medsos. |
| **Tanya Ustadz Privat** | Ruang konsultasi peserta dengan **Mode Anonim** (identitas disembunyikan), balasan privat dari pengajar, serta notifikasi balasan belum dibaca. |
| **Pengumuman & Push** | Mading & pop-up carousel otomatis, jadwal kegiatan, pengingat push notifikasi (Web Push VAPID) ujian terjadwal, serta PWA siap install di HP. |
| **Admin & Analisis** | Dasbor hasil & analisis butir soal sulit, pantau *live* & reset sesi 1 klik, anulir nilai, ekspor CSV Excel, kontrol tutup pendaftaran, dan peran berjenjang (*Admin*, *Editor Soal*, *Peserta*) berbasis Supabase RLS. |

---

## Instalasi Cepat

### 1. Jalur 1-Klik Vercel + Wizard `/install` *(Direkomendasikan)*
1. Klik tombol **Deploy with Vercel** di atas (atau **Fork** repo ini lalu import di Vercel — jalur *Fork* direkomendasikan agar bisa update 1-klik lewat *Sync fork*).
2. Hubungkan **Supabase Integration** dan isi variabel `INSTALL_TOKEN` (minimal 5 karakter, bebas — simpan kode ini).
3. Setelah deploy selesai, buka `https://<domain-anda>/install` → masukkan `INSTALL_TOKEN` → klik **Siapkan Sekarang** → buat akun Admin pertama. Halaman `/install` otomatis terkunci setelah selesai.

### 2. Aktifkan Login Google *(Opsional)*
Di Supabase **Authentication → Providers → Google**, masukkan *Client ID* & *Client Secret* dari Google Cloud Console, lalu tambahkan URL berikut pada **Authentication → URL Configuration**:
- **Site URL:** `https://<domain-anda>`
- **Redirect URLs:** `https://<domain-anda>/auth/callback`

### 3. Jalankan Secara Lokal
```bash
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
npm install
npm run dev
```

---

## Pembaruan

- **Jalur Fork GitHub:** Buka repo fork Anda → klik **Sync fork → Update branch** (Vercel otomatis deploy ulang).
- **Jalur Deploy Button (tanpa install Git di PC):** Buka repo Anda di GitHub → **`<> Code`** → **Codespaces** → jalankan:
  ```bash
  git remote add upstream https://github.com/azulzulzul/arkanacbt.git
  git pull upstream main --no-rebase --allow-unrelated-histories -X theirs --no-edit
  git push origin main
  ```
- Jika versi baru menambah migrasi SQL, banner **Perbarui Database Sekarang** akan muncul otomatis di `/admin`.

---

## Anti-Tidur Supabase Free & Go-Live

- Proyek Supabase Free dapat *auto-pause* jika tidak ada aktivitas ~7 hari. Pasang cron gratis (mis. `cron-job.org` / UptimeRobot) untuk memanggil **`GET https://<domain-anda>/api/health`** 1× sehari.
- Panduan lengkap produksi & checklist verifikasi tersedia di **[DOKUMENTASI-GO-LIVE.md](./DOKUMENTASI-GO-LIVE.md)**.

---

## Lisensi & Atribusi

- **Kode Aplikasi:** Lihat [LICENSE](./LICENSE) dan ketentuan atribusi di [NOTICE](./NOTICE).
- **Teks Al-Qur'an Juz 30:** Menggunakan teks Utsmani verbatim *Tanzil Project v1.1* (`CC BY 3.0`) — lihat [NOTICE-QURAN-DATA.md](./NOTICE-QURAN-DATA.md).
