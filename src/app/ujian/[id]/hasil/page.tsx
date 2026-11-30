import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  BookOpen,
  ArrowLeft,
  RotateCcw,
  HelpCircle,
  Check,
  X,
} from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { dapatkanInfoGrade } from "@/lib/grade";
import type {
  ArahTeks,
  JawabanPeserta,
  PercobaanUjian,
  Soal,
  Ujian,
  UrutanSoalItem,
} from "@/types/database";

export const dynamic = "force-dynamic";

function formatDurasi(detik: number | null): string {
  if (!detik || detik <= 0) return "0 detik";
  const jam = Math.floor(detik / 3600);
  const mnt = Math.floor((detik % 3600) / 60);
  const dtk = detik % 60;
  if (jam > 0) return `${jam} jam ${mnt} menit ${dtk} detik`;
  if (mnt > 0) return `${mnt} menit ${dtk} detik`;
  return `${dtk} detik`;
}

export default async function HasilUjianPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profil } = await wajibLogin({ wajibProfilLengkap: true });
  const pengaturan = await ambilPengaturanSitus();

  const adminDb = buatKlienSupabaseAdmin();

  // 1. Ambil data ujian
  const { data: ujianData, error: errUjian } = await adminDb
    .from("ujian")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (errUjian || !ujianData) {
    notFound();
  }
  const ujian = ujianData as Ujian;

  // 2. Ambil percobaan terakhir peserta yang sudah selesai / dinilai
  const { data: percobaanData, error: errPercobaan } = await adminDb
    .from("percobaan_ujian")
    .select("*")
    .eq("peserta_id", profil.id)
    .eq("ujian_id", ujian.id)
    .neq("status", "berlangsung")
    .order("waktu_selesai", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (errPercobaan || !percobaanData) {
    return (
      <div className="min-h-dvh bg-[#f4f7fb]">
        <NavbarAplikasi
          namaSitus={pengaturan.nama_situs}
          namaPengguna={profil.nama_lengkap}
          peran={profil.peran}
        />
        <main className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#0f172a]">
            Belum Ada Hasil Ujian
          </h1>
          <p className="text-sm text-[#475569]">
            Anda belum menyelesaikan sesi ujian ini atau belum ada data penilaian.
          </p>
          <Link href={`/ujian/${ujian.id}/persiapan`} className="tombol-utama">
            Mulai Ujian
          </Link>
        </main>
      </div>
    );
  }

  const percobaan = percobaanData as PercobaanUjian;

  // 3. Cek apakah pembahasan boleh ditampilkan
  const bolehTampilPembahasan =
    ujian.tampilkan_pembahasan === "langsung" ||
    (ujian.tampilkan_pembahasan === "setelah_ditutup" &&
      (ujian.status === "ditutup" || ujian.status === "arsip"));

  // 4. Jika pembahasan boleh tampil, ambil data soal dan jawaban peserta
  let daftarReview: Array<{
    nomor: number;
    soal: Soal;
    jawabanDipilih: string | null;
    benar: boolean;
    pemetaan: Array<{ label: "A" | "B" | "C" | "D"; asal: "A" | "B" | "C" | "D" }>;
  }> = [];

  if (bolehTampilPembahasan) {
    const urutan = percobaan.urutan_soal_json as UrutanSoalItem[];
    const daftarId = urutan.map((u) => u.soal_id);

    const { data: soalList } = await adminDb
      .from("soal")
      .select("*")
      .in("id", daftarId);

    const mapSoal: Record<string, Soal> = {};
    for (const s of soalList || []) {
      mapSoal[s.id] = s as Soal;
    }

    const { data: jawabanList } = await adminDb
      .from("jawaban_peserta")
      .select("*")
      .eq("percobaan_id", percobaan.id);

    const mapJawaban: Record<string, JawabanPeserta> = {};
    for (const j of jawabanList || []) {
      mapJawaban[j.soal_id] = j as JawabanPeserta;
    }

    daftarReview = urutan.map((item, idx) => {
      const s = mapSoal[item.soal_id];
      const j = mapJawaban[item.soal_id];
      return {
        nomor: idx + 1,
        soal: s,
        jawabanDipilih: j?.jawaban_dipilih || null,
        benar: Boolean(j?.benar),
        pemetaan: item.pemetaan_pilihan,
      };
    });
  }

  // 5. Cek batas maksimal percobaan tersisa
  const { count: hitungPercobaan } = await adminDb
    .from("percobaan_ujian")
    .select("*", { count: "exact", head: true })
    .eq("peserta_id", profil.id)
    .eq("ujian_id", ujian.id)
    .neq("status", "dianulir");

  const bolehUlang =
    ujian.maks_percobaan === null ||
    ujian.maks_percobaan === 0 ||
    (hitungPercobaan ?? 0) < ujian.maks_percobaan;

  const nilaiKelulusan = ujian.nilai_kelulusan ?? 70;
  const adalahLulus = percobaan.lulus;
  const infoGrade = dapatkanInfoGrade(percobaan.grade);

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
        <Link
          href="/ujian"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Ujian</span>
        </Link>

        {/* Kartu Skor Utama */}
        <div className="kartu-putih overflow-hidden">
          <div
            className={`p-6 sm:p-8 text-center text-white ${
              adalahLulus ? "bg-[#16a34a]" : "bg-[#dc2626]"
            }`}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur">
              {adalahLulus ? (
                <CheckCircle2 className="h-10 w-10 text-white" />
              ) : (
                <XCircle className="h-10 w-10 text-white" />
              )}
            </div>

            <span className="mt-3 inline-block rounded-full bg-white/25 px-4 py-1 text-xs font-bold uppercase tracking-wider">
              {adalahLulus ? "Selamat, Anda Lulus!" : "Belum Lulus"}
            </span>

            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              Nilai: {percobaan.nilai}
            </h1>

            {adalahLulus && infoGrade.grade && (
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-1.5 backdrop-blur text-white">
                <span className="text-xl sm:text-2xl font-bold font-arabic-amiri">{infoGrade.arab}</span>
                <span className="text-sm sm:text-base font-semibold">• {infoGrade.label} ({infoGrade.arti})</span>
              </div>
            )}

            <p className="mt-1 text-sm text-white/90">
              Standar Kelulusan (KKM): {nilaiKelulusan} • Ujian: {ujian.judul}
            </p>
          </div>

          {/* Rincian Metrik */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-white border-b border-[#e2e8f0] text-center">
            <div>
              <p className="text-xs font-semibold text-[#64748b] uppercase">
                Jawaban Benar
              </p>
              <p className="mt-1 text-xl font-bold text-[#16a34a]">
                {percobaan.jumlah_benar} / {percobaan.total_soal}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#64748b] uppercase">
                Jawaban Salah / Kosong
              </p>
              <p className="mt-1 text-xl font-bold text-[#dc2626]">
                {percobaan.total_soal - percobaan.jumlah_benar}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#64748b] uppercase">
                Durasi Pengerjaan
              </p>
              <p className="mt-1 text-base font-bold text-[#0f172a]">
                {formatDurasi(percobaan.durasi_detik)}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#64748b] uppercase">
                Pelanggaran Anti-Curang
              </p>
              <p
                className={`mt-1 text-base font-bold ${
                  percobaan.jumlah_pelanggaran > 0
                    ? "text-[#ea580c]"
                    : "text-[#16a34a]"
                }`}
              >
                {percobaan.jumlah_pelanggaran} Kali
              </p>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="p-6 bg-[#f8fafc] flex flex-wrap items-center justify-between gap-3">
            <Link href="/ujian" className="tombol-sekunder !text-sm">
              <ArrowLeft className="h-4 w-4" />
              <span>Daftar Ujian</span>
            </Link>

            <div className="flex items-center gap-2">
              {adalahLulus && (
                <a
                  href={`/api/sertifikat/unduh?percobaan_id=${percobaan.id}&format=pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#15803d] transition-colors"
                >
                  <Award className="h-4 w-4" />
                  <span>Unduh Sertifikat</span>
                </a>
              )}
              {bolehUlang && ujian.status === "terbit" && (
                <Link
                  href={`/ujian/${ujian.id}/persiapan`}
                  className="tombol-utama !text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Ulangi Ujian</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Pembahasan Soal */}
        {bolehTampilPembahasan ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#2563eb]" />
              <h2 className="text-lg font-bold text-[#0f172a]">
                Pembahasan Soal & Kunci Jawaban
              </h2>
            </div>

            <div className="space-y-4">
              {daftarReview.map((item) => {
                if (!item.soal) return null;
                const soal = item.soal;
                const mapAsal = {
                  A: soal.pilihan_a_html,
                  B: soal.pilihan_b_html,
                  C: soal.pilihan_c_html,
                  D: soal.pilihan_d_html,
                };

                return (
                  <div
                    key={soal.id}
                    className={`kartu-putih p-5 space-y-4 border-2 ${
                      item.benar ? "border-[#bbf7d0]" : "border-[#fecaca]"
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-2">
                      <span className="text-xs font-bold text-[#64748b]">
                        Nomor #{item.nomor}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          item.benar
                            ? "bg-[#f0fdf4] text-[#16a34a]"
                            : "bg-[#fef2f2] text-[#dc2626]"
                        }`}
                      >
                        {item.benar ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> Benar
                          </>
                        ) : (
                          <>
                            <X className="h-3.5 w-3.5" /> Salah
                          </>
                        )}
                      </span>
                    </div>

                    <div
                      dir={soal.pertanyaan_dir}
                      className={`konten-soal text-base leading-relaxed ${
                        soal.pertanyaan_dir === "rtl" ? "font-[Amiri] text-lg" : ""
                      }`}
                      dangerouslySetInnerHTML={{ __html: soal.pertanyaan_html }}
                    />

                    {/* Review Pilihan */}
                    <div className="space-y-2 pt-1">
                      {item.pemetaan.map((p) => {
                        const dipilih = item.jawabanDipilih === p.label;
                        const adalahKunci = p.asal === soal.kunci_jawaban;

                        return (
                          <div
                            key={p.label}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${
                              adalahKunci
                                ? "border-[#16a34a] bg-[#f0fdf4]"
                                : dipilih
                                ? "border-[#dc2626] bg-[#fef2f2]"
                                : "border-[#e2e8f0] bg-white"
                            }`}
                          >
                            <span
                              className={`flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                adalahKunci
                                  ? "bg-[#16a34a] text-white"
                                  : dipilih
                                  ? "bg-[#dc2626] text-white"
                                  : "bg-[#f1f5f9] text-[#64748b]"
                              }`}
                            >
                              {p.label}
                            </span>

                            <div
                              className="flex-1 min-w-0"
                              dangerouslySetInnerHTML={{
                                __html:
                                  mapAsal[p.asal] || `<span class="text-gray-400">Pilihan ${p.label}</span>`,
                              }}
                            />

                            {adalahKunci && (
                              <span className="text-xs font-bold text-[#16a34a] flex-shrink-0">
                                Kunci Jawaban
                              </span>
                            )}
                            {!adalahKunci && dipilih && (
                              <span className="text-xs font-bold text-[#dc2626] flex-shrink-0">
                                Jawaban Anda
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Pembahasan */}
                    {soal.pembahasan_html && (
                      <div className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4 text-sm text-[#1e293b] space-y-1">
                        <span className="font-bold text-[#2563eb]">
                          Pembahasan:
                        </span>
                        <div
                          dir={soal.pembahasan_dir}
                          dangerouslySetInnerHTML={{
                            __html: soal.pembahasan_html,
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="kartu-putih p-6 text-center text-sm text-[#64748b]">
            {ujian.tampilkan_pembahasan === "setelah_ditutup"
              ? "Pembahasan soal akan ditampilkan setelah ujian resmi ditutup oleh pengajar."
              : "Pembahasan untuk ujian ini dinonaktifkan."}
          </div>
        )}
      </main>
    </div>
  );
}
