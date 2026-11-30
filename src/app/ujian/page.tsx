import Link from "next/link";
import {
  BookOpen,
  Clock,
  History,
  Trophy,
  Award,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Calendar,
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

  // 3. Hitung jumlah soal aktif per ujian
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

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#090d16] text-[#0f172a] dark:text-[#f1f5f9] transition-colors duration-200">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6">
        {/* Banner Selamat Datang */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                Halo, {profil.nama_lengkap || "Peserta"}
              </h1>
              <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
                Pilih ujian yang tersedia di bawah ini untuk mulai mengerjakan ulangan.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 sm:flex-shrink-0">
              <Link href="/leaderboard" className="tombol-sekunder !min-h-[42px] !text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
                <Trophy className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Papan Peringkat</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Daftar Ujian Tersedia */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Daftar Ujian Aktif
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {daftarUjian.length} Ujian Tersedia
            </span>
          </div>

          {daftarUjian.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center space-y-3">
              <Clock className="mx-auto h-10 w-10 text-slate-400" />
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Belum ada ujian yang diterbitkan saat ini
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Silakan periksa kembali nanti saat pengajar atau admin telah menerbitkan jadwal ujian.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {daftarUjian.map((ujian) => {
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

                return (
                  <div
                    key={ujian.id}
                    className="glass-card hover-lift rounded-2xl p-5 sm:p-6 transition-all duration-200"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {ujian.judul}
                          </h3>

                          {percobaanAktif && (
                            <span className="inline-flex items-center rounded-full bg-[#fff7ed] px-2.5 py-0.5 text-xs font-bold text-[#ea580c] border border-[#fdba74]">
                              Sedang Dikerjakan
                            </span>
                          )}

                          {!percobaanAktif && percobaanTerakhir && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold text-[#15803d] border border-[#86efac]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Sudah Dikerjakan
                            </span>
                          )}

                          {!percobaanAktif && percobaanTerakhir && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                percobaanTerakhir.lulus
                                  ? "bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]"
                                  : "bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]"
                              }`}
                            >
                              Nilai Terakhir: {percobaanTerakhir.nilai}
                              {percobaanTerakhir.lulus && percobaanTerakhir.grade && (
                                <span className="font-bold">
                                  • {dapatkanInfoGrade(percobaanTerakhir.grade).label} ({dapatkanInfoGrade(percobaanTerakhir.grade).arab})
                                </span>
                              )}
                            </span>
                          )}
                        </div>

                        {ujian.deskripsi && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                            {ujian.deskripsi}
                          </p>
                        )}

                        {/* Metrik Info Ujian */}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            {totalSoal} Soal Pilihan Ganda
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            {ujian.timer_aktif
                              ? `${ujian.durasi_menit} Menit`
                              : "Tanpa Batas Waktu"}
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            Passing Grade: {ujian.nilai_kelulusan}
                          </span>

                          {ujian.maks_percobaan !== null && (
                            <span className="text-slate-500 dark:text-slate-400">
                              Percobaan: {jumlahSelesai}/{ujian.maks_percobaan}
                            </span>
                          )}
                        </div>

                        {ujian.mode_jadwal === "terjadwal" && (
                          <div className="flex items-center gap-1.5 pt-1 text-xs text-slate-500 dark:text-slate-400">
                            <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            <span>
                              Jadwal: {formatTanggalIndo(ujian.jadwal_mulai)} s.d.{" "}
                              {formatTanggalIndo(ujian.jadwal_selesai)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Tombol Aksi */}
                      <div className="flex flex-col gap-2 sm:flex-shrink-0 sm:items-end">
                        {percobaanAktif ? (
                          <Link
                            href={`/ujian/${ujian.id}`}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#ea580c] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#c2410c]"
                          >
                            <PlayCircle className="h-4 w-4" />
                            <span>Lanjutkan Ujian</span>
                          </Link>
                        ) : habisPercobaan ? (
                          <div className="space-y-1 text-right">
                            <span className="inline-block rounded-xl bg-[#f1f5f9] px-4 py-2 text-xs font-semibold text-[#64748b]">
                              Batas Percobaan Habis
                            </span>
                            {percobaanTerakhir && (
                              <Link
                                href={`/ujian/${ujian.id}/hasil`}
                                className="block text-xs font-semibold text-[#2563eb] hover:underline"
                              >
                                Lihat Hasil Ujian →
                              </Link>
                            )}
                          </div>
                        ) : jadwalTerkunci ? (
                          <div className="text-right">
                            <span className="inline-block rounded-xl bg-[#f1f5f9] px-4 py-2 text-xs font-semibold text-[#64748b]">
                              {pesanJadwal}
                            </span>
                          </div>
                        ) : (
                          <Link
                            href={`/ujian/${ujian.id}/persiapan`}
                            className="tombol-utama !min-h-[46px] !text-sm"
                          >
                            <span>Mulai Ujian</span>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        )}

                        {!percobaanAktif && percobaanTerakhir && !habisPercobaan && (
                          <Link
                            href={`/ujian/${ujian.id}/hasil`}
                            className="text-xs font-semibold text-[#2563eb] hover:underline pt-1"
                          >
                            Lihat Hasil Sebelumnya
                          </Link>
                        )}

                        <div className="pt-1">
                          <RekamanMateriNonaktif tipe="tombol" judulUjian={ujian.judul} />
                        </div>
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
