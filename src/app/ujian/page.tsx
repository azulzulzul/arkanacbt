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
import NavbarAplikasi from "@/components/NavbarAplikasi";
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

  // 1. Ambil seluruh ujian yang berstatus 'terbit'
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

  // Kelompokkan percobaan per ujian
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

  // 4. Hitung jumlah soal aktif per ujian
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
  const ujianDiikutiSet = new Set(
    percobaanList.filter((p) => p.status !== "dianulir").map((p) => p.ujian_id)
  );
  const ujianLulusSet = new Set(
    percobaanList.filter((p) => p.lulus).map((p) => p.ujian_id)
  );

  const totalDiikuti = ujianDiikutiSet.size;
  const totalLulus = ujianLulusSet.size;

  // Sambutan waktu dinamis (WIB)
  const jamSekarang = new Date().getUTCHours() + 7;
  let sapaanWaktu = "Selamat Datang";
  if (jamSekarang >= 4 && jamSekarang < 11) sapaanWaktu = "Selamat Pagi";
  else if (jamSekarang >= 11 && jamSekarang < 15) sapaanWaktu = "Selamat Siang";
  else if (jamSekarang >= 15 && jamSekarang < 18) sapaanWaktu = "Selamat Sore";
  else sapaanWaktu = "Selamat Malam";

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* ============================================================== */}
        {/* 1. HERO BANNER MODERN DENGAN STATISTIK PESERTA                */}
        {/* ============================================================== */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#1e3a8a] p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10 border border-slate-800">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 backdrop-blur-md border border-blue-400/30">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  Portal Pembelajaran & Ujian
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-300">
                  {pengaturan.nama_situs}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl text-white">
                {sapaanWaktu},{" "}
                <span className="text-blue-300">
                  {profil.nama_lengkap || profil.email?.split("@")[0] || "Peserta"}
                </span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                Pilih paket ujian aktif yang tersedia di bawah ini. Selesaikan evaluasi dengan nilai di atas batas kelulusan untuk memperoleh sertifikat resmi ber-QR.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/member"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 hover:shadow-blue-500/40 active:scale-[0.98]"
              >
                <Award className="h-4 w-4" />
                <span>Area Member & Sertifikat</span>
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md border border-white/15 transition-all hover:bg-white/20 active:scale-[0.98]"
              >
                <Trophy className="h-4 w-4 text-orange-400" />
                <span>Papan Peringkat</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. STATISTIK RINGKAS PENGERJAAN PESERTA                        */}
        {/* ============================================================== */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            style={{ animationDelay: "50ms" }}
            className="animate-stagger glass-card hover:-translate-y-1 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Ujian Tersedia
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
                Ujian Diikuti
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
                Dari {daftarUjian.length} Ujian
              </span>
            </div>
          </div>

          <div
            style={{ animationDelay: "150ms" }}
            className="animate-stagger glass-card hover:-translate-y-1 rounded-2xl p-5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Ujian Lulus KKM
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
                  : "Siap Ujian"}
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
                href="/member"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
              >
                <span>Lihat Sertifikat</span>
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. KATALOG UJIAN TERSEDIA (BENTO GRID 2026)                    */}
        {/* ============================================================== */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Daftar Paket Ujian
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pilih ujian untuk memulai simulasi evaluasi dan penilaian otomatis
              </p>
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700/80 w-fit">
              {daftarUjian.length} Ujian Terdaftar
            </span>
          </div>

          {daftarUjian.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
                <Clock className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Belum Ada Ujian yang Diterbitkan
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Silakan periksa kembali berkala saat pengajar atau administrator telah menerbitkan paket ujian baru.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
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
                    style={{ animationDelay: `${150 + index * 60}ms` }}
                    className="animate-stagger glass-card hover:-translate-y-1.5 group relative flex flex-col justify-between rounded-3xl p-6 transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-500 shadow-sm"
                  >
                    <div className="space-y-4">
                      {/* Baris Status Badge Atas */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {percobaanAktif ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-orange-950/60 px-3 py-1 text-xs font-bold text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800/60 shadow-xs">
                            <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
                            Sedang Dikerjakan
                          </span>
                        ) : percobaanTerakhir ? (
                          percobaanTerakhir.lulus ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 shadow-xs">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              Lulus KKM
                              {infoGradeTerakhir && (
                                <span className="font-arabic-amiri font-bold text-emerald-800 dark:text-emerald-300">
                                  ({infoGradeTerakhir.arab})
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/60 px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 shadow-xs">
                              <AlertCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                              Belum Capai KKM
                            </span>
                          )
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 shadow-xs">
                            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                            Tersedia
                          </span>
                        )}

                        {/* Nilai Terakhir Pill */}
                        {percobaanTerakhir && (
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            <span className="text-slate-500 dark:text-slate-400">Skor Terakhir:</span>
                            <span
                              className={`tabular-nums px-2 py-0.5 rounded-md ${
                                percobaanTerakhir.lulus
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
                                  : "bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300"
                              }`}
                            >
                              {nilaiTerakhir} / 100
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Judul & Deskripsi */}
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                          {ujian.judul}
                        </h3>
                        {ujian.deskripsi && (
                          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {ujian.deskripsi}
                          </p>
                        )}
                      </div>

                      {/* Visual Indikator KKM & Progress Nilai */}
                      <div className="rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 p-3.5 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                            <Award className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            Target Kelulusan (KKM)
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                            {nilaiKkm} / 100
                          </span>
                        </div>

                        {/* Progress Bar KKM */}
                        <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          {nilaiTerakhir !== null ? (
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                nilaiTerakhir >= nilaiKkm
                                  ? "bg-emerald-500 dark:bg-emerald-400"
                                  : "bg-rose-500 dark:bg-rose-400"
                              }`}
                              style={{ width: `${Math.min(100, Math.max(0, nilaiTerakhir))}%` }}
                            />
                          ) : (
                            <div
                              className="h-full bg-blue-500/30 rounded-full"
                              style={{ width: `${Math.min(100, Math.max(0, nilaiKkm))}%` }}
                            />
                          )}
                        </div>
                      </div>

                      {/* Metadata Grid */}
                      <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 pt-1">
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="truncate">{totalSoal} Soal Pilihan Ganda</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="truncate">
                            {ujian.timer_aktif
                              ? `${ujian.durasi_menit} Menit`
                              : "Tanpa Batas Waktu"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <RotateCcw className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          <span className="truncate">
                            {ujian.maks_percobaan !== null && ujian.maks_percobaan > 0
                              ? `Percobaan: ${jumlahSelesai}/${ujian.maks_percobaan}`
                              : "Percobaan Bebas"}
                          </span>
                        </div>
                        {ujian.mode_jadwal === "terjadwal" ? (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                            <span className="truncate">Terjadwal</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">Fleksibel</span>
                          </div>
                        )}
                      </div>

                      {ujian.mode_jadwal === "terjadwal" && (
                        <div className="rounded-xl bg-orange-50/70 dark:bg-orange-950/40 p-2.5 text-[11px] text-orange-800 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800/50 flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            Jadwal: {formatTanggalIndo(ujian.jadwal_mulai)} s.d.{" "}
                            {formatTanggalIndo(ujian.jadwal_selesai)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Tombol Aksi di Bawah Card */}
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col gap-2.5">
                      {percobaanAktif ? (
                        <Link
                          href={`/ujian/${ujian.id}`}
                          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-600/30 transition-all hover:bg-orange-500 hover:shadow-orange-500/40 active:scale-[0.98]"
                        >
                          <PlayCircle className="h-4 w-4" />
                          <span>Lanjutkan Ujian</span>
                        </Link>
                      ) : habisPercobaan ? (
                        <div className="space-y-2">
                          <div className="w-full text-center rounded-xl bg-slate-100 dark:bg-slate-800/80 px-4 py-2.5 text-xs font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            Batas Maksimal Percobaan Habis
                          </div>
                          {percobaanTerakhir && (
                            <Link
                              href={`/ujian/${ujian.id}/hasil`}
                              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                            >
                              <BarChart3 className="h-3.5 w-3.5" />
                              <span>Lihat Hasil & Pembahasan Ujian</span>
                            </Link>
                          )}
                        </div>
                      ) : jadwalTerkunci ? (
                        <div className="w-full text-center rounded-xl bg-slate-100 dark:bg-slate-800/80 px-4 py-2.5 text-xs font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                          {pesanJadwal}
                        </div>
                      ) : (
                        <Link
                          href={`/ujian/${ujian.id}/persiapan`}
                          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 hover:shadow-blue-500/40 active:scale-[0.98]"
                        >
                          <span>{percobaanTerakhir ? "Ulangi Ujian" : "Mulai Ujian"}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}

                      {!percobaanAktif && percobaanTerakhir && !habisPercobaan && (
                        <Link
                          href={`/ujian/${ujian.id}/hasil`}
                          className="text-center text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline pt-0.5 inline-flex items-center justify-center gap-1"
                        >
                          <BarChart3 className="h-3.5 w-3.5" />
                          <span>Lihat Riwayat & Pembahasan Sebelumnya</span>
                        </Link>
                      )}

                      <div className="pt-1">
                        <RekamanMateriNonaktif tipe="tombol" judulUjian={ujian.judul} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
