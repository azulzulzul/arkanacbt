import Link from "next/link";
import {
  ShieldCheck,
  ShieldX,
  Award,
  CheckCircle2,
  Calendar,
  BookOpen,
  Download,
  ExternalLink,
  ArrowLeft,
  Building2,
} from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import type { Sertifikat } from "@/types/database";

export const dynamic = "force-dynamic";

function formatTanggalIndo(isoString: string): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function HalamanVerifikasiSertifikat({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = await params;
  const kodeBersih = decodeURIComponent(kode).trim();

  const sesi = await dapatkanPenggunaSaatIni();
  const pengaturan = await ambilPengaturanSitus();

  const adminDb = buatKlienSupabaseAdmin();

  // Query sertifikat berdasarkan kode_verifikasi
  const { data: sertifikatData, error } = await adminDb
    .from("sertifikat")
    .select("*")
    .ilike("kode_verifikasi", kodeBersih)
    .maybeSingle();

  const sertifikat = sertifikatData as Sertifikat | null;
  const data = sertifikat?.snapshot_data_json;
  const adalahValid = Boolean(sertifikat && sertifikat.status === "valid");

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={sesi?.profil.nama_lengkap || null}
        peran={sesi?.profil.peran || "peserta"}
      />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {adalahValid && data ? (
          /* ================================================================ *
           *  SERTIFIKAT SAH & TERVERIFIKASI                                  *
           * ================================================================ */
          <div className="kartu-putih overflow-hidden shadow-lg border-2 border-[#bbf7d0]">
            {/* Header Status Valid */}
            <div className="bg-[#16a34a] p-6 sm:p-8 text-center text-white space-y-2">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                <ShieldCheck className="h-10 w-10 text-white" />
              </div>

              <span className="inline-block rounded-full bg-white/25 px-4 py-1 text-xs font-bold uppercase tracking-wider">
                Dokumen Resmi Terverifikasi
              </span>

              <h1 className="text-2xl sm:text-3xl font-extrabold">
                Sertifikat Sah & Terdaftar
              </h1>

              <p className="text-sm text-white/90 font-mono tracking-wider">
                ID Seri: {sertifikat.kode_verifikasi}
              </p>
            </div>

            {/* Rincian Verifikasi Publik (Privasi Terjamin: Tanpa Email & HP) */}
            <div className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                    Penerima Sertifikat
                  </span>
                  <p className="text-lg font-bold text-[#0f172a]">
                    {data.nama_peserta}
                  </p>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                    Nilai Kelulusan
                  </span>
                  <p className="text-lg font-bold text-[#16a34a]">
                    Skor: {data.nilai} / 100
                  </p>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                    Mata Ujian / Pelatihan
                  </span>
                  <p className="text-base font-bold text-[#0f172a]">
                    {data.judul_ujian}
                  </p>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                    Tanggal Kelulusan
                  </span>
                  <p className="text-base font-bold text-[#0f172a]">
                    {formatTanggalIndo(data.tanggal_lulus)}
                  </p>
                </div>
              </div>

              {/* Lembaga Penyelenggara */}
              <div className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4 flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-5 w-5 text-[#2563eb]" />
                  <div>
                    <span className="text-[#64748b]">Diterbitkan Oleh:</span>{" "}
                    <strong className="text-[#0f172a]">
                      {data.penyelenggara || pengaturan.nama_situs}
                    </strong>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 font-semibold text-[#16a34a]">
                  <CheckCircle2 className="h-4 w-4" />
                  Terotentikasi
                </span>
              </div>

              {/* Aksi Unduh Sertifikat Asli */}
              {sertifikat.percobaan_id && (
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={`/api/sertifikat/unduh?percobaan_id=${sertifikat.percobaan_id}&format=pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="tombol-utama w-full sm:w-auto !min-h-[48px] !px-8 text-center"
                  >
                    <Download className="h-5 w-5" />
                    <span>Unduh Dokumen PDF Resmi</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ================================================================ *
           *  SERTIFIKAT TIDAK DITEMUKAN / DIBATALKAN                          *
           * ================================================================ */
          <div className="kartu-putih overflow-hidden shadow-lg border-2 border-[#fecaca] text-center p-8 sm:p-12 space-y-5">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
              <ShieldX className="h-12 w-12" />
            </div>

            <div className="space-y-1">
              <span className="inline-block rounded-full bg-[#fef2f2] px-3.5 py-1 text-xs font-bold text-[#dc2626] border border-[#fecaca]">
                Verifikasi Tidak Valid
              </span>
              <h1 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
                Sertifikat Tidak Ditemukan
              </h1>
              <p className="text-sm text-[#475569] max-w-md mx-auto pt-1 leading-relaxed">
                Nomor seri <code className="bg-[#f1f5f9] px-2 py-0.5 rounded font-mono font-bold text-[#dc2626]">{kodeBersih}</code> tidak terdaftar dalam sistem Arkana-LMS atau telah dibatalkan oleh lembaga penyelenggara.
              </p>
            </div>

            <div className="pt-4">
              <Link href="/" className="tombol-sekunder !min-h-[44px]">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
