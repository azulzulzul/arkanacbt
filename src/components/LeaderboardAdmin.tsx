"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  Users,
  Award,
  CheckCircle2,
  Calendar,
  Search,
  RefreshCw,
  Clock,
  TrendingUp,
  FileSpreadsheet,
} from "lucide-react";
import { dapatkanInfoGrade } from "@/lib/grade";

export interface ItemPeringkatAdmin {
  peringkat: number;
  peserta_id: string;
  nama_tampilan: string;
  nama_asli?: string;
  email?: string;
  nilai: number;
  grade?: string | null;
  durasi_detik: number;
  waktu_selesai: string;
  lulus: boolean;
  jumlah_percobaan: number;
  ujian_judul?: string;
}

export interface StatistikLeaderboard {
  total_peserta_unik: number;
  rata_rata_skor: number;
  tingkat_kelulusan: number;
  total_percobaan: number;
}

function formatDurasiSingkat(detik: number): string {
  if (detik <= 0) return "0 dtk";
  const mnt = Math.floor(detik / 60);
  const dtk = detik % 60;
  if (mnt > 0) return `${mnt}m ${dtk}s`;
  return `${dtk}s`;
}

function formatTanggalWIB(isoString: string): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LeaderboardAdmin({
  daftarUjianAwal,
}: {
  daftarUjianAwal: Array<{ id: string; judul: string }>;
}) {
  const [periode, setPeriode] = useState<"mingguan" | "bulanan" | "semua">("mingguan");
  const [ujianId, setUjianId] = useState<string>("semua");
  const [modeNilai, setModeNilai] = useState<"terbaru" | "rata_rata">("terbaru");
  const [kataKunci, setKataKunci] = useState("");

  const [papanPeringkat, setPapanPeringkat] = useState<ItemPeringkatAdmin[]>([]);
  const [statistik, setStatistik] = useState<StatistikLeaderboard>({
    total_peserta_unik: 0,
    rata_rata_skor: 0,
    tingkat_kelulusan: 0,
    total_percobaan: 0,
  });

  const [daftarUjian, setDaftarUjian] = useState(daftarUjianAwal);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [errorPesan, setErrorPesan] = useState<string | null>(null);

  const muatData = useCallback(async () => {
    setSedangMuat(true);
    setErrorPesan(null);
    try {
      const params = new URLSearchParams({
        periode,
        mode_nilai: modeNilai,
        ...(ujianId !== "semua" ? { ujian_id: ujianId } : {}),
      });

      const res = await fetch(`/api/leaderboard?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal memuat papan peringkat admin.");
      }

      setPapanPeringkat(json.papan_peringkat || []);
      if (json.statistik) {
        setStatistik(json.statistik);
      }
      if (json.daftar_ujian) {
        setDaftarUjian(json.daftar_ujian);
      }
    } catch (err: unknown) {
      setErrorPesan(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data."
      );
    } finally {
      setSedangMuat(false);
    }
  }, [periode, modeNilai, ujianId]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const peringkatTersaring = papanPeringkat.filter((item) => {
    if (!kataKunci.trim()) return true;
    const kata = kataKunci.trim().toLowerCase();
    return (
      (item.nama_asli || item.nama_tampilan).toLowerCase().includes(kata) ||
      (item.email || "").toLowerCase().includes(kata) ||
      (item.ujian_judul || "").toLowerCase().includes(kata)
    );
  });

  return (
    <div className="space-y-6">
      {/* ==================================================================== *
       *  STATISTIK RINGKAS ADMIN                                             *
       * ==================================================================== */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="kartu-putih p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase">
              Peserta Unik
            </p>
            <p className="text-2xl font-bold text-[#0f172a]">
              {statistik.total_peserta_unik}
            </p>
          </div>
        </div>

        <div className="kartu-putih p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase">
              Rata-Rata Skor
            </p>
            <p className="text-2xl font-bold text-[#0f172a]">
              {statistik.rata_rata_skor}
            </p>
          </div>
        </div>

        <div className="kartu-putih p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f0fdf4] text-[#16a34a]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase">
              Tingkat Kelulusan
            </p>
            <p className="text-2xl font-bold text-[#16a34a]">
              {statistik.tingkat_kelulusan}%
            </p>
          </div>
        </div>

        <div className="kartu-putih p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff7ed] text-[#ea580c]">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase">
              Total Percobaan
            </p>
            <p className="text-2xl font-bold text-[#ea580c]">
              {statistik.total_percobaan}
            </p>
          </div>
        </div>
      </div>

      {/* ==================================================================== *
       *  FILTER & PENCARIAN ADMIN                                            *
       * ==================================================================== */}
      <div className="kartu-putih p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Periode */}
            <select
              value={periode}
              onChange={(e) =>
                setPeriode(e.target.value as "mingguan" | "bulanan" | "semua")
              }
              className="min-h-[44px] rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="mingguan">Periode: Minggu Ini</option>
              <option value="bulanan">Periode: Bulan Ini</option>
              <option value="semua">Periode: Semua Waktu</option>
            </select>

            {/* Filter Ujian */}
            <select
              value={ujianId}
              onChange={(e) => setUjianId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="semua">Semua Ujian</option>
              {daftarUjian.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.judul}
                </option>
              ))}
            </select>

            {/* Mode Nilai */}
            <select
              value={modeNilai}
              onChange={(e) =>
                setModeNilai(e.target.value as "terbaru" | "rata_rata")
              }
              className="min-h-[44px] rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="terbaru">Nilai Percobaan Terakhir</option>
              <option value="rata_rata">Nilai Rata-rata Percobaan</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={muatData}
              disabled={sedangMuat}
              className="tombol-sekunder !min-h-[44px] !px-3.5 !text-sm"
              title="Segarkan Data"
            >
              <RefreshCw className={`h-4 w-4 ${sedangMuat ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
          </div>
        </div>

        {/* Input Pencarian */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari berdasarkan nama lengkap atau email peserta..."
            className="w-full min-h-[44px] rounded-xl border border-[#cbd5e1] bg-white py-2 pl-10 pr-4 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
          />
        </div>
      </div>

      {/* ==================================================================== *
       *  TABEL DETAIL ADMIN (TANPA SENSOR)                                   *
       * ==================================================================== */}
      <div className="kartu-putih overflow-hidden">
        <div className="border-b border-[#e2e8f0] px-5 py-4 bg-[#f8fafc] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#2563eb]" />
            <h2 className="text-sm font-bold text-[#0f172a]">
              Tabel Papan Peringkat Peserta ({peringkatTersaring.length} Peserta)
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#16a34a] bg-[#f0fdf4] border border-[#bbf7d0] px-2.5 py-0.5 rounded-full">
            Data Penuh Staf
          </span>
        </div>

        {sedangMuat ? (
          <div className="p-12 text-center text-sm font-medium text-[#64748b]">
            Memuat data papan peringkat admin...
          </div>
        ) : errorPesan ? (
          <div className="p-8 text-center text-sm font-semibold text-[#dc2626]">
            {errorPesan}
          </div>
        ) : peringkatTersaring.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Trophy className="mx-auto h-10 w-10 text-[#cbd5e1]" />
            <p className="text-base font-bold text-[#0f172a]">
              Tidak ada data yang cocok dengan kriteria
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f1f5f9] text-xs font-bold text-[#475569] uppercase tracking-wider border-b border-[#e2e8f0]">
                <tr>
                  <th className="py-3.5 px-4 text-center w-16">Rank</th>
                  <th className="py-3.5 px-4">Nama Lengkap</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Ujian</th>
                  <th className="py-3.5 px-4 text-center">Durasi</th>
                  <th className="py-3.5 px-4 text-center">Percobaan</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Grade</th>
                  <th className="py-3.5 px-4 text-right">Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {peringkatTersaring.map((item) => (
                  <tr
                    key={`${item.peserta_id}-${item.peringkat}`}
                    className="hover:bg-[#f8fafc] transition-colors min-h-[48px]"
                  >
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          item.peringkat === 1
                            ? "bg-[#ea580c] text-white shadow"
                            : item.peringkat === 2
                            ? "bg-[#64748b] text-white shadow"
                            : item.peringkat === 3
                            ? "bg-[#9a3412] text-white shadow"
                            : "bg-[#f1f5f9] text-[#475569]"
                        }`}
                      >
                        {item.peringkat}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-[#0f172a]">
                      {item.nama_asli || item.nama_tampilan}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[#64748b]">
                      {item.email || "—"}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[#334155]">
                      {item.ujian_judul || "—"}
                    </td>

                    <td className="py-3.5 px-4 text-center text-xs text-[#64748b]">
                      {formatDurasiSingkat(item.durasi_detik)}
                    </td>

                    <td className="py-3.5 px-4 text-center text-xs font-semibold text-[#0f172a]">
                      {item.jumlah_percobaan}x
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          item.lulus
                            ? "bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]"
                            : "bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]"
                        }`}
                      >
                        {item.lulus ? "Lulus" : "Tidak Lulus"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {item.lulus && item.grade ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#eff6ff] px-2 py-0.5 text-xs font-semibold text-[#1d4ed8]">
                          <span className="font-arabic-amiri font-bold">{dapatkanInfoGrade(item.grade).arab}</span>
                          <span>• {dapatkanInfoGrade(item.grade).label}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-[#94a3b8]">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`text-base font-extrabold ${
                          item.peringkat === 1
                            ? "text-[#ea580c]"
                            : item.nilai >= 70
                            ? "text-[#16a34a]"
                            : "text-[#0f172a]"
                        }`}
                      >
                        {item.nilai}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
