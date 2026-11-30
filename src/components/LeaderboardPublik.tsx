"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  Medal,
  Clock,
  Calendar,
  Filter,
  RefreshCw,
  Search,
  CheckCircle2,
  TrendingUp,
  Award,
} from "lucide-react";
import { dapatkanInfoGrade } from "@/lib/grade";

export interface ItemPeringkat {
  peringkat: number;
  peserta_id: string;
  nama_tampilan: string;
  nilai: number;
  grade?: string | null;
  durasi_detik: number;
  waktu_selesai: string;
  lulus: boolean;
  jumlah_percobaan: number;
  ujian_judul?: string;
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
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LeaderboardPublik({
  daftarUjianAwal,
}: {
  daftarUjianAwal: Array<{ id: string; judul: string }>;
}) {
  const [periode, setPeriode] = useState<"mingguan" | "bulanan">("mingguan");
  const [ujianId, setUjianId] = useState<string>("semua");
  const [modeNilai, setModeNilai] = useState<"terbaru" | "rata_rata">("terbaru");
  const [kataKunci, setKataKunci] = useState("");

  const [papanPeringkat, setPapanPeringkat] = useState<ItemPeringkat[]>([]);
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
        throw new Error(json.error || "Gagal memuat papan peringkat.");
      }

      setPapanPeringkat(json.papan_peringkat || []);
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

  // Filter pencarian nama
  const peringkatTersaring = papanPeringkat.filter((item) =>
    kataKunci.trim()
      ? item.nama_tampilan.toLowerCase().includes(kataKunci.trim().toLowerCase())
      : true
  );

  const top3 = peringkatTersaring.slice(0, 3);
  const sisaPeringkat = peringkatTersaring.slice(3);

