"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  BookOpen,
  Settings2,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Award,
  Search,
  X,
  FileText,
  ShieldAlert,
  RefreshCw,
  Repeat,
  Zap,
  Infinity as InfinityIcon,
  Layers,
  HelpCircle,
} from "lucide-react";
import type {
  ModeJadwal,
  StatusUjian,
  TampilkanPembahasan,
  Ujian,
} from "@/types/database";

interface FormUjianState {
  id?: string;
  judul: string;
  deskripsi: string;
  petunjuk: string;
  jumlah_soal_tampil: number;
  timer_aktif: boolean;
  durasi_menit: number;
  nilai_kelulusan: number;
  acak_soal: boolean;
  acak_pilihan: boolean;
  batas_pelanggaran: number;
  maks_percobaan: string;
  mode_jadwal: ModeJadwal;
  jadwal_mulai: string;
  jadwal_selesai: string;
  tampilkan_pembahasan: TampilkanPembahasan;
  status: StatusUjian;
}

const FORM_AWAL: FormUjianState = {
  judul: "",
  deskripsi: "",
  petunjuk: "",
  jumlah_soal_tampil: 20,
  timer_aktif: true,
  durasi_menit: 60,
  nilai_kelulusan: 70,
  acak_soal: true,
  acak_pilihan: true,
  batas_pelanggaran: 3,
  maks_percobaan: "1",
  mode_jadwal: "dadakan",
  jadwal_mulai: "",
  jadwal_selesai: "",
  tampilkan_pembahasan: "setelah_ditutup",
  status: "draf",
};

const LABEL_STATUS: Record<
  StatusUjian,
  { teks: string; kelas: string; titik: string }
> = {
  draf: {
    teks: "Draf",
    kelas: "bg-[#fff7ed] text-[#ea580c] border border-[#fed7aa]",
    titik: "bg-[#ea580c]",
  },
  terbit: {
    teks: "Terbit",
    kelas: "bg-[#f0fdf4] text-[#166534] border border-[#bbf7d0]",
    titik: "bg-[#16a34a]",
  },
  ditutup: {
    teks: "Ditutup",
    kelas: "bg-[#fef2f2] text-[#991b1b] border border-[#fecaca]",
    titik: "bg-[#dc2626]",
  },
  arsip: {
    teks: "Arsip",
    kelas: "bg-[#f8fafc] text-[#475569] border border-[#cbd5e1]",
    titik: "bg-[#64748b]",
  },
};

const LABEL_JADWAL: Record<ModeJadwal, { label: string; icon: typeof Zap }> = {
  dadakan: { label: "Dadakan", icon: Zap },
  terjadwal: { label: "Terjadwal", icon: Calendar },
  berulang: { label: "Berulang", icon: Repeat },
};

