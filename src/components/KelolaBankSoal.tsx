"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Copy,
  Trash2,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Tag,
  X,
  RefreshCw,
  FileSpreadsheet,
} from "lucide-react";
import EditorSoal, { type DataSoal } from "@/components/EditorSoal";
import ModalImporSoal from "@/components/ModalImporSoal";
import type { Soal, StatusSoal, Ujian } from "@/types/database";

const LABEL_STATUS_SOAL: Record<StatusSoal, { teks: string; kelas: string }> = {
  aktif: {
    teks: "Aktif",
    kelas: "bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]",
  },
  draf: {
    teks: "Draf",
    kelas: "bg-[#fff7ed] text-[#ea580c] border border-[#fdba74]",
  },
  arsip: {
    teks: "Arsip",
    kelas: "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]",
  },
};

function ringkasHtml(html: string, maksKarakter = 180): string {
  const polos = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!polos) return "(Pertanyaan kosong)";
  return polos.length > maksKarakter ? `${polos.slice(0, maksKarakter)}…` : polos;
}

function soalKeDataSoal(soal: Soal): Partial<DataSoal> {
  return {
    id: soal.id,
    pertanyaan: soal.pertanyaan_html,
    opsi_a: soal.pilihan_a_html,
    opsi_b: soal.pilihan_b_html,
    opsi_c: soal.pilihan_c_html,
    opsi_d: soal.pilihan_d_html,
    jawaban_benar: soal.kunci_jawaban,
    penjelasan: soal.pembahasan_html || "",
    arah_teks: soal.pertanyaan_dir === "rtl" ? "rtl" : "ltr",
    font_arab: "amiri",
  };
}

