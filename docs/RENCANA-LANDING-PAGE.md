# Rencana: Landing Page dengan Kelas sebagai Bintang Utama

Disusun dari pembacaan `src/components/LandingBawaan.tsx` (v1.3.0) dan tampilannya di ukuran desktop dan HP. Belum ada kode yang diubah. Tidak perlu migrasi database.

**Tujuan:** pengunjung paham dalam satu guliran bahwa ini tempat belajar (simak, catat, tanya, lulus, lanjut), bukan hanya aplikasi ujian. Karakter visual sekarang dipertahankan: huruf Playfair, video hero, narasi Jiping, dan kartu bertumpuk.

**Urutan kerja:** A (perbaikan cepat) → B (screenshot) → C (susunan baru) → D (penyempurnaan). A bisa dirilis sendiri.

---

## A. Perbaikan Cepat

1. **Hiasan 3D menimpa judul** di "Peta Pemahaman" ("Tepat Sasaran" di HP, "Sertifikat Peserta" di desktop). Hilang dengan sendirinya setelah C3. Bila A dirilis lebih dulu, sembunyikan prisma belakang.
2. **Tombol "Lihat Demo" menuju form login kosong.** Aplikasi sudah punya akun demo admin yang hanya bisa membaca (`/api/auth/demo-admin`).
   - Di situs demo resmi: arahkan ke `/login?demo=1`. Form login mengisi akun demo dan menampilkan keterangan "Mode demo, hanya bisa melihat".
   - Di instalasi milik orang lain: tombolnya cukup **Masuk**. Bedakan lewat variabel lingkungan, mis. `NEXT_PUBLIC_SITUS_DEMO=1`, bawaan mati.
3. **Klaim yang dikoreksi:**

   | Sekarang | Menjadi |
   |---|---|
   | "Mode Anonim · 100% Privat" | "Mode Anonim · Nama disembunyikan" |
   | "Nama & email Anda otomatis disamarkan sebelum terkirim" | "Nama dan email Anda tidak ditampilkan ke ustadz" |
   | "Sesi Rizki Pratama di-reset 1 klik oleh pengajar" | "Sesi Rizki Pratama di-reset oleh admin" |
   | "Kendali 1 Klik" | "Kendali di Tangan Admin" |

---

## B. Screenshot

### B1. Data contoh
Buat kelas khusus, mis. **Aqidah Dasar**, dengan 3 materi, alur bertingkat, dan kuis KKM di materi 1.
- Pakai **video kajian milik sendiri** atau yang sudah diizinkan.
- Pakai nama peserta karangan. Jangan pakai data peserta asli, email, atau kode gabung yang masih aktif.
- Periksa ejaan isi catatan dan pertanyaan, karena akan terbaca pengunjung.

### B2. Daftar pengambilan
Semua **mode gelap**. Laptop diambil di lebar 1440 px, HP di 390 px dengan skala 2× atau 3× (lewat DevTools). Simpan sebagai WebP di `public/landing/fitur/`.

| # | Berkas | Halaman | Yang harus terlihat |
|---|---|---|---|
| 1 | `materi-laptop.webp` | Materi, peserta | Video, progres, awal tab Catatanku |
| 2 | `materi-hp.webp` | Materi, peserta | Materi yang sama di HP |
| 3 | `jalur-laptop.webp` | `/materi` | Materi 1 terbuka, materi 2 bergembok |
| 4 | `catatan-hp.webp` | Materi, Catatanku | Video mini dan catatan dengan 2 penanda, mis. ▶ 03:50 |
| 5 | `tanya-hp.webp` | Materi, Tanya Ustadz | Pertanyaan bermenit dan jawabannya |
| 6 | `lulus-hp.webp` | Hasil kuis | Nilai lulus KKM |
| 7 | `kelola-kelas.webp` | `/admin/materi` | Daftar kelas, materi, dan soal gerbang |
| 8 | `jawab-ustadz.webp` | `/admin/pesan` | Pop-up video di menit yang ditanyakan dan kotak balasan |

- **Potong ke bagian pentingnya.** Screenshot satu layar penuh laptop tidak terbaca di HP. Untuk nomor 1, 3, 7, dan 8, siapkan juga potongan sempit (`-hp`) bila tulisannya terlalu kecil.
- Target di bawah 120 KB per gambar.
- `docs/screenshots/` sudah berisi gambar ujian untuk README (mis. `analisis-butir-soal.jpg`). Itu mode terang dan belum mencakup kelas, jadi hanya bisa menjadi cadangan untuk bagian Evaluasi.

### B3. Komponen bingkai
Buat `src/components/landing/BingkaiPerangkat.tsx` dengan prop `jenis: "laptop" | "hp" | "browser"`, `src`, `alt`, `lebar`, `tinggi`. Bingkai digambar dengan CSS dan isinya `next/image`. Bila tampilan aplikasi berubah, cukup ganti berkas gambarnya.

---

## C. Susunan Baru

Pecah `LandingBawaan.tsx` (1.943 baris) menjadi satu berkas per bagian di `src/components/landing/`.

### C1. Hero (tetap, teks diganti)
- **Label:** Kelas & Evaluasi Kajian
- **Judul:** Lebih dari Sekadar *"Jiping"*. Simak, Catat, Uji, Baru Lanjut.
- **Teks:** Kelas kajian online dengan rekaman, catatan bermenit, dan kuis di setiap materi, agar ilmu tidak berhenti di telinga.
- **Tombol:** Lihat Demo / Masuk · Install Gratis · Lihat Fitur

