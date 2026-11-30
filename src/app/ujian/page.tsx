import Link from "next/link";
import {
  BookOpen,
  Clock,
  Trophy,
  Award,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Calendar,
  RotateCcw,
  Sparkles,
  GraduationCap,
  FileCheck2,
  ChevronRight,
  BarChart3,
} from "lucide-react";
import AppShellPeserta from "@/components/AppShellPeserta";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { dapatkanInfoGrade } from "@/lib/grade";
import RekamanMateriNonaktif from "@/components/RekamanMateriNonaktif";
import type { PercobaanUjian, Ujian } from "@/types/database";

export const dynamic = "force-dynamic";

function formatTanggalIndo(isoString: string | null): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function DaftarUjianPage() {
  const { profil } = await wajibLogin({ wajibProfilLengkap: true });
  const pengaturan = await ambilPengaturanSitus();

  const adminDb = buatKlienSupabaseAdmin();

  // 1. Ambil seluruh ulangan yang berstatus 'terbit'
  const { data: daftarUjianRaw } = await adminDb
    .from("ujian")
    .select("*")
    .eq("status", "terbit")
    .order("created_at", { ascending: false });

  const daftarUjian = (daftarUjianRaw || []) as Ujian[];

  // 2. Ambil seluruh percobaan pengguna saat ini
  const { data: percobaanListRaw } = await adminDb
    .from("percobaan_ujian")
    .select("*")
    .eq("peserta_id", profil.id)
    .order("created_at", { ascending: false });

  const percobaanList = (percobaanListRaw || []) as PercobaanUjian[];

  // Kelompokkan percobaan per ulangan
  const percobaanPerUjian: Record<string, PercobaanUjian[]> = {};
  for (const p of percobaanList) {
    if (!percobaanPerUjian[p.ujian_id]) {
      percobaanPerUjian[p.ujian_id] = [];
    }
    percobaanPerUjian[p.ujian_id].push(p);
  }

  // 3. Ambil jumlah sertifikat peserta
  const { count: hitungSertifikat } = await adminDb
    .from("sertifikat")
    .select("*", { count: "exact", head: true })
    .eq("peserta_id", profil.id);

  const totalSertifikatPeserta = hitungSertifikat || 0;

  // 4. Hitung jumlah soal aktif per ulangan
  const { data: soalAktifList } = await adminDb
    .from("soal")
    .select("ujian_id")
    .eq("status", "aktif")
    .eq("dihapus", false);

  const jumlahSoalPerUjian: Record<string, number> = {};
  for (const s of soalAktifList || []) {
    jumlahSoalPerUjian[s.ujian_id] = (jumlahSoalPerUjian[s.ujian_id] || 0) + 1;
  }

  const sekarang = new Date();

  // Statistik ringkas peserta
  const ulanganDiikutiSet = new Set(
    percobaanList.filter((p) => p.status !== "dianulir").map((p) => p.ujian_id)
  );
  const ulanganLulusSet = new Set(
    percobaanList.filter((p) => p.lulus).map((p) => p.ujian_id)
  );

  const totalDiikuti = ulanganDiikutiSet.size;
  const totalLulus = ulanganLulusSet.size;

  // Sambutan waktu dinamis (WIB)
  const jamSekarang = new Date().getUTCHours() + 7;
  let sapaanWaktu = "Selamat Datang";
  if (jamSekarang >= 4 && jamSekarang < 11) sapaanWaktu = "Selamat Pagi";
  else if (jamSekarang >= 11 && jamSekarang < 15) sapaanWaktu = "Selamat Siang";
  else if (jamSekarang >= 15 && jamSekarang < 18) sapaanWaktu = "Selamat Sore";
  else sapaanWaktu = "Selamat Malam";

  // Periksa apakah ada ulangan aktif yang sedang berlangsung
  const ulanganSedangBerlangsung = daftarUjian.find((u) => {
    const list = percobaanPerUjian[u.id] || [];
    return list.some((p) => p.status === "berlangsung");
  });

  return (
    <AppShellPeserta
      namaSitus={pengaturan.nama_situs}
      namaPengguna={profil.nama_lengkap}
      peran={profil.peran}
    >
      <div className="space-y-8">
        {/* ============================================================== */}
        {/* 1. HERO BANNER BERSIH TANPA TOMBOL DUPLIKAT                   */}
        {/* ============================================================== */}
        <section
          aria-label="Ringkasan Belajar"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#1e3a8a] p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10 border border-slate-800"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 backdrop-blur-md border border-blue-400/30">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  Katalog Ulangan & Evaluasi
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-300">
                  {pengaturan.nama_situs}
                </span>
              </div>

              <h1 className="text-2xl font-black tracking-tight sm:text-3xl text-white">
                {sapaanWaktu},{" "}
                <span className="text-blue-300">
                  {profil.nama_lengkap || profil.email?.split("@")[0] || "Peserta"}
                </span>
              </h1>
              <p className="max-w-2xl text-xs sm:text-sm text-slate-300 leading-relaxed">
                Pilih paket ulangan aktif di bawah ini untuk menguji pemahaman materi. Nilai di atas KKM otomatis menerbitkan sertifikat resmi ber-QR.
              </p>
            </div>

            {/* Maksimal 1 aksi kontekstual spesifik jika ada ulangan aktif */}
            {ulanganSedangBerlangsung && (
              <div className="shrink-0 pt-2 sm:pt-0">
                <Link
                  href={`/ujian/${ulanganSedangBerlangsung.id}`}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-orange-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-orange-600/30 hover:bg-orange-500 transition-all active:scale-[0.98]"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Lanjutkan Ulangan Aktif</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================== */}
        {/* 2. STATISTIK RINGKAS CAPAIAN ULANGAN PESERTA                  */}
        {/* ============================================================== */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            style={{ animationDelay: "50ms" }}
            className="animate-stagger glass-card hover:-translate-y-1 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Ulangan Tersedia
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800/60">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white tracking-tight">
                {daftarUjian.length}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Paket Aktif
              </span>
            </div>
          </div>

          <div
            style={{ animationDelay: "100ms" }}
            className="animate-stagger glass-card hover:-translate-y-1 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Ulangan Diikuti
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800/60">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white tracking-tight">
                {totalDiikuti}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Dari {daftarUjian.length} Ulangan
              </span>
            </div>
          </div>

          <div
            style={{ animationDelay: "150ms" }}
            className="animate-stagger glass-card hover:-translate-y-1 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Lulus KKM
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60">
                <GraduationCap className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white tracking-tight">
                {totalLulus}
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                {totalDiikuti > 0
                  ? `${Math.round((totalLulus / totalDiikuti) * 100)}% Kelulusan`
                  : "Siap"}
              </span>
            </div>
          </div>

          <div
            style={{ animationDelay: "200ms" }}
            className="animate-stagger glass-card hover:-translate-y-1 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sertifikat Diraih
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 border border-orange-100 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-800/60">
                <Award className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white tracking-tight">
                {totalSertifikatPeserta}
              </span>
              <Link
                href="/profil"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
              >
                <span>Lihat Sertifikat</span>
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. DAFTAR PAKET ULANGAN (BENTO GRID 2026)                      */}
        {/* ============================================================== */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Daftar Paket Ulangan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pilih ulangan untuk memulai pengerjaan soal dan penilaian otomatis
              </p>
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700/80 w-fit">
              {daftarUjian.length} Ulangan Aktif
            </span>
          </div>

          {daftarUjian.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
                <Clock className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Belum Ada Ulangan yang Diterbitkan
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Silakan periksa kembali saat pengajar atau administrator telah menerbitkan paket ulangan baru.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {daftarUjian.map((ujian, index) => {
                const totalSoal =
                  jumlahSoalPerUjian[ujian.id] !== undefined
                    ? Math.min(
                        jumlahSoalPerUjian[ujian.id],
                        ujian.jumlah_soal_tampil || 20
                      )
                    : ujian.jumlah_soal_tampil;

                const riwayatPercobaan = percobaanPerUjian[ujian.id] || [];
                const percobaanAktif = riwayatPercobaan.find(
                  (p) => p.status === "berlangsung"
                );
                const percobaanTerakhir = riwayatPercobaan[0];
                const jumlahSelesai = riwayatPercobaan.filter(
                  (p) => p.status !== "dianulir"
                ).length;

                // Periksa batas maksimal percobaan
                const habisPercobaan =
                  ujian.maks_percobaan !== null &&
                  ujian.maks_percobaan > 0 &&
                  jumlahSelesai >= ujian.maks_percobaan &&
                  !percobaanAktif;

                // Periksa jadwal
                let jadwalTerkunci = false;
                let pesanJadwal = "";
                if (ujian.mode_jadwal === "terjadwal") {
                  if (ujian.jadwal_mulai && sekarang < new Date(ujian.jadwal_mulai)) {
                    jadwalTerkunci = true;
                    pesanJadwal = `Dibuka: ${formatTanggalIndo(ujian.jadwal_mulai)}`;
                  } else if (
                    ujian.jadwal_selesai &&
                    sekarang > new Date(ujian.jadwal_selesai)
                  ) {
                    jadwalTerkunci = true;
                    pesanJadwal = `Ditutup: ${formatTanggalIndo(ujian.jadwal_selesai)}`;
                  }
                }

                // Info grade kelulusan
                const infoGradeTerakhir = percobaanTerakhir?.grade
                  ? dapatkanInfoGrade(percobaanTerakhir.grade)
                  : null;

                const nilaiTerakhir = percobaanTerakhir
                  ? Math.round(Number(percobaanTerakhir.nilai || 0))
                  : null;
                const nilaiKkm = ujian.nilai_kelulusan;

                return (
                  <div
                    key={ujian.id}
                    style={{ animationDelay: `${index * 40}ms` }}
                    className="animate-stagger glass-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all duration-200 group"
                  >
                    {/* SISI KIRI: Ikon, Info Paket & Metadata */}
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      {/* Ikon Tile Modern */}
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800/60 shrink-0 group-hover:scale-105 transition-transform mt-0.5">
                        <BookOpen className="h-5 w-5 stroke-[2.2]" />
                      </div>

                      {/* Detail Info */}
                      <div className="space-y-1.5 min-w-0 flex-1">
                        {/* Baris Judul & Badges */}
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {ujian.judul}
                          </h3>

                          {/* Status Badge Ringkas */}
                          {percobaanAktif ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 dark:bg-orange-950/60 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800/60">
                              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                              Sedang Dikerjakan
                            </span>
                          ) : percobaanTerakhir ? (
                            percobaanTerakhir.lulus ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                                <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                Lulus KKM
                                {infoGradeTerakhir && (
                                  <span className="font-arabic-amiri font-bold text-emerald-800 dark:text-emerald-300">
                                    ({infoGradeTerakhir.arab})
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60">
                                <AlertCircle className="h-3 w-3 text-rose-600 dark:text-rose-400" />
                                Belum Lulus
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60">
                              <Sparkles className="h-3 w-3 text-blue-500" />
                              Tersedia
                            </span>
                          )}
                        </div>

                        {/* Deskripsi (1 baris jika ada) */}
                        {ujian.deskripsi && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {ujian.deskripsi}
                          </p>
                        )}

                        {/* Baris Metadata Pills */}
                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1 font-medium">
                            <BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            {totalSoal} Soal
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-medium">
                            <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            {ujian.timer_aktif ? `${ujian.durasi_menit} Menit` : "Tanpa Batas"}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                            <Award className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            KKM {nilaiKkm}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-medium">
                            <RotateCcw className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                            {ujian.maks_percobaan !== null && ujian.maks_percobaan > 0
                              ? `Percobaan: ${jumlahSelesai}/${ujian.maks_percobaan}`
                              : "Bebas"}
                          </span>
                          {ujian.mode_jadwal === "terjadwal" && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400 font-bold">
                                <Calendar className="h-3.5 w-3.5" />
                                {pesanJadwal || "Terjadwal"}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SISI KANAN: Skor Capaian & Tombol Aksi */}
                    <div className="flex items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800/80 shrink-0">
                      {/* Skor Terakhir (jika pernah dikerjakan) */}
                      {percobaanTerakhir && (
                        <div className="flex flex-col items-start lg:items-end pr-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                            Skor Terakhir
                          </span>
                          <span
                            className={`text-base font-black tabular-nums ${
                              percobaanTerakhir.lulus
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {nilaiTerakhir}{" "}
                            <span className="text-xs font-semibold text-slate-400">/ 100</span>
                          </span>
                        </div>
                      )}

                      {/* Tombol Aksi */}
                      <div className="flex items-center gap-2">
                        {!percobaanAktif && percobaanTerakhir && (
                          <Link
                            href={`/ujian/${ujian.id}/hasil`}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-xs"
                            title="Lihat Rekap Hasil & Pembahasan"
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="hidden sm:inline">Pembahasan</span>
                          </Link>
                        )}

                        {percobaanAktif ? (
                          <Link
                            href={`/ujian/${ujian.id}`}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-orange-600/30 hover:bg-orange-500 transition-all active:scale-[0.98]"
                          >
                            <PlayCircle className="h-4 w-4" />
                            <span>Lanjutkan</span>
                          </Link>
                        ) : habisPercobaan ? (
                          <span className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            Percobaan Habis
                          </span>
                        ) : jadwalTerkunci ? (
                          <span className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            Terkunci
                          </span>
                        ) : (
                          <Link
                            href={`/ujian/${ujian.id}/persiapan`}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-600/25 hover:bg-blue-500 transition-all active:scale-[0.98]"
                          >
                            <span>{percobaanTerakhir ? "Ulangi" : "Mulai"}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}

                        <RekamanMateriNonaktif tipe="tombol" judulUjian={ujian.judul} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShellPeserta>
  );
}