function keInputDateTimeLocal(isoString: string | null): string {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatTanggalIndo(isoString: string | null): string {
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

export default function DasborUjian() {
  const [daftarUjian, setDaftarUjian] = useState<Ujian[]>([]);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("semua");

  const [bukaModal, setBukaModal] = useState(false);
  const [modeEdit, setModeEdit] = useState(false);
  const [tipePercobaan, setTipePercobaan] = useState<
    "sekali" | "berkali_kali" | "tak_terbatas"
  >("sekali");
  const [form, setForm] = useState<FormUjianState>(FORM_AWAL);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  const [ujianAkanDihapus, setUjianAkanDihapus] = useState<Ujian | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const muatDaftarUjian = useCallback(async () => {
    setSedangMuat(true);
    setPesanError(null);
    try {
      const res = await fetch("/api/admin/ujian", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal memuat daftar ujian.");
      }
      setDaftarUjian(json.ujian || []);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Gagal memuat daftar ujian."
      );
    } finally {
      setSedangMuat(false);
    }
  }, []);

  useEffect(() => {
    muatDaftarUjian();
  }, [muatDaftarUjian]);

  const bukaModalTambah = () => {
    setModeEdit(false);
    setForm({ ...FORM_AWAL, maks_percobaan: "1" });
    setTipePercobaan("sekali");
    setErrorForm(null);
    setBukaModal(true);
  };

  const bukaModalUbah = (ujian: Ujian) => {
    setModeEdit(true);
    let tipe: "sekali" | "berkali_kali" | "tak_terbatas" = "tak_terbatas";
    if (ujian.maks_percobaan === 1) {
      tipe = "sekali";
    } else if (ujian.maks_percobaan !== null && ujian.maks_percobaan >= 2) {
      tipe = "berkali_kali";
    } else {
      tipe = "tak_terbatas";
    }
    setTipePercobaan(tipe);
    setForm({
      id: ujian.id,
      judul: ujian.judul,
      deskripsi: ujian.deskripsi || "",
      petunjuk: ujian.petunjuk || "",
      jumlah_soal_tampil: ujian.jumlah_soal_tampil,
      timer_aktif: ujian.timer_aktif,
      durasi_menit: ujian.durasi_menit,
      nilai_kelulusan: ujian.nilai_kelulusan,
      acak_soal: ujian.acak_soal,
      acak_pilihan: ujian.acak_pilihan,
      batas_pelanggaran: ujian.batas_pelanggaran,
      maks_percobaan:
        ujian.maks_percobaan !== null ? String(ujian.maks_percobaan) : "",
      mode_jadwal: ujian.mode_jadwal,
      jadwal_mulai: keInputDateTimeLocal(ujian.jadwal_mulai),
      jadwal_selesai: keInputDateTimeLocal(ujian.jadwal_selesai),
      tampilkan_pembahasan: ujian.tampilkan_pembahasan,
      status: ujian.status,
    });
    setErrorForm(null);
    setBukaModal(true);
  };

  const tanganiSimpanUjian = async (e: React.FormEvent) => {
    e.preventDefault();
    setSedangSimpan(true);
    setErrorForm(null);

    try {
      if (!form.judul.trim()) {
        throw new Error("Judul ujian wajib diisi.");
      }

      let payloadMaksPercobaan: number | null = null;
      if (tipePercobaan === "sekali") {
        payloadMaksPercobaan = 1;
      } else if (tipePercobaan === "berkali_kali") {
        const parsed = Number(form.maks_percobaan);
        if (!parsed || parsed < 2) {
          throw new Error(
            "Untuk opsi berkali-kali, masukkan batas pengulangan minimal 2 kali."
          );
        }
        payloadMaksPercobaan = parsed;
      } else {
        payloadMaksPercobaan = null;
      }

      const payload = {
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim() || null,
        petunjuk: form.petunjuk.trim() || null,
        jumlah_soal_tampil: Number(form.jumlah_soal_tampil),
        timer_aktif: Boolean(form.timer_aktif),
        durasi_menit: Number(form.durasi_menit),
        nilai_kelulusan: Number(form.nilai_kelulusan),
        acak_soal: Boolean(form.acak_soal),
        acak_pilihan: Boolean(form.acak_pilihan),
        batas_pelanggaran: Number(form.batas_pelanggaran),
        maks_percobaan: payloadMaksPercobaan,
        mode_jadwal: form.mode_jadwal,
        jadwal_mulai: form.jadwal_mulai ? new Date(form.jadwal_mulai).toISOString() : null,
        jadwal_selesai: form.jadwal_selesai ? new Date(form.jadwal_selesai).toISOString() : null,
        tampilkan_pembahasan: form.tampilkan_pembahasan,
        status: form.status,
      };

      const url = modeEdit ? `/api/admin/ujian/${form.id}` : "/api/admin/ujian";
      const method = modeEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan data ujian.");
      }

      setPesanSukses(
        modeEdit
          ? "Pengaturan ujian berhasil diperbarui."
          : "Ujian baru berhasil dibuat."
      );
      setBukaModal(false);
      muatDaftarUjian();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setErrorForm(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan."
      );
    } finally {
      setSedangSimpan(false);
    }
  };

  const tanganiHapusUjian = async () => {
    if (!ujianAkanDihapus) return;
    setSedangHapus(true);
    setPesanError(null);

    try {
      const res = await fetch(`/api/admin/ujian/${ujianAkanDihapus.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menghapus ujian.");
      }

      setPesanSukses(`Ujian "${ujianAkanDihapus.judul}" berhasil dihapus.`);
      setUjianAkanDihapus(null);
      muatDaftarUjian();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Gagal menghapus ujian."
      );
    } finally {
      setSedangHapus(false);
    }
  };

  const ujianTersaring = daftarUjian.filter((u) => {
    const cocokStatus =
      filterStatus === "semua" ? true : u.status === filterStatus;
    const cocokKataKunci = kataKunci.trim()
      ? u.judul.toLowerCase().includes(kataKunci.toLowerCase()) ||
        (u.deskripsi &&
          u.deskripsi.toLowerCase().includes(kataKunci.toLowerCase()))
      : true;
    return cocokStatus && cocokKataKunci;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notifikasi */}
      {pesanSukses && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 text-[#166534] shadow-xs">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16a34a]" />
          <span className="text-sm font-semibold">{pesanSukses}</span>
        </div>
      )}
      {pesanError && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#fecaca] bg-[#fef2f2] p-4 text-[#991b1b] shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#dc2626]" />
          <span className="text-sm font-semibold">{pesanError}</span>
        </div>
      )}

      {/* Bar Pencarian & Filter Elegan */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            {/* Input Pencarian */}
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="Cari judul atau materi ujian..."
                className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 py-2.5 pl-10 pr-3 text-sm text-slate-900 dark:text-white transition-colors focus:border-[#2563eb] focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
              />
            </div>

            {/* Dropdown Filter Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors focus:border-[#2563eb] focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
            >
              <option value="semua">Semua Status</option>
              <option value="draf">Draf</option>
              <option value="terbit">Terbit</option>
              <option value="ditutup">Ditutup</option>
              <option value="arsip">Arsip</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={muatDaftarUjian}
              disabled={sedangMuat}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 disabled:opacity-50"
              title="Muat Ulang"
            >
              <RefreshCw
                className={`h-4 w-4 text-slate-500 dark:text-slate-400 ${
                  sedangMuat ? "animate-spin" : ""
                }`}
              />
              <span className="hidden sm:inline">Segarkan</span>
            </button>

            <button
              type="button"
              onClick={bukaModalTambah}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#1d4ed8] hover:shadow-md"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Ujian Baru</span>
            </button>
          </div>
        </div>
      </div>

      {/* Daftar Kartu Ujian Modern */}
      {sedangMuat ? (
        <div className="glass-card rounded-2xl p-12 text-center text-sm font-semibold text-slate-500 dark:text-slate-400 shadow-xs">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#2563eb]" />
          <p className="mt-2">Memuat daftar ujian...</p>
        </div>
      ) : ujianTersaring.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
            <FileText className="h-6 w-6" />
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            {daftarUjian.length === 0
              ? "Belum ada ujian yang dibuat"
              : "Tidak ada ujian yang cocok dengan filter"}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {daftarUjian.length === 0
              ? 'Klik tombol "Buat Ujian Baru" untuk mulai merancang ujian, kuis, dan bank soal.'
              : "Coba sesuaikan kata kunci pencarian atau bersihkan filter status."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-5">
          {ujianTersaring.map((ujian) => {
            const infoStatus = LABEL_STATUS[ujian.status] || LABEL_STATUS.draf;
            const JadwalIcon =
              LABEL_JADWAL[ujian.mode_jadwal]?.icon || Calendar;

            return (
              <div
                key={ujian.id}
                className="glass-card hover-lift group rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-500/50"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3 flex-1 min-w-0">
                    {/* Header Judul & Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {ujian.judul}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${infoStatus.kelas}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${infoStatus.titik}`}
                        />
                        {infoStatus.teks}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#1d4ed8] border border-[#dbeafe]">
                        <JadwalIcon className="h-3 w-3" />
                        {LABEL_JADWAL[ujian.mode_jadwal]?.label ||
                          ujian.mode_jadwal}
                      </span>
                    </div>

                    {/* Deskripsi */}
                    {ujian.deskripsi && (
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {ujian.deskripsi}
                      </p>
                    )}

                    {/* Metrik & Parameter Ujian */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-100">
                        <BookOpen className="h-3.5 w-3.5 text-[#2563eb]" />
                        <span>
                          Bank Soal: <strong>{ujian.jumlah_soal ?? 0}</strong>{" "}
                          soal (Tampil:{" "}
                          <strong>{ujian.jumlah_soal_tampil}</strong>)
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-100">
                        <Clock className="h-3.5 w-3.5 text-[#2563eb]" />
                        <span>
                          {ujian.timer_aktif
                            ? `${ujian.durasi_menit} Menit`
                            : "Tanpa Batas Waktu"}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/50 px-2.5 py-1 border border-emerald-100 text-emerald-800">
                        <Award className="h-3.5 w-3.5 text-[#16a34a]" />
                        <span>
                          KKM: <strong>{ujian.nilai_kelulusan}</strong>
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50/50 px-2.5 py-1 border border-orange-100 text-orange-800">
                        <ShieldAlert className="h-3.5 w-3.5 text-[#ea580c]" />
                        <span>
                          Toleransi Pelanggaran:{" "}
                          <strong>{ujian.batas_pelanggaran}x</strong>
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-100">
                        <Repeat className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {ujian.maks_percobaan === 1
                            ? "Percobaan: 1x"
                            : ujian.maks_percobaan !== null &&
                              ujian.maks_percobaan >= 2
                            ? `Percobaan: Maks ${ujian.maks_percobaan}x`
                            : "Percobaan: Tak Terbatas"}
                        </span>
                      </span>
                    </div>

                    {/* Informasi Jadwal jika Terjadwal */}
                    {ujian.mode_jadwal === "terjadwal" && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#2563eb]" />
                          Mulai: {formatTanggalIndo(ujian.jadwal_mulai)}
                        </span>
                        <span>
                          Selesai: {formatTanggalIndo(ujian.jadwal_selesai)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Tombol Aksi Lengkap */}
                  <div className="flex flex-wrap items-center gap-2 lg:flex-shrink-0 pt-2 lg:pt-0">
                    <Link
                      href={`/admin/ujian/${ujian.id}/soal`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#1d4ed8] hover:shadow-md"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>Bank Soal</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => bukaModalUbah(ujian)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-all hover:border-blue-200 hover:bg-blue-50/50 dark:hover:bg-slate-700 hover:text-blue-700 dark:hover:text-blue-300"
                    >
                      <Settings2 className="h-4 w-4 text-[#2563eb] dark:text-blue-400" />
                      <span>Atur</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUjianAkanDihapus(ujian)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/40 px-3.5 py-2 text-sm font-semibold text-red-600 dark:text-red-400 transition-all hover:bg-red-50 dark:hover:bg-red-900/50 hover:border-red-300"
                      title="Hapus Ujian"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only sm:not-sr-only">Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================================================================== *
       *  MODAL BUAT / UBAH PENGATURAN UJIAN (MODERN SAAS 2026)                *
       * ==================================================================== */}
      {bukaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden ring-1 ring-slate-900/10">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-5 bg-slate-50/50 dark:bg-slate-800/50">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {modeEdit ? "Ubah Pengaturan Ujian" : "Buat Ujian Baru"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Konfigurasikan judul, aturan pengerjaan, KKM, jadwal, dan batas
                  percobaan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBukaModal(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={tanganiSimpanUjian}
              className="p-6 space-y-6 max-h-[80vh] overflow-y-auto"
            >
              {errorForm && (
                <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{errorForm}</span>
                </div>
              )}

              {/* Data Umum */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Judul Ujian <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.judul}
                    onChange={(e) =>
                      setForm({ ...form, judul: e.target.value })
                    }
                    placeholder="Contoh: Evaluasi Akhir Semester Pendidikan Agama Islam"
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={2}
                    value={form.deskripsi}
                    onChange={(e) =>
                      setForm({ ...form, deskripsi: e.target.value })
                    }
                    placeholder="Materi pokok, kelas/jurusan, atau tujuan evaluasi..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Petunjuk Pengerjaan
                  </label>
                  <textarea
                    rows={2}
                    value={form.petunjuk}
                    onChange={(e) =>
                      setForm({ ...form, petunjuk: e.target.value })
                    }
                    placeholder="Tata tertib bagi peserta sebelum menekan tombol mulai..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
                  />
                </div>
              </div>

              {/* Parameter Penilaian & Soal */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Soal Tampil (1-200)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={form.jumlah_soal_tampil}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        jumlah_soal_tampil: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    KKM Kelulusan (0-100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={form.nilai_kelulusan}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        nilai_kelulusan: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Batas Anti-Curang
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.batas_pelanggaran}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        batas_pelanggaran: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/10"
                  />
                </div>
              </div>

              {/* SEGMENTED CARD: ATURAN JUMLAH PERCOBAAN UJIAN */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Aturan Jumlah Percobaan Ujian
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTipePercobaan("sekali");
                      setForm({ ...form, maks_percobaan: "1" });
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                      tipePercobaan === "sekali"
                        ? "border-[#2563eb] bg-[#eff6ff] dark:bg-blue-950/60 text-[#1d4ed8] dark:text-blue-300 shadow-xs ring-2 ring-[#2563eb]/20"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span className="text-sm font-bold">Sekali Saja (1x)</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Ujian resmi standar / UTS / UAS
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTipePercobaan("berkali_kali");
                      setForm({
                        ...form,
                        maks_percobaan:
                          form.maks_percobaan &&
                          Number(form.maks_percobaan) >= 2
                            ? form.maks_percobaan
                            : "2",
                      });
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                      tipePercobaan === "berkali_kali"
                        ? "border-[#2563eb] bg-[#eff6ff] dark:bg-blue-950/60 text-[#1d4ed8] dark:text-blue-300 shadow-xs ring-2 ring-[#2563eb]/20"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span className="text-sm font-bold">Berkali-kali</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Bisa diulang hingga batas tertentu
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTipePercobaan("tak_terbatas");
                      setForm({ ...form, maks_percobaan: "" });
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                      tipePercobaan === "tak_terbatas"
                        ? "border-[#2563eb] bg-[#eff6ff] dark:bg-blue-950/60 text-[#1d4ed8] dark:text-blue-300 shadow-xs ring-2 ring-[#2563eb]/20"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span className="text-sm font-bold">Tak Terbatas</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Latihan mandiri bebas
                    </span>
                  </button>
                </div>

                {tipePercobaan === "berkali_kali" && (
                  <div className="mt-2.5 rounded-2xl border border-blue-100 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/40 p-3.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Batas Maksimal Pengulangan (minimal 2 kali)
                    </label>
                    <input
                      type="number"
                      min={2}
                      required
                      value={form.maks_percobaan}
                      onChange={(e) =>
                        setForm({ ...form, maks_percobaan: e.target.value })
                      }
                      placeholder="Contoh: 3"
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Timer Pengerjaan */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      Aktifkan Timer Ujian
                    </span>
                    <p className="text-xs text-slate-500">
                      Hitung mundur waktu otomatis saat peserta mulai mengerjakan
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.timer_aktif}
                    onChange={(e) =>
                      setForm({ ...form, timer_aktif: e.target.checked })
                    }
                    className="h-5 w-5 rounded accent-[#2563eb]"
                  />
                </label>

                {form.timer_aktif && (
                  <div className="pt-2 border-t border-slate-200/60">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Durasi Ujian (Menit, minimal 1)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.durasi_menit}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          durasi_menit: Number(e.target.value),
                        })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Opsi Pengacakan Soal & Jawaban */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center justify-between rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:bg-slate-50/50 transition-colors">
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">
                      Acak Urutan Soal
                    </span>
                    <span className="text-xs text-slate-500">
                      Urutan nomor berbeda bagi tiap peserta
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.acak_soal}
                    onChange={(e) =>
                      setForm({ ...form, acak_soal: e.target.checked })
                    }
                    className="h-5 w-5 rounded accent-[#2563eb]"
                  />
                </label>

                <label className="flex items-center justify-between rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:bg-slate-50/50 transition-colors">
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">
                      Acak Pilihan Jawaban
                    </span>
                    <span className="text-xs text-slate-500">
                      Opsi A, B, C, D diacak posisinya
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.acak_pilihan}
                    onChange={(e) =>
                      setForm({ ...form, acak_pilihan: e.target.checked })
                    }
                    className="h-5 w-5 rounded accent-[#2563eb]"
                  />
                </label>
              </div>

              {/* Mode Jadwal & Pembahasan */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Mode Jadwal
                  </label>
                  <select
                    value={form.mode_jadwal}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        mode_jadwal: e.target.value as ModeJadwal,
                      })
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                  >
                    <option value="dadakan">Dadakan (Kapan Saja)</option>
                    <option value="terjadwal">Terjadwal (Rentang Waktu)</option>
                    <option value="berulang">Berulang</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Tampilkan Pembahasan
                  </label>
                  <select
                    value={form.tampilkan_pembahasan}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        tampilkan_pembahasan: e.target
                          .value as TampilkanPembahasan,
                      })
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                  >
                    <option value="setelah_ditutup">Setelah Ujian Ditutup</option>
                    <option value="langsung">Langsung Setelah Selesai</option>
                    <option value="tidak_pernah">Tidak Pernah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Status Publikasi
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as StatusUjian })
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                  >
                    <option value="draf">Draf (Disimpan Sementara)</option>
                    <option value="terbit">Terbit (Dapat Diakses Peserta)</option>
                    <option value="ditutup">Ditutup</option>
                    <option value="arsip">Arsip</option>
                  </select>
                </div>
              </div>

              {/* Form Input Rentang Jadwal */}
              {form.mode_jadwal === "terjadwal" && (
                <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-blue-100 dark:border-blue-900/60 bg-blue-50/30 dark:bg-blue-950/40 p-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Waktu Mulai Ujian
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.jadwal_mulai}
                      onChange={(e) =>
                        setForm({ ...form, jadwal_mulai: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Waktu Selesai Ujian
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.jadwal_selesai}
                      onChange={(e) =>
                        setForm({ ...form, jadwal_selesai: e.target.value })
                      }
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Footer Modal */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setBukaModal(false)}
                  disabled={sedangSimpan}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sedangSimpan}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#2563eb] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#1d4ed8] hover:shadow-md disabled:opacity-50"
                >
                  {sedangSimpan ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>{modeEdit ? "Simpan Perubahan" : "Buat Ujian"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== *
       *  MODAL KONFIRMASI HAPUS UJIAN                                         *
       * ==================================================================== */}
      {ujianAkanDihapus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/60">
                <Trash2 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Hapus Ujian Permanen?
              </h3>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus ujian{" "}
              <strong className="text-slate-900 dark:text-white">
                &quot;{ujianAkanDihapus.judul}&quot;
              </strong>
              ? Seluruh bank soal dan riwayat percobaan terkait akan dihapus
              secara permanen.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setUjianAkanDihapus(null)}
                disabled={sedangHapus}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={tanganiHapusUjian}
                disabled={sedangHapus}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {sedangHapus ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Ya, Hapus Ujian</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
