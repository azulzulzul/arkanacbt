"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  Download,
  ShieldAlert,
  Ban,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  AlertTriangle,
  FileSpreadsheet,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  User,
  BookOpen,
  Award,
} from "lucide-react";

export interface ItemPercobaanAdmin {
  id: string;
  ujian_id: string;
  peserta_id: string;
  status:
    | "berlangsung"
    | "selesai"
    | "auto_submit_waktu"
    | "auto_submit_pelanggaran"
    | "dianulir";
  waktu_mulai: string;
  batas_waktu: string | null;
  waktu_selesai: string | null;
  durasi_detik: number | null;
  jumlah_benar: number;
  total_soal: number;
  nilai: number;
  lulus: boolean;
  jumlah_pelanggaran: number;
  alasan_anulir: string | null;
  dianulir_oleh: string | null;
  dianulir_pada: string | null;
  created_at: string;
  peserta: {
    id: string;
    nama_lengkap: string;
    email: string;
    nomor_whatsapp: string | null;
  } | null;
  ujian: {
    id: string;
    judul: string;
    nilai_kelulusan: number;
    durasi_menit: number;
  } | null;
  admin_anulir?: {
    id: string;
    nama_lengkap: string;
    email: string;
  } | null;
  sertifikat?: Array<{
    id: string;
    kode_verifikasi: string;
    status: "valid" | "dibatalkan";
  }> | {
    id: string;
    kode_verifikasi: string;
    status: "valid" | "dibatalkan";
  } | null;
}

export interface ItemUjianFilter {
  id: string;
  judul: string;
  nilai_kelulusan: number;
  durasi_menit: number;
}

export interface LogPelanggaranItem {
  id: string;
  jenis: string;
  keterangan: string | null;
  terjadi_pada: string;
}

function formatDurasi(detik: number | null): string {
  if (!detik || detik <= 0) return "00:00";
  const mnt = Math.floor(detik / 60);
  const dtk = detik % 60;
  return `${String(mnt).padStart(2, "0")}:${String(dtk).padStart(2, "0")}`;
}

function formatTanggalWIB(isoString: string | null): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function terjemahkanJenisPelanggaran(jenis: string): string {
  const map: Record<string, string> = {
    tab_switch: "Pindah Tab / Aplikasi Lain",
    window_blur: "Layar Kehilangan Fokus",
    fullscreen_exit: "Keluar dari Mode Layar Penuh",
    inspect_or_devtools: "Membuka Alat Pengembang (DevTools)",
    right_click: "Klik Kanan / Konteks Terlarang",
    copy_paste: "Penyalinan Teks Soal",
    auto_submit: "Diskualifikasi Otomatis Terlampaui",
  };
  return map[jenis] || jenis.replace(/_/g, " ");
}

