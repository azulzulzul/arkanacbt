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
  Medal,
  Sparkles,
} from "lucide-react";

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
    timeZone: "Asia/Jakarta",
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
  const [periode, setPeriode] = useState<"mingguan" | "bulanan" | "semua">(
    "mingguan"
  );
  const [ujianId, setUjianId] = useState<string>("semua");
  const [modeNilai, setModeNilai] = useState<"terbaru" | "rata_rata">(
    "terbaru"
  );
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
        throw new Error(
          json.error || "Gagal memuat papan peringkat admin."
        );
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
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat data."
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
    const q = kataKunci.toLowerCase();
    const namaT = item.nama_tampilan?.toLowerCase() || "";
    const namaA = item.nama_asli?.toLowerCase() || "";
    const email = item.email?.toLowerCase() || "";
    return namaT.includes(q) || namaA.includes(q) || email.includes(q);
  });

  const top3 = peringkatTersaring.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Kartu Ringkasan Metrik Leaderboard */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#2563eb]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Peserta Unik
              </p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">
                {statistik.total_peserta_unik}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tingkat Kelulusan
              </p>
              <p className="text-2xl font-black text-emerald-700 mt-0.5">
                {statistik.tingkat_kelulusan}%
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#2563eb]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Rata-rata Skor
              </p>
              <p className="text-2xl font-black text-[#2563eb] mt-0.5">
                {statistik.rata_rata_skor}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-[#ea580c]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Percobaan
              </p>
              <p className="text-2xl font-black text-[#ea580c] mt-0.5">
                {statistik.total_percobaan}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Bar Pencarian */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs ring-1 ring-slate-900/5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Periode */}
            <select
              value={periode}
              onChange={(e) =>
                setPeriode(e.target.value as "mingguan" | "bulanan" | "semua")
              }
              className="min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#2563eb] focus:bg-white focus:outline-none"
            >
              <option value="mingguan">Periode: Minggu Ini</option>
              <option value="bulanan">Periode: Bulan Ini</option>
              <option value="semua">Periode: Semua Waktu</option>
            </select>

            {/* Filter Ujian */}
            <select
              value={ujianId}
              onChange={(e) => setUjianId(e.target.value)}
              className="min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#2563eb] focus:bg-white focus:outline-none"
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
              className="min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#2563eb] focus:bg-white focus:outline-none"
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
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              title="Segarkan Data"
            >
              <RefreshCw
                className={`h-4 w-4 ${sedangMuat ? "animate-spin" : ""}`}
              />
              <span>Segarkan</span>
            </button>
          </div>
        </div>

        {/* Input Pencarian */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari berdasarkan nama peserta atau email..."
            className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-[#2563eb] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* ==================================================================== *
       *  PODIUM 3 BESAR VEKTOR MURNI (BEBAS EMOJI & BEBAS KUNING)             *
       * ==================================================================== */}
      {!sedangMuat && top3.length > 0 && !kataKunci && (
        <div className="grid gap-4 sm:grid-cols-3 pt-1">
          {/* Juara 2 (Perak / Slate Metallic) */}
          {top3[1] && (
            <div className="order-2 sm:order-1 rounded-3xl border-2 border-slate-300 bg-gradient-to-b from-slate-50 to-white p-6 text-center shadow-xs flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-600 text-white shadow-md">
                  <Medal className="h-7 w-7" />
                </div>
                <span className="inline-block rounded-full bg-slate-200 px-3 py-0.5 text-xs font-bold text-slate-700">
                  Peringkat 2 • Perak
                </span>
                <h3 className="text-base font-bold text-slate-900 truncate">
                  {top3[1].nama_tampilan}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {top3[1].ujian_judul}
                </p>
                {top3[1].email && (
                  <p className="text-[11px] text-slate-400 truncate">
                    {top3[1].email}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200">
                <div className="text-2xl font-black text-slate-900">
                  {top3[1].nilai}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-1 font-medium font-mono">
                  <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{formatDurasiSingkat(top3[1].durasi_detik)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Juara 1 (Emas / Oranye Amber Elegan #ea580c) */}
          {top3[0] && (
            <div className="order-1 sm:order-2 rounded-3xl border-2 border-orange-400 bg-gradient-to-b from-orange-50/60 to-white p-6 sm:-mt-2 text-center shadow-md flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ea580c] text-white shadow-lg">
                  <Trophy className="h-8 w-8" />
                </div>
                <span className="inline-block rounded-full bg-orange-100 px-3.5 py-0.5 text-xs font-black text-orange-800 border border-orange-200">
                  Peringkat 1 • Emas
                </span>
                <h3 className="text-lg font-black text-slate-900 truncate">
                  {top3[0].nama_tampilan}
                </h3>
                <p className="text-xs text-[#ea580c] font-bold truncate">
                  {top3[0].ujian_judul}
                </p>
                {top3[0].email && (
                  <p className="text-[11px] text-slate-400 truncate">
                    {top3[0].email}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-orange-200">
                <div className="text-3xl font-black text-[#ea580c]">
                  {top3[0].nilai}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 mt-1 font-semibold font-mono">
                  <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{formatDurasiSingkat(top3[0].durasi_detik)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Juara 3 (Perunggu / Bronze Tembaga #9a3412) */}
          {top3[2] && (
            <div className="order-3 rounded-3xl border-2 border-amber-600/60 bg-gradient-to-b from-amber-50/40 to-white p-6 text-center shadow-xs flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#9a3412] text-white shadow-md">
                  <Medal className="h-7 w-7" />
                </div>
                <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-[#7c2d12]">
                  Peringkat 3 • Perunggu
                </span>
                <h3 className="text-base font-bold text-slate-900 truncate">
                  {top3[2].nama_tampilan}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {top3[2].ujian_judul}
                </p>
                {top3[2].email && (
                  <p className="text-[11px] text-slate-400 truncate">
                    {top3[2].email}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200">
                <div className="text-2xl font-black text-slate-900">
                  {top3[2].nilai}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-1 font-medium font-mono">
                  <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{formatDurasiSingkat(top3[2].durasi_detik)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== *
       *  TABEL DETAIL ADMIN DATA LENGKAP                                     *
       * ==================================================================== */}
      <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs ring-1 ring-slate-900/5">
        <div className="border-b border-slate-100 px-5 py-4 bg-slate-50/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#2563eb]" />
            <h2 className="text-sm font-bold text-slate-900">
              Daftar Peringkat Peserta ({peringkatTersaring.length} Peserta)
            </h2>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Data Penuh Administrator
          </span>
        </div>

        {sedangMuat ? (
          <div className="p-16 text-center text-sm font-medium text-slate-500">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#2563eb]" />
            <p className="mt-2 font-semibold">Memuat data papan peringkat...</p>
          </div>
        ) : errorPesan ? (
          <div className="p-8 text-center text-sm font-semibold text-rose-600">
            {errorPesan}
          </div>
        ) : peringkatTersaring.length === 0 ? (
          <div className="p-16 text-center space-y-2">
            <Trophy className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-base font-bold text-slate-800">
              Tidak ada data yang cocok dengan kriteria
            </p>
            <p className="text-xs text-slate-500">
              Coba ganti filter ujian, periode, atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/75 text-xs font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3.5 text-center">Peringkat</th>
                  <th className="px-5 py-3.5">Nama & Identitas Peserta</th>
                  <th className="px-5 py-3.5">Mata Ujian</th>
                  <th className="px-5 py-3.5 text-center">Skor Akhir</th>
                  <th className="px-5 py-3.5 text-center">Durasi</th>
                  <th className="px-5 py-3.5 text-center">Percobaan</th>
                  <th className="px-5 py-3.5">Waktu Selesai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {peringkatTersaring.map((item) => {
                  const adalahTop3 = item.peringkat <= 3;
                  return (
                    <tr
                      key={`${item.peserta_id}-${item.peringkat}`}
                      className={`transition-colors hover:bg-slate-50/60 ${
                        item.peringkat === 1
                          ? "bg-orange-50/25"
                          : item.peringkat === 2
                          ? "bg-slate-50/50"
                          : item.peringkat === 3
                          ? "bg-amber-50/20"
                          : ""
                      }`}
                    >
                      {/* Peringkat */}
                      <td className="px-5 py-4 text-center">
                        {item.peringkat === 1 ? (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#ea580c] text-white font-black text-sm shadow-xs">
                            1
                          </span>
                        ) : item.peringkat === 2 ? (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-600 text-white font-black text-sm shadow-xs">
                            2
                          </span>
                        ) : item.peringkat === 3 ? (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#9a3412] text-white font-black text-sm shadow-xs">
                            3
                          </span>
                        ) : (
                          <span className="text-sm font-bold text-slate-600">
                            #{item.peringkat}
                          </span>
                        )}
                      </td>

                      {/* Peserta */}
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">
                          {item.nama_asli || item.nama_tampilan}
                        </div>
                        {item.email && (
                          <div className="text-xs text-slate-500 font-mono">
                            {item.email}
                          </div>
                        )}
                      </td>

                      {/* Ujian */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {item.ujian_judul || "Semua Ujian"}
                        </div>
                      </td>

                      {/* Nilai */}
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`text-base font-black ${
                            adalahTop3 ? "text-[#ea580c]" : "text-slate-900"
                          }`}
                        >
                          {item.nilai}
                        </span>
                      </td>

                      {/* Durasi */}
                      <td className="px-5 py-4 text-center text-xs font-semibold text-slate-600 font-mono">
                        {formatDurasiSingkat(item.durasi_detik)}
                      </td>

                      {/* Jumlah Percobaan */}
                      <td className="px-5 py-4 text-center text-xs font-semibold text-slate-600">
                        {item.jumlah_percobaan}x
                      </td>

                      {/* Waktu Selesai */}
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatTanggalWIB(item.waktu_selesai)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
