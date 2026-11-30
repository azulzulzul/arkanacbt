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