### C2. Tampilan utama (baru)
Mockup laptop (gambar 1) dengan HP di depannya (gambar 2). Guliran biasa.
- **Judul:** Satu Kelas, Semua di Satu Tempat.
- **Teks:** Rekaman, ringkasan, PDF, transkrip, dan catatan pribadi dalam satu halaman, nyaman di laptop maupun HP.

### C3. Narasi Jiping (tetap)
Pendekkan dari `240dvh` menjadi sekitar `180dvh`. Bagian geser menyamping "Peta Pemahaman" dihapus; isinya pindah ke C5.

### C4. Kartu bertumpuk: alur belajar (isi diganti)
Teks di kiri, mockup di kanan. Di HP, mockup di bawah teks.

| Kartu | Judul | Teks | Gambar |
|---|---|---|---|
| 1. Simak | Disimak Sungguhan, *Bukan Sekadar Diputar.* | Video tidak bisa dilompati ke bagian yang belum ditonton, dan progresnya tersimpan. Tersedia mode audio untuk materi yang menyediakannya. | 3 |
| 2. Catat | Catatan yang Tahu *Menit Keberapa.* | Tulis sambil menonton, sisipkan penanda menit, lalu klik untuk memutar ulang bagian itu. | 4 |
| 3. Tanya | Tanya Ustadz, *Tepat di Bagiannya.* | Pertanyaan dikirim bersama menit videonya, jadi ustadz langsung tahu bagian yang dimaksud. Bisa anonim. | 5 |
| 4. Lulus | Lulus KKM, *Materi Berikutnya Terbuka.* | Kuis di akhir materi memastikan peserta paham sebelum melangkah. Jalur bertingkat bisa dimatikan per kelas. | 6 |

Animasi kecil hanya di kartu 4: gembok materi 2 terbuka saat kartu muncul.

### C5. Evaluasi (ringkas, tanpa mockup besar)
Empat kartu kecil: **Analisis butir soal**, **Acak soal dan pilihan** (pertahankan animasi acaknya), **Pantauan live dan deteksi pindah tab**, **Sertifikat dengan QR**.

### C6. Untuk pengajar (baru)
Dua mockup bingkai browser.
- **Kelola Kelas Sesuai Kebutuhan** (gambar 7): buat kelas apa pun, publik atau privat dengan kode gabung, lalu susun materi dan kuisnya.
- **Jawab Tanpa Berpindah Halaman** (gambar 8): video terbuka di menit yang ditanyakan, langsung di kotak masuk.

### C7. Hafalan Juz 30 (satu baris)
Satu kartu pendek dengan cuplikan yang sudah ada.

### C8. Tiga langkah mulai (baru)
1. **Daftar atau masuk** dengan email atau Google.
2. **Pilih kelas**, atau masukkan kode gabung Kelas Privat.
3. **Simak, catat, dan kerjakan kuisnya.**

### C9. FAQ (baru)
Simpan di komponen. Data `landing_sections` di database tidak dipakai landing sekarang dan tidak punya halaman edit di admin.
- **Apakah bisa lewat HP?** Bisa. Aplikasi juga dapat dipasang di layar utama HP.
- **Apakah harus lulus kuis untuk lanjut?** Hanya di kelas dengan jalur bertingkat. Pengajar yang menentukan.
- **Siapa yang bisa melihat pertanyaan saya?** Anda dan pengelola kelas. Bila memilih anonim, nama Anda tidak ditampilkan.
- **Siapa yang bisa membaca catatan saya?** Catatan bersifat pribadi dan tidak tampil di halaman admin.
- **Bagaimana cara masuk Kelas Privat?** Dengan kode atau tautan gabung dari pengajar.
- **Apakah gratis?** Aplikasinya bisa dipasang sendiri secara gratis lewat GitHub.

### C10. Epilog dan footer (tetap)
Perbarui tautan navbar dan footer: **Alur Belajar**, **Evaluasi**, **Untuk Pengajar**, **FAQ**.

---

## D. Penyempurnaan

1. **Kurangi gerakan:** pakai `useReducedMotion`. Bila aktif, kartu tampil biasa tanpa menumpuk, narasi langsung terbaca, dan video hero diganti fotonya.
2. **Menu HP:** navbar sekarang tidak punya menu di layar kecil.
3. **Video hero di HP:** `latar.webm` 2,5 MB. Tampilkan foto saja di layar kecil atau saat mode hemat data aktif.
4. **Ukuran teks minimal 12 px**, kecuali tulisan di dalam screenshot.
5. **Deskripsi Google dan WhatsApp** (`src/lib/og-utama.ts`):
   > Kelas kajian online open-source: rekaman video, catatan bermenit, kuis KKM, Tanya Ustadz, dan sertifikat QR. Gratis dan nyaman di HP.

   Perbarui juga judul bawaan ("Ujian Online & Evaluasi Kajian" menjadi "Kelas & Evaluasi Kajian") dan gambar `opengraph-image.tsx`.
6. **README:** tambahkan screenshot kelas yang sama.

---

## Uji
- [ ] Tanpa menunggu animasi, pengunjung yang menggulir cepat tetap membaca judul dan teks setiap bagian.
- [ ] Tidak ada hiasan yang menimpa tulisan di lebar 360, 390, 768, 1280, dan 1536 px.
- [ ] Tulisan penting di dalam screenshot terbaca di HP.
- [ ] Mode terang dan gelap sama-sama rapi.
- [ ] Setelan "kurangi gerakan" dihormati.
- [ ] Guliran lancar di HP kelas menengah sungguhan.
- [ ] Tombol demo benar-benar masuk ke demo, dan tidak muncul di instalasi biasa.
- [ ] Setiap klaim di halaman cocok dengan fitur yang berjalan.
- [ ] Tidak ada data peserta asli di gambar.
- [ ] `npx tsc --noEmit` dan `npm run build` lolos.