  return (
    <div className="space-y-6">
      {/* ==================================================================== *
       *  FILTER & PENGATURAN TAMPILAN (Mobile-First >= 48px)                 *
       * ==================================================================== */}
      <div className="kartu-putih p-4 sm:p-6 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Tab Periode Mingguan vs Bulanan */}
          <div className="flex rounded-xl bg-[#f1f5f9] p-1.5 min-h-[48px] border border-[#e2e8f0]">
            <button
              type="button"
              onClick={() => setPeriode("mingguan")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all min-h-[40px] flex items-center justify-center gap-1.5 ${
                periode === "mingguan"
                  ? "bg-[#2563eb] text-white shadow-sm"
                  : "text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Minggu Ini</span>
            </button>
            <button
              type="button"
              onClick={() => setPeriode("bulanan")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all min-h-[40px] flex items-center justify-center gap-1.5 ${
                periode === "bulanan"
                  ? "bg-[#2563eb] text-white shadow-sm"
                  : "text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Bulan Ini</span>
            </button>
          </div>

          {/* Filter Dropdown Ujian & Mode Nilai */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Filter Ujian */}
            <div className="flex-1 sm:w-64">
              <select
                value={ujianId}
                onChange={(e) => setUjianId(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
              >
                <option value="semua">Semua Ujian</option>
                {daftarUjian.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.judul}
                  </option>
                ))}
              </select>
            </div>

            {/* Mode Nilai */}
            <div className="flex-1 sm:w-56">
              <select
                value={modeNilai}
                onChange={(e) =>
                  setModeNilai(e.target.value as "terbaru" | "rata_rata")
                }
                className="w-full min-h-[48px] rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
              >
                <option value="terbaru">Nilai Terakhir</option>
                <option value="rata_rata">Nilai Rata-rata</option>
              </select>
            </div>

            {/* Tombol Muat Ulang */}
            <button
              type="button"
              onClick={muatData}
              disabled={sedangMuat}
              className="tombol-sekunder !min-h-[48px] !px-3.5"
              title="Segarkan Papan Peringkat"
            >
              <RefreshCw className={`h-4 w-4 ${sedangMuat ? "animate-spin" : ""}`} />
              <span className="sm:hidden">Segarkan</span>
            </button>
          </div>
        </div>

        {/* Bar Pencarian Nama Peserta */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari nama peserta..."
            className="w-full min-h-[48px] rounded-xl border border-[#cbd5e1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
          />
        </div>
      </div>

      {/* ==================================================================== *
       *  PODIUM 3 BESAR (Visual Emas, Perak, Perunggu Non-Kuning)            *
       * ==================================================================== */}
      {!sedangMuat && top3.length > 0 && !kataKunci && (
        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          {/* Juara 2 (Perak / Slate Metallic) */}
          {top3[1] && (
            <div className="order-2 sm:order-1 kartu-putih p-5 text-center border-2 border-[#94a3b8] bg-gradient-to-b from-[#f8fafc] to-white relative flex flex-col justify-between">
              <div className="space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#64748b] text-white shadow-md">
                  <Medal className="h-6 w-6" />
                </div>
                <span className="inline-block rounded-full bg-[#e2e8f0] px-3 py-0.5 text-xs font-bold text-[#334155]">
                  Peringkat 2 • Perak
                </span>
                <h3 className="text-base font-bold text-[#0f172a] truncate">
                  {top3[1].nama_tampilan}
                </h3>
                <p className="text-xs text-[#64748b] truncate">
                  {top3[1].ujian_judul}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e2e8f0]">
                <div className="text-2xl font-extrabold text-[#0f172a]">
                  {top3[1].nilai}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#64748b] mt-1 font-medium">
                  <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{formatDurasiSingkat(top3[1].durasi_detik)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Juara 1 (Emas / Amber Elegan #ea580c) */}
          {top3[0] && (
            <div className="order-1 sm:order-2 kartu-putih p-6 text-center border-2 border-[#ea580c] bg-gradient-to-b from-[#fff7ed] to-white relative sm:-mt-2 flex flex-col justify-between shadow-md">
              <div className="space-y-2">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ea580c] text-white shadow-lg">
                  <Trophy className="h-7 w-7" />
                </div>
                <span className="inline-block rounded-full bg-[#ffedd5] px-3 py-0.5 text-xs font-extrabold text-[#c2410c] border border-[#fed7aa]">
                  Peringkat 1 • Emas
                </span>
                <h3 className="text-lg font-extrabold text-[#0f172a] truncate">
                  {top3[0].nama_tampilan}
                </h3>
                <p className="text-xs text-[#ea580c] font-semibold truncate">
                  {top3[0].ujian_judul}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#fed7aa]">
                <div className="text-3xl font-black text-[#ea580c]">
                  {top3[0].nilai}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#64748b] mt-1 font-semibold">
                  <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{formatDurasiSingkat(top3[0].durasi_detik)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Juara 3 (Perunggu / Bronze Tembaga #9a3412) */}
          {top3[2] && (
            <div className="order-3 kartu-putih p-5 text-center border-2 border-[#b45309] bg-gradient-to-b from-[#fbf4eb] to-white relative flex flex-col justify-between">
              <div className="space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#9a3412] text-white shadow-md">
                  <Medal className="h-6 w-6" />
                </div>
                <span className="inline-block rounded-full bg-[#fed7aa] px-3 py-0.5 text-xs font-bold text-[#7c2d12]">
                  Peringkat 3 • Perunggu
                </span>
                <h3 className="text-base font-bold text-[#0f172a] truncate">
                  {top3[2].nama_tampilan}
                </h3>
                <p className="text-xs text-[#64748b] truncate">
                  {top3[2].ujian_judul}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e2e8f0]">
                <div className="text-2xl font-extrabold text-[#0f172a]">
                  {top3[2].nilai}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#64748b] mt-1 font-medium">
                  <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{formatDurasiSingkat(top3[2].durasi_detik)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== *
       *  TABEL LENGKAP PAPAN PERINGKAT                                       *
       * ==================================================================== */}
      <div className="kartu-putih overflow-hidden">
        <div className="border-b border-[#e2e8f0] px-5 py-4 bg-[#f8fafc] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#2563eb]" />
            <h2 className="text-sm font-bold text-[#0f172a]">
              Peringkat Peserta ({peringkatTersaring.length} Peserta)
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#64748b]">
            Tie-Break: Nilai &gt; Durasi &gt; Waktu Selesai
          </span>
        </div>

        {sedangMuat ? (
          <div className="p-12 text-center text-sm font-medium text-[#64748b]">
            Memuat data papan peringkat...
          </div>
        ) : errorPesan ? (
          <div className="p-8 text-center text-sm font-semibold text-[#dc2626]">
            {errorPesan}
          </div>
        ) : peringkatTersaring.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Trophy className="mx-auto h-10 w-10 text-[#cbd5e1]" />
            <p className="text-base font-bold text-[#0f172a]">
              Belum ada data pengerjaan pada periode ini
            </p>
            <p className="text-xs text-[#64748b]">
              Peringkat akan otomatis terisi setelah peserta menyelesaikan ujian.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f1f5f9] text-xs font-bold text-[#475569] uppercase tracking-wider border-b border-[#e2e8f0]">
                <tr>
                  <th className="py-3.5 px-4 text-center w-16">Peringkat</th>
                  <th className="py-3.5 px-4">Nama Peserta</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Ujian</th>
                  <th className="py-3.5 px-4 text-center w-28">Durasi</th>
                  <th className="py-3.5 px-4 text-right w-24">Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {peringkatTersaring.map((item) => {
                  let badgePeringkat = (
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f5f9] text-xs font-bold text-[#475569]">
                      {item.peringkat}
                    </span>
                  );

                  if (item.peringkat === 1) {
                    badgePeringkat = (
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#ea580c] text-xs font-black text-white shadow">
                        1
                      </span>
                    );
                  } else if (item.peringkat === 2) {
                    badgePeringkat = (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#64748b] text-xs font-bold text-white shadow">
                        2
                      </span>
                    );
                  } else if (item.peringkat === 3) {
                    badgePeringkat = (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#9a3412] text-xs font-bold text-white shadow">
                        3
                      </span>
                    );
                  }

                  return (
                    <tr
                      key={`${item.peserta_id}-${item.peringkat}`}
                      className="hover:bg-[#f8fafc] transition-colors min-h-[48px]"
                    >
                      <td className="py-3.5 px-4 text-center">
                        {badgePeringkat}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-[#0f172a]">
                        <div className="flex flex-col">
                          <span>{item.nama_tampilan}</span>
                          <span className="md:hidden text-xs text-[#64748b] font-normal">
                            {item.ujian_judul}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[#475569] hidden md:table-cell text-xs">
                        {item.ujian_judul}
                      </td>

                      <td className="py-3.5 px-4 text-center text-xs text-[#64748b] font-medium">
                        {formatDurasiSingkat(item.durasi_detik)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex flex-col items-end">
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
                          {item.lulus && item.grade && (
                            <span className="text-[10px] font-bold text-[#1d4ed8] bg-[#eff6ff] px-1.5 py-0.5 rounded mt-0.5">
                              {dapatkanInfoGrade(item.grade).label}
                            </span>
                          )}
                        </div>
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
