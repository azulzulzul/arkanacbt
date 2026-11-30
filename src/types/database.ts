export type PeranPengguna = "admin" | "editor_soal" | "peserta";

export interface Profil {
  id: string;
  email: string;
  nama_lengkap: string | null;
  nomor_whatsapp: string | null;
  peran: PeranPengguna;
  profil_lengkap: boolean;
  created_at?: string;
  updated_at?: string;
  dibuat_pada?: string;
  diperbarui_pada?: string;
}

export interface PengaturanSitus {
  id: number;
  nama_situs: string;
  deskripsi_situs?: string | null;
  logo_url: string | null;
  teks_sambutan?: string | null;
  nilai_kelulusan_bawaan?: number;
  nilai_kelulusan_default?: number;
  batas_pelanggaran_bawaan?: number;
  batas_pelanggaran_default?: number;
  leaderboard_publik?: boolean;
  mode_beranda: "landing_page" | "langsung_login" | "landing" | "login" | "ujian";
  sumber_landing: "bawaan" | "folder_khusus";
  hero_judul?: string;
  hero_deskripsi?: string;
  hero_teks_tombol?: string;
  hero_gambar_url?: string | null;
  updated_at?: string;
  diperbarui_pada?: string;
}

export interface LandingSection {
  id: string;
  kode: string;
  judul: string;
  deskripsi: string | null;
  konten_json: Record<string, unknown>;
  gambar_url: string | null;
  urutan: number;
  aktif: boolean;
  updated_at: string;
}

/**
 * Kontrak props untuk folder khusus src/landing-custom/index.tsx (Bagian 5A).
 * Hanya berisi data publik yang aman diserialkan — TANPA email dan TANPA WhatsApp.
 */
export interface LandingCustomProps {
  namaSitus: string;
  logoUrl: string | null;
  teksSambutan: string | null;
  sudahLogin: boolean;
  urlLogin: "/login";
  urlUjian: "/ujian";
  urlLeaderboard: "/leaderboard" | null;
  ujianPublik: Array<{
    id: string;
    judul: string;
    deskripsi: string | null;
  }>;
  leaderboardPublik: Array<{
    nama: string;
    nilaiTerakhir: number;
    rataRata: number;
  }> | null;
}

export type StatusUjian = "draf" | "terbit" | "ditutup" | "arsip";
export type ModeJadwal = "dadakan" | "terjadwal" | "berulang";
export type TampilkanPembahasan = "tidak_pernah" | "setelah_ditutup" | "langsung";

export interface Ujian {
  id: string;
  judul: string;
  deskripsi: string | null;
  petunjuk: string | null;
  jumlah_soal_tampil: number;
  timer_aktif: boolean;
  durasi_menit: number;
  nilai_kelulusan: number;
  acak_soal: boolean;
  acak_pilihan: boolean;
  maks_percobaan: number | null;
  mode_jadwal: ModeJadwal;
  jadwal_mulai: string | null;
  jadwal_selesai: string | null;
  tampilkan_pembahasan: TampilkanPembahasan;
  batas_pelanggaran: number;
  status: StatusUjian;
  dibuat_oleh: string | null;
  created_at: string;
  updated_at: string;
  jumlah_soal?: number;
}

export type StatusSoal = "draf" | "aktif" | "arsip";
export type ArahTeks = "ltr" | "rtl" | "auto";
export type KunciJawaban = "A" | "B" | "C" | "D";

export interface Soal {
  id: string;
  ujian_id: string;
  kategori: string | null;
  status: StatusSoal;
  pertanyaan_html: string;
  pertanyaan_dir: ArahTeks;
  gambar_soal_url: string | null;
  youtube_video_id: string | null;
  pilihan_a_html: string;
  pilihan_a_dir: ArahTeks;
  pilihan_a_gambar_url: string | null;
  pilihan_b_html: string;
  pilihan_b_dir: ArahTeks;
  pilihan_b_gambar_url: string | null;
  pilihan_c_html: string;
  pilihan_c_dir: ArahTeks;
  pilihan_c_gambar_url: string | null;
  pilihan_d_html: string;
  pilihan_d_dir: ArahTeks;
  pilihan_d_gambar_url: string | null;
  kunci_jawaban: KunciJawaban;
  pembahasan_html: string | null;
  pembahasan_dir: ArahTeks;
  pembahasan_gambar_url: string | null;
  dihapus: boolean;
  dibuat_oleh: string | null;
  created_at: string;
  updated_at: string;
}