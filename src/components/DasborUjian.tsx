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
  maks_percobaan: "",
  mode_jadwal: "dadakan",
  jadwal_mulai: "",
  jadwal_selesai: "",
  tampilkan_pembahasan: "setelah_ditutup",
  status: "draf",
};

const LABEL_STATUS: Record<StatusUjian, { teks: string; kelas: string }> = {
  draf: {
    teks: "Draf",
    kelas: "bg-[#fff7ed] text-[#ea580c] border border-[#fdba74]",
  },
  terbit: {
    teks: "Terbit",
    kelas: "bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]",
  },
  ditutup: {
    teks: "Ditutup",
    kelas: "bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]",
  },
  arsip: {
    teks: "Arsip",
    kelas: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
  },
};

const LABEL_JADWAL: Record<ModeJadwal, string> = {
  dadakan: "Dadakan",
  terjadwal: "Terjadwal",
  berulang: "Berulang",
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
  const [tipePercobaan, setTipePercobaan] = useState<"sekali" | "berkali_kali" | "tak_terbatas">("sekali");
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
      setPesanError(err instanceof Error ? err.message : "Gagal memuat daftar ujian.");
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
      maks_percobaan: ujian.maks_percobaan !== null ? String(ujian.maks_percobaan) : "",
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
    setPesanSukses(null);

    try {
      let maksPercobaanFinal: number | null = 1;
      if (tipePercobaan === "sekali") {
        maksPercobaanFinal = 1;
      } else if (tipePercobaan === "berkali_kali") {
        maksPercobaanFinal = Math.max(2, Number(form.maks_percobaan) || 2);
      } else {
        maksPercobaanFinal = null;
      }

      const payload = {
        ...(modeEdit && form.id ? { id: form.id } : {}),
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim() || null,
        petunjuk: form.petunjuk.trim() || null,
        jumlah_soal_tampil: Number(form.jumlah_soal_tampil),
        timer_aktif: form.timer_aktif,
        durasi_menit: Number(form.durasi_menit),
        nilai_kelulusan: Number(form.nilai_kelulusan),
        acak_soal: form.acak_soal,
        acak_pilihan: form.acak_pilihan,
        batas_pelanggaran: Number(form.batas_pelanggaran),
        maks_percobaan: maksPercobaanFinal,
        mode_jadwal: form.mode_jadwal,
        jadwal_mulai:
          form.mode_jadwal === "terjadwal" && form.jadwal_mulai
            ? new Date(form.jadwal_mulai).toISOString()
            : null,
        jadwal_selesai:
          form.mode_jadwal === "terjadwal" && form.jadwal_selesai
            ? new Date(form.jadwal_selesai).toISOString()
            : null,
        tampilkan_pembahasan: form.tampilkan_pembahasan,
        status: form.status,
      };

      const res = await fetch("/api/admin/ujian", {
        method: modeEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan ujian.");
      }

      setBukaModal(false);
      setPesanSukses(
        modeEdit ? "Pengaturan ujian berhasil diperbarui." : "Ujian baru berhasil dibuat."
      );
      await muatDaftarUjian();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setErrorForm(err instanceof Error ? err.message : "Gagal menyimpan ujian.");
    } finally {
      setSedangSimpan(false);
    }
  };

  const tanganiHapusUjian = async () => {
    if (!ujianAkanDihapus) return;
    setSedangHapus(true);
    setPesanError(null);
    setPesanSukses(null);
    try {
      const res = await fetch(
        `/api/admin/ujian?id=${encodeURIComponent(ujianAkanDihapus.id)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menghapus ujian.");
      }
      setUjianAkanDihapus(null);
      setPesanSukses("Ujian berhasil dihapus.");
      await muatDaftarUjian();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Gagal menghapus ujian.");
    } finally {
      setSedangHapus(false);
    }
  };

  const ujianTersaring = daftarUjian.filter((u) => {
    const cocokStatus = filterStatus === "semua" || u.status === filterStatus;
    const cocokCari =
      !kataKunci.trim() ||
      u.judul.toLowerCase().includes(kataKunci.trim().toLowerCase()) ||
      (u.deskripsi || "").toLowerCase().includes(kataKunci.trim().toLowerCase());
    return cocokStatus && cocokCari;
  });

  return (
    <div className="space-y-6">
      {pesanSukses && (
        <div className="flex items-center gap-2 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm font-medium text-[#16a34a]">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <span>{pesanSukses}</span>
        </div>
      )}
      {pesanError && (
        <div className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#dc2626]">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{pesanError}</span>
        </div>
      )}

      <div className="kartu-putih p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
              <input
                type="text"
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="Cari judul atau deskripsi ujian..."
                className="w-full rounded-xl border border-[#cbd5e1] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm font-medium text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="semua">Semua Status</option>
              <option value="draf">Draf</option>
              <option value="terbit">Terbit</option>
              <option value="ditutup">Ditutup</option>
              <option value="arsip">Arsip</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={muatDaftarUjian}
              disabled={sedangMuat}
              className="tombol-sekunder !min-h-[44px] !px-3 !text-sm"
              title="Muat Ulang"
            >
              <RefreshCw className={`h-4 w-4 ${sedangMuat ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>

            <button
              type="button"
              onClick={bukaModalTambah}
              className="tombol-utama !min-h-[44px] !text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Ujian Baru</span>
            </button>
          </div>
        </div>
      </div>

      {sedangMuat ? (
        <div className="kartu-putih p-10 text-center text-sm text-[#475569]">
          Memuat daftar ujian...
        </div>
      ) : ujianTersaring.length === 0 ? (
        <div className="kartu-putih p-10 text-center space-y-3">
          <FileText className="mx-auto h-10 w-10 text-[#94a3b8]" />
          <p className="text-base font-semibold text-[#0f172a]">
            {daftarUjian.length === 0
              ? "Belum ada ujian yang dibuat"
              : "Tidak ada ujian yang cocok dengan filter"}
          </p>
          <p className="text-sm text-[#475569]">
            {daftarUjian.length === 0
              ? "Klik tombol \"Buat Ujian Baru\" untuk mulai membuat ujian dan bank soal."
              : "Coba ubah kata kunci pencarian atau filter status."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {ujianTersaring.map((ujian) => {
            const infoStatus = LABEL_STATUS[ujian.status] || LABEL_STATUS.draf;
            return (
              <div
                key={ujian.id}
                className="kartu-putih p-5 transition-colors hover:border-[#93c5fd]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-[#0f172a]">
                        {ujian.judul}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${infoStatus.kelas}`}
                      >
                        {infoStatus.teks}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#2563eb]">
                        {LABEL_JADWAL[ujian.mode_jadwal]}
                      </span>
                    </div>

                    {ujian.deskripsi && (
                      <p className="text-sm text-[#475569] line-clamp-2">
                        {ujian.deskripsi}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-medium text-[#334155]">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-4 w-4 text-[#2563eb]" />
                        Bank Soal: <strong>{ujian.jumlah_soal ?? 0}</strong> soal
                        (Tampil: <strong>{ujian.jumlah_soal_tampil}</strong>)
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-[#2563eb]" />
                        {ujian.timer_aktif
                          ? `${ujian.durasi_menit} menit`
                          : "Tanpa Timer"}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Award className="h-4 w-4 text-[#16a34a]" />
                        Nilai Kelulusan: <strong>{ujian.nilai_kelulusan}</strong>
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <ShieldAlert className="h-4 w-4 text-[#ea580c]" />
                        Batas Pelanggaran: <strong>{ujian.batas_pelanggaran}</strong>
                      </span>
                    </div>

                    {ujian.mode_jadwal === "terjadwal" && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#475569]">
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

                  <div className="flex flex-wrap items-center gap-2 lg:flex-shrink-0">
                    <Link
                      href={`/admin/ujian/${ujian.id}/soal`}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563eb] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8]"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>Kelola Bank Soal</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => bukaModalUbah(ujian)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0f172a] transition-colors hover:border-[#93c5fd] hover:bg-[#eff6ff]"
                    >
                      <Settings2 className="h-4 w-4 text-[#2563eb]" />
                      <span>Ubah Pengaturan</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUjianAkanDihapus(ujian)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2 text-sm font-semibold text-[#dc2626] transition-colors hover:bg-[#fee2e2]"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Hapus Ujian</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {bukaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-[#e2e8f0]">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-6 py-4">
              <h2 className="text-lg font-bold text-[#0f172a]">
                {modeEdit ? "Ubah Pengaturan Ujian" : "Buat Ujian Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setBukaModal(false)}
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={tanganiSimpanUjian} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {errorForm && (
                <div className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#dc2626]">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{errorForm}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Judul Ujian <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.judul}
                    onChange={(e) => setForm({ ...form, judul: e.target.value })}
                    placeholder="Contoh: Ujian Tengah Semester Bahasa Arab"
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={2}
                    value={form.deskripsi}
                    onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                    placeholder="Ringkasan materi atau tujuan ujian..."
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Petunjuk Pengerjaan
                  </label>
                  <textarea
                    rows={3}
                    value={form.petunjuk}
                    onChange={(e) => setForm({ ...form, petunjuk: e.target.value })}
                    placeholder="Tuliskan tata tertib atau petunjuk sebelum peserta memulai..."
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Jumlah Soal Tampil (1 – 200)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={form.jumlah_soal_tampil}
                    onChange={(e) =>
                      setForm({ ...form, jumlah_soal_tampil: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Nilai Kelulusan (0 – 100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={form.nilai_kelulusan}
                    onChange={(e) =>
                      setForm({ ...form, nilai_kelulusan: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Batas Pelanggaran Anti-Curang
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.batas_pelanggaran}
                    onChange={(e) =>
                      setForm({ ...form, batas_pelanggaran: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1.5">
                    Aturan Jumlah Percobaan Ujian
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTipePercobaan("sekali");
                        setForm({ ...form, maks_percobaan: "1" });
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                        tipePercobaan === "sekali"
                          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
                          : "border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]"
                      }`}
                    >
                      Sekali saja (1x)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTipePercobaan("berkali_kali");
                        setForm({
                          ...form,
                          maks_percobaan:
                            form.maks_percobaan && Number(form.maks_percobaan) >= 2
                              ? form.maks_percobaan
                              : "2",
                        });
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                        tipePercobaan === "berkali_kali"
                          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
                          : "border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]"
                      }`}
                    >
                      Berkali-kali
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTipePercobaan("tak_terbatas");
                        setForm({ ...form, maks_percobaan: "" });
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                        tipePercobaan === "tak_terbatas"
                          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
                          : "border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]"
                      }`}
                    >
                      Tak terbatas
                    </button>
                  </div>

                  {tipePercobaan === "berkali_kali" && (
                    <div className="mt-2.5">
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Batas Maksimal Pengulangan (minimal 2)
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
                        className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-semibold text-[#0f172a]">
                    Aktifkan Timer Ujian
                  </span>
                  <input
                    type="checkbox"
                    checked={form.timer_aktif}
                    onChange={(e) =>
                      setForm({ ...form, timer_aktif: e.target.checked })
                    }
                    className="h-5 w-5 accent-[#2563eb]"
                  />
                </label>

                {form.timer_aktif && (
                  <div>
                    <label className="block text-sm font-medium text-[#334155] mb-1">
                      Durasi Ujian (menit, minimal 1)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.durasi_menit}
                      onChange={(e) =>
                        setForm({ ...form, durasi_menit: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center justify-between rounded-xl border border-[#e2e8f0] p-3.5 cursor-pointer">
                  <span className="text-sm font-medium text-[#0f172a]">
                    Acak Urutan Soal
                  </span>
                  <input
                    type="checkbox"
                    checked={form.acak_soal}
                    onChange={(e) =>
                      setForm({ ...form, acak_soal: e.target.checked })
                    }
                    className="h-5 w-5 accent-[#2563eb]"
                  />
                </label>

                <label className="flex items-center justify-between rounded-xl border border-[#e2e8f0] p-3.5 cursor-pointer">
                  <span className="text-sm font-medium text-[#0f172a]">
                    Acak Pilihan Jawaban
                  </span>
                  <input
                    type="checkbox"
                    checked={form.acak_pilihan}
                    onChange={(e) =>
                      setForm({ ...form, acak_pilihan: e.target.checked })
                    }
                    className="h-5 w-5 accent-[#2563eb]"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Mode Jadwal
                  </label>
                  <select
                    value={form.mode_jadwal}
                    onChange={(e) =>
                      setForm({ ...form, mode_jadwal: e.target.value as ModeJadwal })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  >
                    <option value="dadakan">Dadakan</option>
                    <option value="terjadwal">Terjadwal</option>
                    <option value="berulang">Berulang</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Tampilkan Pembahasan
                  </label>
                  <select
                    value={form.tampilkan_pembahasan}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        tampilkan_pembahasan: e.target.value as TampilkanPembahasan,
                      })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  >
                    <option value="tidak_pernah">Tidak Pernah</option>
                    <option value="setelah_ditutup">Setelah Ditutup</option>
                    <option value="langsung">Langsung</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Status Ujian
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as StatusUjian })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
                  >
                    <option value="draf">Draf</option>
                    <option value="terbit">Terbit</option>
                    <option value="ditutup">Ditutup</option>
                    <option value="arsip">Arsip</option>
                  </select>
                </div>
              </div>

              {form.mode_jadwal === "terjadwal" && (
                <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                      Tanggal & Waktu Mulai
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.jadwal_mulai}
                      onChange={(e) =>
                        setForm({ ...form, jadwal_mulai: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                      Tanggal & Waktu Selesai
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.jadwal_selesai}
                      onChange={(e) =>
                        setForm({ ...form, jadwal_selesai: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-[#e2e8f0] pt-4">
                <button
                  type="button"
                  onClick={() => setBukaModal(false)}
                  className="tombol-sekunder !min-h-[44px] !text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sedangSimpan}
                  className="tombol-utama !min-h-[44px] !text-sm"
                >
                  {sedangSimpan
                    ? "Menyimpan..."
                    : modeEdit
                    ? "Simpan Perubahan"
                    : "Simpan Ujian"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {ujianAkanDihapus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e2e8f0] space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0f172a]">
                  Hapus Ujian?
                </h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Ujian <strong>{ujianAkanDihapus.judul}</strong> beserta seluruh
                  soal di dalamnya akan dihapus permanen. Tindakan ini tidak dapat
                  dibatalkan.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUjianAkanDihapus(null)}
                disabled={sedangHapus}
                className="tombol-sekunder !min-h-[42px] !text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={tanganiHapusUjian}
                disabled={sedangHapus}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#dc2626] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
              >
                {sedangHapus ? "Menghapus..." : "Ya, Hapus Ujian"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