export default function KelolaBankSoal({ ujianId }: { ujianId: string }) {
  const [infoUjian, setInfoUjian] = useState<Ujian | null>(null);
  const [daftarSoal, setDaftarSoal] = useState<Soal[]>([]);
  const [daftarKategori, setDaftarKategori] = useState<string[]>([]);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  // Pencarian & filter
  const [kataKunci, setKataKunci] = useState("");
  const [filterKategori, setFilterKategori] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [modalImporTerbuka, setModalImporTerbuka] = useState(false);

  // Editor state
  const [editorTerbuka, setEditorTerbuka] = useState(false);
  const [soalDiedit, setSoalDiedit] = useState<Soal | null>(null);
  const [kategoriInput, setKategoriInput] = useState("");
  const [statusInput, setStatusInput] = useState<StatusSoal>("aktif");

  // Konfirmasi hapus
  const [soalAkanDihapus, setSoalAkanDihapus] = useState<Soal | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const muatData = useCallback(async () => {
    setSedangMuat(true);
    setPesanError(null);
    try {
      const [resUjian, resSoal] = await Promise.all([
        fetch(`/api/admin/ujian?id=${encodeURIComponent(ujianId)}`, {
          cache: "no-store",
        }),
        fetch(`/api/admin/soal?ujian_id=${encodeURIComponent(ujianId)}`, {
          cache: "no-store",
        }),
      ]);

      const jsonUjian = await resUjian.json();
      if (!resUjian.ok) {
        throw new Error(jsonUjian.error || "Gagal memuat detail ujian.");
      }

      const jsonSoal = await resSoal.json();
      if (!resSoal.ok) {
        throw new Error(jsonSoal.error || "Gagal memuat daftar soal.");
      }

      setInfoUjian(jsonUjian.ujian || null);
      setDaftarSoal(jsonSoal.soal || []);
      setDaftarKategori(jsonSoal.kategori || []);
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Gagal memuat data bank soal.");
    } finally {
      setSedangMuat(false);
    }
  }, [ujianId]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const bukaTambahSoal = () => {
    setSoalDiedit(null);
    setKategoriInput("");
    setStatusInput("aktif");
    setEditorTerbuka(true);
  };

  const bukaEditSoal = (soal: Soal) => {
    setSoalDiedit(soal);
    setKategoriInput(soal.kategori || "");
    setStatusInput(soal.status);
    setEditorTerbuka(true);
  };

  const tanganiSimpanDariEditor = async (data: DataSoal) => {
    if (!data.jawaban_benar) {
      throw new Error("Pilih salah satu kunci jawaban benar (A, B, C, atau D).");
    }

    const payload = {
      ...(soalDiedit ? { id: soalDiedit.id } : { ujian_id: ujianId }),
      kategori: kategoriInput.trim() || null,
      status: statusInput,
      pertanyaan_html: data.pertanyaan,
      pertanyaan_dir: data.arah_teks,
      pilihan_a_html: data.opsi_a,
      pilihan_a_dir: data.arah_teks,
      pilihan_b_html: data.opsi_b,
      pilihan_b_dir: data.arah_teks,
      pilihan_c_html: data.opsi_c,
      pilihan_c_dir: data.arah_teks,
      pilihan_d_html: data.opsi_d,
      pilihan_d_dir: data.arah_teks,
      kunci_jawaban: data.jawaban_benar,
      pembahasan_html: data.penjelasan || null,
      pembahasan_dir: data.arah_teks,
    };

    const res = await fetch("/api/admin/soal", {
      method: soalDiedit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menyimpan soal.");
    }

    setEditorTerbuka(false);
    setSoalDiedit(null);
    setPesanSukses(
      soalDiedit ? "Soal berhasil diperbarui." : "Soal baru berhasil ditambahkan."
    );
    await muatData();
    setTimeout(() => setPesanSukses(null), 4000);
  };

  const tanganiDuplikatDariEditor = async (data: DataSoal) => {
    setPesanError(null);
    try {
      if (!data.jawaban_benar) {
        throw new Error("Pilih kunci jawaban terlebih dahulu sebelum menduplikat.");
      }

      const res = await fetch("/api/admin/soal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ujian_id: ujianId,
          kategori: kategoriInput.trim() || null,
          status: "draf",
          pertanyaan_html: data.pertanyaan,
          pertanyaan_dir: data.arah_teks,
          pilihan_a_html: data.opsi_a,
          pilihan_a_dir: data.arah_teks,
          pilihan_b_html: data.opsi_b,
          pilihan_b_dir: data.arah_teks,
          pilihan_c_html: data.opsi_c,
          pilihan_c_dir: data.arah_teks,
          pilihan_d_html: data.opsi_d,
          pilihan_d_dir: data.arah_teks,
          kunci_jawaban: data.jawaban_benar,
          pembahasan_html: data.penjelasan || null,
          pembahasan_dir: data.arah_teks,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menduplikat soal.");
      }
      setEditorTerbuka(false);
      setSoalDiedit(null);
      setPesanSukses("Soal berhasil diduplikat dengan status Draf.");
      await muatData();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Gagal menduplikat soal.");
    }
  };

  const tanganiDuplikatSoalLangsung = async (soal: Soal) => {
    setPesanError(null);
    setPesanSukses(null);
    try {
      const res = await fetch("/api/admin/soal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ujian_id: ujianId,
          kategori: soal.kategori,
          status: "draf",
          pertanyaan_html: soal.pertanyaan_html,
          pertanyaan_dir: soal.pertanyaan_dir,
          gambar_soal_url: soal.gambar_soal_url,
          youtube_video_id: soal.youtube_video_id,
          pilihan_a_html: soal.pilihan_a_html,
          pilihan_a_dir: soal.pilihan_a_dir,
          pilihan_a_gambar_url: soal.pilihan_a_gambar_url,
          pilihan_b_html: soal.pilihan_b_html,
          pilihan_b_dir: soal.pilihan_b_dir,
          pilihan_b_gambar_url: soal.pilihan_b_gambar_url,
          pilihan_c_html: soal.pilihan_c_html,
          pilihan_c_dir: soal.pilihan_c_dir,
          pilihan_c_gambar_url: soal.pilihan_c_gambar_url,
          pilihan_d_html: soal.pilihan_d_html,
          pilihan_d_dir: soal.pilihan_d_dir,
          pilihan_d_gambar_url: soal.pilihan_d_gambar_url,
          kunci_jawaban: soal.kunci_jawaban,
          pembahasan_html: soal.pembahasan_html,
          pembahasan_dir: soal.pembahasan_dir,
          pembahasan_gambar_url: soal.pembahasan_gambar_url,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menduplikat soal.");
      }
      setPesanSukses("Salinan soal berhasil dibuat dengan status Draf.");
      await muatData();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Gagal menduplikat soal.");
    }
  };

  const tanganiHapusSoal = async () => {
    if (!soalAkanDihapus) return;
    setSedangHapus(true);
    setPesanError(null);
    setPesanSukses(null);
    try {
      const res = await fetch(
        `/api/admin/soal?id=${encodeURIComponent(soalAkanDihapus.id)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menghapus soal.");
      }
      setSoalAkanDihapus(null);
      setPesanSukses("Soal berhasil dihapus.");
      await muatData();
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Gagal menghapus soal.");
    } finally {
      setSedangHapus(false);
    }
  };

  const soalTersaring = daftarSoal.filter((s) => {
    const cocokKategori =
      filterKategori === "semua" ||
      (filterKategori === "__tanpa_kategori__"
        ? !s.kategori
        : s.kategori === filterKategori);
    const cocokStatus = filterStatus === "semua" || s.status === filterStatus;
    const kata = kataKunci.trim().toLowerCase();
    const cocokCari =
      !kata ||
      ringkasHtml(s.pertanyaan_html, 1000).toLowerCase().includes(kata) ||
      ringkasHtml(s.pilihan_a_html, 500).toLowerCase().includes(kata) ||
      ringkasHtml(s.pilihan_b_html, 500).toLowerCase().includes(kata) ||
      ringkasHtml(s.pilihan_c_html, 500).toLowerCase().includes(kata) ||
      ringkasHtml(s.pilihan_d_html, 500).toLowerCase().includes(kata) ||
      (s.kategori || "").toLowerCase().includes(kata);

    return cocokKategori && cocokStatus && cocokCari;
  });

  return (
    <div className="space-y-6">
      {/* Header Info Ujian */}
      {infoUjian && (
        <div className="kartu-putih p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
              Bank Soal Ujian
            </p>
            <h1 className="text-xl font-bold text-[#0f172a] sm:text-2xl mt-0.5">
              {infoUjian.judul}
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Total di bank soal: <strong>{daftarSoal.length}</strong> soal •
              Soal tampil per peserta: <strong>{infoUjian.jumlah_soal_tampil}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setModalImporTerbuka(true)}
              className="tombol-sekunder !min-h-[46px] !text-sm flex-shrink-0 flex items-center gap-2 border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d] hover:bg-[#dcfce7]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#15803d]" />
              <span>Impor Excel / CSV</span>
            </button>
            <button
              type="button"
              onClick={bukaTambahSoal}
              className="tombol-utama !min-h-[46px] !text-sm flex-shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Soal Baru</span>
            </button>
          </div>
        </div>
      )}

      {/* Notifikasi */}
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

      {/* Panel Editor Soal */}
      {editorTerbuka && (
        <div className="kartu-putih p-5 sm:p-6 space-y-5 border-2 border-[#2563eb]">
          <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
            <h2 className="text-lg font-bold text-[#0f172a]">
              {soalDiedit ? "Edit Soal" : "Tambah Soal Baru"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditorTerbuka(false);
                setSoalDiedit(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              <X className="h-4 w-4" />
              <span>Tutup Editor</span>
            </button>
          </div>

          {/* Metadata Kategori & Status Soal */}
          <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] uppercase tracking-wider mb-1">
                Kategori Soal (Opsional)
              </label>
              <input
                type="text"
                list="daftar-kategori-soal"
                value={kategoriInput}
                onChange={(e) => setKategoriInput(e.target.value)}
                placeholder="Contoh: Nahwu, Fiqih, Kosakata..."
                className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
              />
              <datalist id="daftar-kategori-soal">
                {daftarKategori.map((kat) => (
                  <option key={kat} value={kat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] uppercase tracking-wider mb-1">
                Status Soal
              </label>
              <select
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value as StatusSoal)}
                className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
              >
                <option value="aktif">Aktif (Masuk ke ujian)</option>
                <option value="draf">Draf (Disimpan sementara)</option>
                <option value="arsip">Arsip (Disembunyikan)</option>
              </select>
            </div>
          </div>

          <EditorSoal
            key={soalDiedit ? soalDiedit.id : `baru-${ujianId}`}
            dataSoalAwal={soalDiedit ? soalKeDataSoal(soalDiedit) : undefined}
            kunciDraft={`arkana_draft_soal_${ujianId}_${soalDiedit?.id || "baru"}`}
            onSimpan={tanganiSimpanDariEditor}
            onDuplikat={tanganiDuplikatDariEditor}
          />
        </div>
      )}

      {/* Bar Pencarian & Filter */}
      <div className="kartu-putih p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
              <input
                type="text"
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="Cari isi pertanyaan, pilihan, atau kategori..."
                className="w-full rounded-xl border border-[#cbd5e1] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
              />
            </div>

            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm font-medium text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="semua">Semua Kategori</option>
              <option value="__tanpa_kategori__">Tanpa Kategori</option>
              {daftarKategori.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm font-medium text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="semua">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="draf">Draf</option>
              <option value="arsip">Arsip</option>
            </select>
          </div>

          <button
            type="button"
            onClick={muatData}
            disabled={sedangMuat}
            className="tombol-sekunder !min-h-[42px] !px-3 !text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${sedangMuat ? "animate-spin" : ""}`} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {/* Daftar Soal */}
      {sedangMuat ? (
        <div className="kartu-putih p-10 text-center text-sm text-[#475569]">
          Memuat daftar soal...
        </div>
      ) : soalTersaring.length === 0 ? (
        <div className="kartu-putih p-10 text-center space-y-3">
          <BookOpen className="mx-auto h-10 w-10 text-[#94a3b8]" />
          <p className="text-base font-semibold text-[#0f172a]">
            {daftarSoal.length === 0
              ? "Belum ada soal di dalam ujian ini"
              : "Tidak ada soal yang sesuai dengan pencarian atau filter"}
          </p>
          {daftarSoal.length === 0 && (
            <button
              type="button"
              onClick={bukaTambahSoal}
              className="tombol-utama !min-h-[44px] !text-sm mx-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Soal Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {soalTersaring.map((soal, index) => {
            const infoStatus = LABEL_STATUS_SOAL[soal.status] || LABEL_STATUS_SOAL.aktif;
            return (
              <div
                key={soal.id}
                className="kartu-putih p-4 sm:p-5 transition-colors hover:border-[#93c5fd]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 min-w-[28px] items-center justify-center rounded-md bg-[#eff6ff] px-2 text-xs font-bold text-[#2563eb]">
                        #{index + 1}
                      </span>

                      <span className="inline-flex items-center rounded-full bg-[#16a34a] px-2.5 py-0.5 text-xs font-bold text-white">
                        Kunci: {soal.kunci_jawaban}
                      </span>

                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${infoStatus.kelas}`}
                      >
                        {infoStatus.teks}
                      </span>

                      {soal.kategori && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-medium text-[#2563eb] border border-[#dbeafe]">
                          <Tag className="h-3 w-3" />
                          {soal.kategori}
                        </span>
                      )}
                    </div>

                    <p
                      dir={soal.pertanyaan_dir === "rtl" ? "rtl" : "ltr"}
                      className={`text-sm sm:text-base text-[#0f172a] leading-relaxed ${
                        soal.pertanyaan_dir === "rtl" ? "font-[Amiri] text-lg" : ""
                      }`}
                    >
                      {ringkasHtml(soal.pertanyaan_html)}
                    </p>
                  </div>

                  {/* Tombol Aksi Soal */}
                  <div className="flex flex-wrap items-center gap-2 sm:flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => bukaEditSoal(soal)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#93c5fd] hover:bg-[#eff6ff]"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#2563eb]" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => tanganiDuplikatSoalLangsung(soal)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#93c5fd] hover:bg-[#eff6ff]"
                    >
                      <Copy className="h-3.5 w-3.5 text-[#16a34a]" />
                      <span>Duplikasi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSoalAkanDihapus(soal)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-1.5 text-xs font-semibold text-[#dc2626] transition-colors hover:bg-[#fee2e2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Konfirmasi Hapus Soal */}
      {soalAkanDihapus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e2e8f0] space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0f172a]">
                  Hapus Soal?
                </h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Soal ini akan dihapus dari bank soal ujian.
                </p>
                <p className="mt-2 rounded-lg bg-[#f8fafc] p-2.5 text-xs text-[#334155] border border-[#e2e8f0]">
                  {ringkasHtml(soalAkanDihapus.pertanyaan_html, 120)}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSoalAkanDihapus(null)}
                disabled={sedangHapus}
                className="tombol-sekunder !min-h-[42px] !text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={tanganiHapusSoal}
                disabled={sedangHapus}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#dc2626] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
              >
                {sedangHapus ? "Menghapus..." : "Ya, Hapus Soal"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Impor Excel / CSV */}
      <ModalImporSoal
        ujianId={ujianId}
        namaUjian={infoUjian?.judul || "Ujian"}
        terbuka={modalImporTerbuka}
        onTutup={() => setModalImporTerbuka(false)}
        onSelesai={() => {
          muatData();
          setPesanSukses("Impor soal massal berhasil disimpan.");
        }}
      />
    </div>
  );
}
