import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import type { LandingSection, PengaturanSitus } from "@/types/database";

export const PENGATURAN_BAWAAN: PengaturanSitus = {
  id: 1,
  nama_situs: "Arkana-LMS",
  logo_url: null,
  teks_sambutan: "Selamat datang di sistem ulangan online Arkana-LMS.",
  nilai_kelulusan_bawaan: 70,
  batas_pelanggaran_bawaan: 3,
  maks_percobaan_bawaan: 1,
  grade_mumtaz_min: 90,
  grade_jayyid_jiddan_min: 75,
  grade_jayyid_min: 60,
  leaderboard_publik: false,
  mode_beranda: "landing_page",
  sumber_landing: "bawaan",
  hero_judul: "Ujian Online Modern, Jelas, dan Mudah Diakses",
  hero_deskripsi:
    "Kerjakan latihan dan ulangan pilihan ganda secara online dengan nyaman dari handphone maupun laptop.",
  hero_teks_tombol: "Mulai Sekarang",
  hero_gambar_url: null,
  notif_terbit_aktif: true,
  notif_terbit_judul: "📝 Ujian Baru: {judul}",
  notif_terbit_isi:
    "{jumlah} soal • {durasi}. Sudah dibuka sekarang, yuk kerjakan sebelum terlambat!",
  updated_at: new Date().toISOString(),
};

/**
 * Mengambil pengaturan situs dari Supabase.
 * Jika belum terkonfigurasi, mengembalikan nilai bawaan yang aman.
 */
export async function ambilPengaturanSitus(): Promise<PengaturanSitus> {
  try {
    const adminDb = buatKlienSupabaseAdmin();
    const { data } = await adminDb
      .from("pengaturan_situs")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!data) return PENGATURAN_BAWAAN;
    return data as PengaturanSitus;
  } catch {
    return PENGATURAN_BAWAAN;
  }
}

/**
 * Mengambil daftar bagian (sections) aktif untuk Landing Page Bawaan.
 */
export async function ambilLandingSections(): Promise<LandingSection[]> {
  try {
    const adminDb = buatKlienSupabaseAdmin();
    const { data } = await adminDb
      .from("landing_sections")
      .select("*")
      .eq("aktif", true)
      .order("urutan", { ascending: true });

    return (data ?? []) as LandingSection[];
  } catch {
    return [];
  }
}
