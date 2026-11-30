"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  BookOpen,
  Award,
  ShieldAlert,
  Maximize2,
  AlertTriangle,
  PlayCircle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import type { Ujian } from "@/types/database";

export default function PersiapanUjian({
  ujian,
  namaPeserta,
  emailPeserta,
}: {
  ujian: Ujian;
  namaPeserta: string;
  emailPeserta: string;
}) {
  const router = useRouter();
  const [setuju, setSetuju] = useState(false);
  const [sedangMemulai, setSedangMemulai] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const tanganiMulai = async () => {
    if (!setuju) return;
    setSedangMemulai(true);
    setPesanError(null);

    try {
      // 1. Minta mode Fullscreen jika didukung browser
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        // Beberapa browser mobile atau izin pengguna mungkin menolak fullscreen; tetap lanjutkan
      }

      // 2. Panggil API mulai ujian
      const res = await fetch("/api/ujian/mulai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ujian_id: ujian.id }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal memulai sesi ujian.");
      }

      // 3. Arahkan ke layar pengerjaan ujian
      router.push(`/ujian/${ujian.id}`);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memulai ujian."
      );
      setSedangMemulai(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/ujian"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Ujian</span>
      </Link>

      <div className="kartu-putih p-6 sm:p-8 space-y-6">
        {/* Header Ujian */}
        <div className="border-b border-[#e2e8f0] pb-6">
          <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#2563eb]">
            Konfirmasi & Persiapan Pengerjaan
          </span>
          <h1 className="mt-2 text-2xl font-bold text-[#0f172a] sm:text-3xl">
            {ujian.judul}
          </h1>
          {ujian.deskripsi && (
            <p className="mt-2 text-base text-[#475569] leading-relaxed">
              {ujian.deskripsi}
            </p>
          )}

          {/* Profil Peserta */}
          <div className="mt-4 rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div>
              <span className="text-[#64748b]">Peserta:</span>{" "}
              <strong className="text-[#0f172a]">{namaPeserta}</strong> ({emailPeserta})
            </div>
            <div className="text-[#2563eb] font-semibold">
              Watermark anti-curang akan aktif saat pengerjaan
            </div>
          </div>
        </div>

        {/* Ringkasan Parameter Ujian */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-[#2563eb]" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#64748b]">
              Jumlah Soal
            </p>
            <p className="mt-1 text-xl font-bold text-[#0f172a]">
              {ujian.jumlah_soal_tampil} Soal
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-center">
            <Clock className="mx-auto h-6 w-6 text-[#2563eb]" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#64748b]">
              Durasi Ujian
            </p>
            <p className="mt-1 text-xl font-bold text-[#0f172a]">
              {ujian.timer_aktif ? `${ujian.durasi_menit} Menit` : "Tanpa Batas"}
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-center">
            <Award className="mx-auto h-6 w-6 text-[#16a34a]" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#64748b]">
              Nilai Kelulusan
            </p>
            <p className="mt-1 text-xl font-bold text-[#16a34a]">
              {ujian.nilai_kelulusan} / 100
            </p>
          </div>
        </div>

        {/* Petunjuk Ujian */}
        {ujian.petunjuk && (
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 space-y-2">
            <h3 className="text-base font-bold text-[#0f172a]">
              Petunjuk Pengerjaan:
            </h3>
            <div className="text-sm text-[#334155] whitespace-pre-line leading-relaxed">
              {ujian.petunjuk}
            </div>
          </div>
        )}

        {/* Peringatan Sistem Anti-Curang */}
        <div className="rounded-2xl border-2 border-[#ea580c] bg-[#fff7ed] p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#ea580c] text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0f172a] sm:text-lg">
                Aturan Ketat & Sistem Pengawasan Anti-Curang
              </h3>
              <p className="text-sm text-[#475569] mt-0.5">
                Ujian ini diawasi secara otomatis oleh sistem deteksi pelanggaran real-time:
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 text-sm text-[#334155] pl-2 sm:pl-4">
            <li className="flex items-start gap-2">
              <Maximize2 className="h-4 w-4 text-[#ea580c] flex-shrink-0 mt-0.5" />
              <span>
                <strong>Mode Layar Penuh (Fullscreen):</strong> Sistem akan meminta layar penuh. Keluar dari fullscreen dihitung sebagai pelanggaran.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-[#ea580c] flex-shrink-0 mt-0.5" />
              <span>
                <strong>Dilarang Berpindah Tab / Aplikasi:</strong> Membuka tab baru, meminimalkan browser, atau membuka aplikasi lain akan langsung terdeteksi.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-[#ea580c] flex-shrink-0 mt-0.5" />
              <span>
                <strong>Dilarang Tab Ganda:</strong> Anda dilarang membuka ujian di lebih dari satu jendela atau perangkat secara bersamaan.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-[#ea580c] flex-shrink-0 mt-0.5" />
              <span>
                <strong>Klik Kanan & Copy Dinonaktifkan:</strong> Teks soal tidak dapat disalin atau diklik kanan.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-[#dc2626] flex-shrink-0 mt-0.5" />
              <span>
                <strong>Batas Pelanggaran:</strong> Maksimal pelanggaran adalah{" "}
                <strong className="text-[#dc2626]">{ujian.batas_pelanggaran} kali</strong>. Jika batas tercapai, sistem akan seketika mengunci layar dan mengumpulkan ujian Anda secara otomatis.
              </span>
            </li>
          </ul>
        </div>

        {/* Notifikasi Error */}
        {pesanError && (
          <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm font-semibold text-[#dc2626]">
            {pesanError}
          </div>
        )}

        {/* Persetujuan & Tombol Mulai */}
        <div className="pt-2 space-y-4">
          <label className="flex items-start gap-3 rounded-xl border border-[#cbd5e1] p-4 cursor-pointer hover:bg-[#f8fafc] transition-colors">
            <input
              type="checkbox"
              checked={setuju}
              onChange={(e) => setSetuju(e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded accent-[#2563eb]"
            />
            <span className="text-sm font-medium text-[#0f172a] leading-relaxed select-none">
              Saya telah membaca, memahami, dan menyetujui seluruh tata tertib serta bersedia mematuhi aturan sistem anti-curang pengerjaan ujian ini.
            </span>
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
            <Link
              href="/ujian"
              className="tombol-sekunder !min-h-[48px] !text-sm text-center"
            >
              Batal
            </Link>

            <button
              type="button"
              onClick={tanganiMulai}
              disabled={!setuju || sedangMemulai}
              className="tombol-utama !min-h-[48px] !text-base !px-8"
            >
              <PlayCircle className="h-5 w-5" />
              <span>{sedangMemulai ? "Mempersiapkan Ujian..." : "Mulai Kerjakan (Layar Penuh)"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