export default function DasborHasilAdmin() {
  // State Filter & Pencarian
  const [daftarUjian, setDaftarUjian] = useState<ItemUjianFilter[]>([]);
  const [filterUjian, setFilterUjian] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [kataKunci, setKataKunci] = useState("");
  const [halaman, setHalaman] = useState(1);
  const limit = 25;

  // State Data
  const [daftarPercobaan, setDaftarPercobaan] = useState<ItemPercobaanAdmin[]>([]);
  const [totalHalaman, setTotalHalaman] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [sedangEkspor, setSedangEkspor] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  // Statistik Ringkasan
  const [statistik, setStatistik] = useState({
    total_percobaan: 0,
    total_lulus: 0,
    rata_rata_nilai: 0,
    total_pelanggaran: 0,
    total_dianulir: 0,
  });

  // Modal Anulir Nilai
  const [modalAnulirBuka, setModalAnulirBuka] = useState(false);
  const [percobaanTargetAnulir, setPercobaanTargetAnulir] =
    useState<ItemPercobaanAdmin | null>(null);
  const [alasanAnulirInput, setAlasanAnulirInput] = useState("");
  const [sedangMemprosesAnulir, setSedangMemprosesAnulir] = useState(false);

  // Modal Log Pelanggaran
  const [modalLogBuka, setModalLogBuka] = useState(false);
  const [logPercobaanTerpilih, setLogPercobaanTerpilih] = useState<{
    peserta_nama: string;
    ujian_judul: string;
    total: number;
    daftar: LogPelanggaranItem[];
  } | null>(null);
  const [sedangMuatLog, setSedangMuatLog] = useState(false);

  // Fetch data
  const muatData = useCallback(async () => {
    setSedangMuat(true);
    setPesanError(null);
    try {
      const params = new URLSearchParams({
        halaman: halaman.toString(),
        limit: limit.toString(),
        ...(filterUjian !== "semua" ? { ujian_id: filterUjian } : {}),
        ...(filterStatus !== "semua" ? { status: filterStatus } : {}),
        ...(tanggalMulai ? { tanggal_mulai: tanggalMulai } : {}),
        ...(tanggalSelesai ? { tanggal_selesai: tanggalSelesai } : {}),
        ...(kataKunci.trim() ? { cari: kataKunci.trim() } : {}),
      });

      const res = await fetch(`/api/admin/hasil?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Gagal memuat data hasil ujian.");
      }

      setDaftarPercobaan(json.percobaan || []);
      setTotalHalaman(json.pagination?.total_halaman || 1);
      setTotalRecords(json.pagination?.total || 0);
      if (json.statistik) setStatistik(json.statistik);
      if (json.daftar_ujian) setDaftarUjian(json.daftar_ujian);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data."
      );
    } finally {
      setSedangMuat(false);
    }
  }, [halaman, filterUjian, filterStatus, tanggalMulai, tanggalSelesai, kataKunci]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  // Handle Reset Filter
  const handleResetFilter = () => {
    setFilterUjian("semua");
    setFilterStatus("semua");
    setTanggalMulai("");
    setTanggalSelesai("");
    setKataKunci("");
    setHalaman(1);
  };

  // Handle Ekspor CSV
  const handleEksporCsv = async () => {
    setSedangEkspor(true);
    setPesanError(null);
    try {
      const params = new URLSearchParams({
        ...(filterUjian !== "semua" ? { ujian_id: filterUjian } : {}),
        ...(filterStatus !== "semua" ? { status: filterStatus } : {}),
        ...(tanggalMulai ? { tanggal_mulai: tanggalMulai } : {}),
        ...(tanggalSelesai ? { tanggal_selesai: tanggalSelesai } : {}),
        ...(kataKunci.trim() ? { cari: kataKunci.trim() } : {}),
      });

      const res = await fetch(`/api/admin/hasil/ekspor?${params.toString()}`);
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error || "Gagal mengekspor data ke CSV.");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const tgl = new Date().toISOString().slice(0, 10);
      a.download = `hasil-ujian-arkana-lms-${tgl}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setPesanSukses("Berkas CSV berhasil diunduh.");
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Gagal mengekspor berkas CSV."
      );
    } finally {
      setSedangEkspor(false);
    }
  };

  // Buka Modal Anulir
  const handleBukaModalAnulir = (item: ItemPercobaanAdmin) => {
    setPercobaanTargetAnulir(item);
    setAlasanAnulirInput("");
    setModalAnulirBuka(true);
  };

  // Eksekusi Anulir
  const handleEksekusiAnulir = async () => {
    if (!percobaanTargetAnulir) return;
    if (!alasanAnulirInput.trim() || alasanAnulirInput.trim().length < 3) {
      alert("Harap masukkan alasan anulir dengan jelas (minimal 3 karakter).");
      return;
    }

    setSedangMemprosesAnulir(true);
    setPesanError(null);
    try {
      const res = await fetch("/api/admin/hasil/anulir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          percobaan_id: percobaanTargetAnulir.id,
          alasan_anulir: alasanAnulirInput.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menganulir nilai ujian.");
      }

      setPesanSukses(
        `Nilai peserta ${
          percobaanTargetAnulir.peserta?.nama_lengkap || "Peserta"
        } berhasil dianulir.`
      );
      setModalAnulirBuka(false);
      setPercobaanTargetAnulir(null);
      setTimeout(() => setPesanSukses(null), 5000);
      muatData();
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat anulir nilai."
      );
    } finally {
      setSedangMemprosesAnulir(false);
    }
  };

  // Buka Modal Log Pelanggaran
  const handleBukaModalLog = async (item: ItemPercobaanAdmin) => {
    setSedangMuatLog(true);
    setModalLogBuka(true);
    setLogPercobaanTerpilih(null);
    try {
      const res = await fetch(
        `/api/admin/hasil/pelanggaran?percobaan_id=${item.id}`
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal memuat log pelanggaran.");
      }

      setLogPercobaanTerpilih({
        peserta_nama: json.peserta_nama,
        ujian_judul: json.ujian_judul,
        total: json.total_pelanggaran,
        daftar: json.log || [],
      });
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : "Gagal mengambil detail log pelanggaran."
      );
      setModalLogBuka(false);
    } finally {
      setSedangMuatLog(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notifikasi Pesan Sukses / Error */}
      {pesanSukses && (
        <div className="flex items-center gap-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 text-[#166534]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16a34a]" />
          <p className="text-sm font-semibold">{pesanSukses}</p>
        </div>
      )}

      {pesanError && (
        <div className="flex items-center gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-[#991b1b]">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#ea580c]" />
          <p className="text-sm font-semibold">{pesanError}</p>
        </div>
      )}

      {/* Header & Statistik Utama */}
      <div className="kartu-putih p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#0f172a] sm:text-2xl">
              Dasbor Hasil & Percobaan Ujian
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Pantau nilai peserta, log pelanggaran anti-curang, status kelulusan,
              anulir nilai, dan unduh rekap berkas CSV.
            </p>
          </div>
          <button
            onClick={handleEksporCsv}
            disabled={sedangEkspor || totalRecords === 0}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-[#94a3b8]"
          >
            {sedangEkspor ? (
              <>
                <RotateCcw className="h-4 w-4 animate-spin" />
                Mengekspor CSV...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Ekspor CSV ({totalRecords})
              </>
            )}
          </button>
        </div>

        {/* Kartu Ringkasan Metrik */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <span className="text-xs font-semibold text-[#64748b]">Total Percobaan</span>
            <p className="mt-1 text-2xl font-black text-[#0f172a]">
              {statistik.total_percobaan}
            </p>
          </div>
          <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4">
            <span className="text-xs font-semibold text-[#166534]">Peserta Lulus</span>
            <p className="mt-1 text-2xl font-black text-[#16a34a]">
              {statistik.total_lulus}
            </p>
          </div>
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <span className="text-xs font-semibold text-[#64748b]">Rata-rata Nilai</span>
            <p className="mt-1 text-2xl font-black text-[#2563eb]">
              {statistik.rata_rata_nilai}
            </p>
          </div>
          <div className="rounded-xl border border-[#fed7aa] bg-[#fff7ed] p-4">
            <span className="text-xs font-semibold text-[#9a3412]">Total Pelanggaran</span>
            <p className="mt-1 text-2xl font-black text-[#ea580c]">
              {statistik.total_pelanggaran}
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 sm:col-span-1">
            <span className="text-xs font-semibold text-[#991b1b]">Dianulir / Batal</span>
            <p className="mt-1 text-2xl font-black text-[#b91c1c]">
              {statistik.total_dianulir}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Bar Pencarian */}
      <div className="kartu-putih p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0f172a]">
          <Filter className="h-4 w-4 text-[#2563eb]" />
          <span>Filter & Pencarian Hasil</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pencarian Nama / Email */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">
              Cari Nama / Email / Judul
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#94a3b8]" />
              <input
                type="text"
                placeholder="Ketik kata kunci..."
                value={kataKunci}
                onChange={(e) => {
                  setKataKunci(e.target.value);
                  setHalaman(1);
                }}
                className="w-full rounded-xl border border-[#cbd5e1] py-2 pl-9 pr-3 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Ujian */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">
              Pilih Ujian
            </label>
            <select
              value={filterUjian}
              onChange={(e) => {
                setFilterUjian(e.target.value);
                setHalaman(1);
              }}
              className="w-full rounded-xl border border-[#cbd5e1] px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
            >
              <option value="semua">Semua Ujian</option>
              {daftarUjian.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.judul}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Status Percobaan */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">
              Status Percobaan
            </label>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setHalaman(1);
              }}
              className="w-full rounded-xl border border-[#cbd5e1] px-3 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
            >
              <option value="semua">Semua Status</option>
              <option value="selesai">Selesai Normal</option>
              <option value="auto_submit_pelanggaran">
                Dibatalkan (Kecurangan)
              </option>
              <option value="dianulir">Dianulir Admin</option>
              <option value="auto_submit_waktu">Waktu Habis</option>
              <option value="berlangsung">Sedang Berlangsung</option>
            </select>
          </div>

          {/* Filter Tanggal */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">
                Dari Tanggal
              </label>
              <input
                type="date"
                value={tanggalMulai}
                onChange={(e) => {
                  setTanggalMulai(e.target.value);
                  setHalaman(1);
                }}
                className="w-full rounded-xl border border-[#cbd5e1] px-2 py-2 text-xs text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">
                Sampai
              </label>
              <input
                type="date"
                value={tanggalSelesai}
                onChange={(e) => {
                  setTanggalSelesai(e.target.value);
                  setHalaman(1);
                }}
                className="w-full rounded-xl border border-[#cbd5e1] px-2 py-2 text-xs text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Tombol Reset */}
        {(filterUjian !== "semua" ||
          filterStatus !== "semua" ||
          tanggalMulai ||
          tanggalSelesai ||
          kataKunci) && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleResetFilter}
              className="flex items-center gap-1.5 text-xs font-bold text-[#ea580c] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>

      {/* Tabel Hasil & Percobaan Ujian */}
      <div className="kartu-putih overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-bold uppercase tracking-wider text-[#475569]">
              <tr>
                <th className="px-4 py-3.5">Peserta</th>
                <th className="px-4 py-3.5">Ujian</th>
                <th className="px-4 py-3.5 text-center">Nilai & Status</th>
                <th className="px-4 py-3.5 text-center">Durasi</th>
                <th className="px-4 py-3.5 text-center">Pelanggaran</th>
                <th className="px-4 py-3.5">Waktu Selesai</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9] text-[#1e293b]">
              {sedangMuat ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748b]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RotateCcw className="h-6 w-6 animate-spin text-[#2563eb]" />
                      <span className="text-sm font-semibold">Memuat data hasil ujian...</span>
                    </div>
                  </td>
                </tr>
              ) : daftarPercobaan.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#64748b]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileSpreadsheet className="h-8 w-8 text-[#94a3b8]" />
                      <p className="font-semibold text-[#334155]">
                        Belum ada data percobaan ujian yang cocok.
                      </p>
                      <p className="text-xs text-[#64748b]">
                        Coba sesuaikan kata kunci pencarian atau bersihkan filter di atas.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                daftarPercobaan.map((item) => {
                  const peserta = item.peserta;
                  const ujian = item.ujian;
                  const adalahDianulir = item.status === "dianulir";
                  const adalahBatalCurang = item.status === "auto_submit_pelanggaran";
                  const adaSertifikat = Boolean(item.sertifikat);

                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors hover:bg-[#f8fafc] ${
                        adalahDianulir ? "bg-[#fef2f2]/40" : ""
                      }`}
                    >
                      {/* Peserta */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-[#0f172a]">
                          {peserta?.nama_lengkap || "Peserta Anonim"}
                        </div>
                        <div className="text-xs text-[#64748b]">{peserta?.email || "—"}</div>
                        {peserta?.nomor_whatsapp && (
                          <div className="text-xs text-[#94a3b8]">
                            WA: {peserta.nomor_whatsapp}
                          </div>
                        )}
                      </td>

                      {/* Ujian */}
                      <td className="px-4 py-3.5">
                        <div className="max-w-[200px] truncate font-semibold text-[#0f172a]" title={ujian?.judul}>
                          {ujian?.judul || "Ujian"}
                        </div>
                        <div className="text-xs text-[#64748b]">
                          KKM: {ujian?.nilai_kelulusan ?? 70}
                        </div>
                      </td>

                      {/* Nilai & Status Kelulusan */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="text-base font-black text-[#0f172a]">
                          {item.nilai}
                        </div>
                        <div className="text-[11px] text-[#64748b]">
                          {item.jumlah_benar}/{item.total_soal} benar
                        </div>
                        <div className="mt-1">
                          {adalahDianulir ? (
                            <span className="inline-block rounded-md bg-[#fee2e2] px-2 py-0.5 text-[11px] font-bold text-[#b91c1c]">
                              DIANULIR
                            </span>
                          ) : item.lulus ? (
                            <span className="inline-block rounded-md bg-[#dcfce7] px-2 py-0.5 text-[11px] font-bold text-[#15803d]">
                              LULUS
                            </span>
                          ) : (
                            <span className="inline-block rounded-md bg-[#fee2e2] px-2 py-0.5 text-[11px] font-bold text-[#b91c1c]">
                              TIDAK LULUS
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Durasi */}
                      <td className="px-4 py-3.5 text-center text-xs font-semibold text-[#475569]">
                        {formatDurasi(item.durasi_detik)}
                      </td>

                      {/* Pelanggaran */}
                      <td className="px-4 py-3.5 text-center">
                        {item.jumlah_pelanggaran > 0 ? (
                          <button
                            onClick={() => handleBukaModalLog(item)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#ffedd5] px-2.5 py-1 text-xs font-bold text-[#c2410c] hover:bg-[#fed7aa] transition-colors"
                            title="Klik untuk melihat detail log pelanggaran"
                          >
                            <ShieldAlert className="h-3.5 w-3.5 text-[#ea580c]" />
                            {item.jumlah_pelanggaran} Log
                          </button>
                        ) : (
                          <span className="text-xs text-[#94a3b8]">0</span>
                        )}
                      </td>

                      {/* Waktu Selesai */}
                      <td className="px-4 py-3.5 text-xs text-[#475569]">
                        {formatTanggalWIB(item.waktu_selesai || item.created_at)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        {adalahDianulir ? (
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fecaca] px-2.5 py-0.5 text-xs font-bold text-[#991b1b]">
                              <Ban className="h-3 w-3" /> Dianulir
                            </span>
                            {item.alasan_anulir && (
                              <p className="mt-1 text-[11px] italic text-[#dc2626] max-w-[150px] truncate" title={item.alasan_anulir}>
                                &quot;{item.alasan_anulir}&quot;
                              </p>
                            )}
                          </div>
                        ) : adalahBatalCurang ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-xs font-bold text-[#991b1b]">
                            <AlertTriangle className="h-3 w-3" /> Auto-Submit Curang
                          </span>
                        ) : item.status === "auto_submit_waktu" ? (
                          <span className="inline-block rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#475569]">
                            Waktu Habis
                          </span>
                        ) : item.status === "berlangsung" ? (
                          <span className="inline-block rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#1d4ed8]">
                            Berlangsung
                          </span>
                        ) : (
                          <span className="inline-block rounded-full bg-[#f0fdf4] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                            Selesai
                          </span>
                        )}
                      </td>

                      {/* Aksi */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Tombol Lihat Log Pelanggaran */}
                          {item.jumlah_pelanggaran > 0 && (
                            <button
                              onClick={() => handleBukaModalLog(item)}
                              className="rounded-lg p-1.5 text-[#475569] hover:bg-[#e2e8f0] hover:text-[#0f172a] transition-colors"
                              title="Inspeksi Log Pelanggaran"
                            >
                              <ShieldAlert className="h-4 w-4 text-[#ea580c]" />
                            </button>
                          )}

                          {/* Tombol Anulir Nilai */}
                          {adalahDianulir ? (
                            <span
                              className="text-xs font-semibold text-[#94a3b8] cursor-default"
                              title={`Dianulir: ${item.alasan_anulir || "-"}`}
                            >
                              Telah Dianulir
                            </span>
                          ) : (
                            <button
                              onClick={() => handleBukaModalAnulir(item)}
                              className="flex items-center gap-1 rounded-lg border border-[#fca5a5] bg-white px-2.5 py-1 text-xs font-bold text-[#dc2626] transition-colors hover:bg-[#fef2f2]"
                              title="Anulir nilai percobaan ujian ini"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Anulir
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalHalaman > 1 && (
          <div className="flex items-center justify-between border-t border-[#e2e8f0] px-4 py-3 sm:px-6">
            <span className="text-xs text-[#64748b]">
              Menampilkan halaman <b>{halaman}</b> dari <b>{totalHalaman}</b> ({totalRecords} data)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                disabled={halaman <= 1 || sedangMuat}
                className="flex items-center gap-1 rounded-lg border border-[#cbd5e1] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc] disabled:opacity-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </button>
              <button
                onClick={() => setHalaman((p) => Math.min(totalHalaman, p + 1))}
                disabled={halaman >= totalHalaman || sedangMuat}
                className="flex items-center gap-1 rounded-lg border border-[#cbd5e1] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc] disabled:opacity-50"
              >
                Selanjutnya
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL KONFIRMASI ANULIR NILAI */}
      {modalAnulirBuka && percobaanTargetAnulir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e2e8f0]">
              <div className="flex items-center gap-2 text-[#b91c1c]">
                <Ban className="h-5 w-5" />
                <h3 className="text-lg font-bold">Konfirmasi Anulir Nilai Ujian</h3>
              </div>
              <button
                onClick={() => setModalAnulirBuka(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-[#334155]">
              <div className="rounded-xl border border-[#fed7aa] bg-[#fff7ed] p-3 text-xs text-[#9a3412]">
                <p className="font-bold">Perhatian Penting:</p>
                <p className="mt-0.5">
                  Tindakan anulir akan mengubah status kelulusan peserta menjadi batal,
                  dan membatalkan sertifikat kelulusan yang telah terbit (jika ada).
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Nama Peserta:</span>
                  <span className="font-bold text-[#0f172a]">
                    {percobaanTargetAnulir.peserta?.nama_lengkap || "Peserta"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Ujian:</span>
                  <span className="font-semibold text-[#0f172a]">
                    {percobaanTargetAnulir.ujian?.judul || "Ujian"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Nilai Terakhir:</span>
                  <span className="font-black text-[#0f172a]">
                    {percobaanTargetAnulir.nilai} ({percobaanTargetAnulir.lulus ? "LULUS" : "TIDAK LULUS"})
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0f172a] mb-1">
                  Alasan Pembatalan / Anulir <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={alasanAnulirInput}
                  onChange={(e) => setAlasanAnulirInput(e.target.value)}
                  placeholder="Contoh: Kecurangan terkonfirmasi oleh pengawas ujian / Pindah tab berulang..."
                  className="w-full rounded-xl border border-[#cbd5e1] p-3 text-sm text-[#0f172a] focus:border-[#ea580c] focus:outline-none"
                  autoFocus
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-[#e2e8f0]">
              <button
                type="button"
                onClick={() => setModalAnulirBuka(false)}
                disabled={sedangMemprosesAnulir}
                className="rounded-xl border border-[#cbd5e1] px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#f8fafc]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleEksekusiAnulir}
                disabled={sedangMemprosesAnulir || !alasanAnulirInput.trim()}
                className="flex items-center gap-2 rounded-xl bg-[#dc2626] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#b91c1c] disabled:opacity-50"
              >
                {sedangMemprosesAnulir ? (
                  <>
                    <RotateCcw className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Ban className="h-4 w-4" />
                    Ya, Anulir Nilai
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INSPEKSI LOG PELANGGARAN */}
      {modalLogBuka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#e2e8f0]">
              <div className="flex items-center gap-2 text-[#ea580c]">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="text-lg font-bold text-[#0f172a]">
                  Inspeksi Log Pelanggaran Anti-Curang
                </h3>
              </div>
              <button
                onClick={() => setModalLogBuka(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 overflow-y-auto flex-1 space-y-4 pr-1">
              {sedangMuatLog ? (
                <div className="py-12 text-center text-[#64748b]">
                  <RotateCcw className="mx-auto h-6 w-6 animate-spin text-[#2563eb]" />
                  <p className="mt-2 text-sm">Mengambil detail log pelanggaran...</p>
                </div>
              ) : logPercobaanTerpilih ? (
                <>
                  <div className="rounded-xl border border-[#fed7aa] bg-[#fff7ed] p-3 text-xs text-[#9a3412]">
                    <p className="font-bold text-sm text-[#c2410c]">
                      {logPercobaanTerpilih.peserta_nama}
                    </p>
                    <p className="text-xs text-[#7c2d12] mt-0.5">
                      Ujian: {logPercobaanTerpilih.ujian_judul} — Total {logPercobaanTerpilih.total} Pelanggaran
                    </p>
                  </div>

                  {logPercobaanTerpilih.daftar.length === 0 ? (
                    <div className="py-8 text-center text-sm text-[#64748b]">
                      Tidak ada detail rincian pelanggaran tersimpan.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {logPercobaanTerpilih.daftar.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="flex items-start gap-3 rounded-xl border border-[#fed7aa] bg-white p-3 shadow-xs"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffedd5] text-xs font-bold text-[#ea580c]">
                            {index + 1}
                          </span>
                          <div className="flex-1 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="font-bold text-[#0f172a]">
                                {terjemahkanJenisPelanggaran(item.jenis)}
                              </span>
                              <span className="text-[11px] text-[#64748b]">
                                {formatTanggalWIB(item.terjadi_pada)}
                              </span>
                            </div>
                            {item.keterangan && (
                              <p className="mt-1 text-[#475569] leading-relaxed">
                                {item.keterangan}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : null}
            </div>

            <div className="mt-4 flex justify-end pt-3 border-t border-[#e2e8f0]">
              <button
                type="button"
                onClick={() => setModalLogBuka(false)}
                className="rounded-xl bg-[#2563eb] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
