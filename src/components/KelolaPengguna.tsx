"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users,
  ShieldCheck,
  Edit3,
  UserPlus,
  Clock,
  History,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
} from "lucide-react";
import type { PeranPengguna, Profil } from "@/types/database";

interface PenugasanTertunda {
  id: string;
  email: string;
  peran: PeranPengguna;
  nama_awal: string | null;
  dibuat_pada: string;
}

interface LogPerubahanPeran {
  id: string;
  target_email: string;
  peran_lama: PeranPengguna | null;
  peran_baru: PeranPengguna;
  keterangan: string | null;
  dibuat_pada: string;
}

interface RingkasanPeran {
  admin: number;
  editor: number;
  peserta: number;
}

export default function KelolaPengguna({ adminEmail }: { adminEmail: string }) {
  const [tabAktif, setTabAktif] = useState<"staf" | "tertunda" | "peserta" | "riwayat">("staf");
  const [daftarPengguna, setDaftarPengguna] = useState<Profil[]>([]);
  const [penugasanTertunda, setPenugasanTertunda] = useState<PenugasanTertunda[]>([]);
  const [logRiwayat, setLogRiwayat] = useState<LogPerubahanPeran[]>([]);
  const [ringkasan, setRingkasan] = useState<RingkasanPeran>({ admin: 0, editor: 0, peserta: 0 });
  const [sedangMemuat, setSedangMemuat] = useState(true);

  // Form tambah staf
  const [bukaFormTambah, setBukaFormTambah] = useState(false);
  const [inputEmail, setInputEmail] = useState("");
  const [inputNamaAwal, setInputNamaAwal] = useState("");
  const [inputPeran, setInputPeran] = useState<"admin" | "editor_soal">("editor_soal");
  const [sedangKirim, setSedangKirim] = useState(false);

  // Pesan status
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [cari, setCari] = useState("");

  const muatData = useCallback(async () => {
    setSedangMemuat(true);
    setPesanError(null);
    try {
      const res = await fetch(`/api/admin/pengguna?cari=${encodeURIComponent(cari)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memuat data pengguna.");
      }
      setDaftarPengguna(data.pengguna || []);
      setPenugasanTertunda(data.penugasanTertunda || []);
      setLogRiwayat(data.logRiwayat || []);
      setRingkasan(data.ringkasan || { admin: 0, editor: 0, peserta: 0 });
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data.");
    } finally {
      setSedangMemuat(false);
    }
  }, [cari]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const tanganiTambahStaf = async (e: React.FormEvent) => {
    e.preventDefault();
    setPesanError(null);
    setPesanSukses(null);
    setSedangKirim(true);

    try {
      const res = await fetch("/api/admin/pengguna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inputEmail,
          peran: inputPeran,
          nama_awal: inputNamaAwal || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan penugasan peran.");
      }

      setPesanSukses(data.pesan);
      setInputEmail("");
      setInputNamaAwal("");
      setBukaFormTambah(false);
      muatData();
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSedangKirim(false);
    }
  };

  const tanganiUbahPeran = async (targetId: string, email: string, peranBaru: PeranPengguna) => {
    const konfirmasi = window.confirm(
      `Apakah Anda yakin ingin mengubah peran ${email} menjadi "${peranBaru}"?`
    );
    if (!konfirmasi) return;

    setPesanError(null);
    setPesanSukses(null);

    try {
      const res = await fetch("/api/admin/pengguna", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_id: targetId, peran_baru: peranBaru }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengubah peran.");
      }

      setPesanSukses(data.pesan);
      muatData();
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    }
  };

  const tanganiHapusTertunda = async (id: string, email: string) => {
    const konfirmasi = window.confirm(`Batalkan penugasan peran tertunda untuk ${email}?`);
    if (!konfirmasi) return;

    try {
      const res = await fetch(`/api/admin/pengguna?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus penugasan.");
      setPesanSukses("Penugasan peran berhasil dibatalkan.");
      muatData();
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    }
  };

  const daftarStaf = daftarPengguna.filter((p) => p.peran === "admin" || p.peran === "editor_soal");
  const daftarPeserta = daftarPengguna.filter((p) => p.peran === "peserta");

  return (
    <div className="space-y-6">
      {/* Kartu Ringkasan & Tombol Aksi */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="kartu-putih p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#475569]">Admin Aktif</p>
            <p className="text-2xl font-bold text-[#1d4ed8]">{ringkasan.admin}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#eff6ff] flex items-center justify-center text-[#2563eb]">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="kartu-putih p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#475569]">Editor Soal</p>
            <p className="text-2xl font-bold text-[#2563eb]">{ringkasan.editor}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#eff6ff] flex items-center justify-center text-[#2563eb]">
            <Edit3 className="h-5 w-5" />
          </div>
        </div>

        <div className="kartu-putih p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#475569]">Peserta Terdaftar</p>
            <p className="text-2xl font-bold text-[#0f172a]">{ringkasan.peserta}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#f1f5f9] flex items-center justify-center text-[#475569]">
            <Users className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Notifikasi Status */}
      {pesanSukses && (
        <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 text-sm text-[#166534] flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16a34a]" />
          <span>{pesanSukses}</span>
        </div>
      )}

      {pesanError && (
        <div className="rounded-xl border border-[#fed7aa] bg-[#fff7ed] p-4 text-sm text-[#9a3412] flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#ea580c]" />
          <span>{pesanError}</span>
        </div>
      )}

      {/* Tombol Tambah Staf & Pencarian */}
      <div className="kartu-putih p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94a3b8]" />
              <input
                type="text"
                placeholder="Cari nama, email, atau WhatsApp..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                className="w-full rounded-xl border border-[#cbd5e1] bg-white pl-9 pr-4 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
            </div>
            <button
              onClick={() => muatData()}
              className="p-2.5 rounded-xl border border-[#cbd5e1] hover:bg-[#f8fafc] text-[#475569]"
              title="Segarkan data"
              aria-label="Segarkan data"
            >
              <RefreshCw className={`h-4 w-4 ${sedangMemuat ? "animate-spin" : ""}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setBukaFormTambah(!bukaFormTambah)}
            className="tombol-biru flex items-center gap-2"
          >
            <UserPlus className="h-4 w-4" />
            <span>{bukaFormTambah ? "Tutup Formulir" : "Tambah Staf"}</span>
          </button>
        </div>

        {/* Formulir Tambah Staf / Penugasan Peran */}
        {bukaFormTambah && (
          <form
            onSubmit={tanganiTambahStaf}
            className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff]/60 p-4 sm:p-5 space-y-4"
          >
            <h3 className="text-base font-bold text-[#1e3a8a] flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[#2563eb]" />
              Tambah Admin atau Editor Soal
            </h3>
            <p className="text-sm text-[#3b82f6]">
              Masukkan email staf. Jika akun sudah terdaftar, perannya langsung diperbarui. Jika belum mendaftar, peran otomatis berlaku saat staf pertama kali masuk.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                  Alamat Email Staf <span className="text-[#ea580c]">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="staf@instansi.com"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                  Nama Awal (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Nama calon staf"
                  value={inputNamaAwal}
                  onChange={(e) => setInputNamaAwal(e.target.value)}
                  className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                  Peran yang Ditugaskan <span className="text-[#ea580c]">*</span>
                </label>
                <select
                  value={inputPeran}
                  onChange={(e) => setInputPeran(e.target.value as "admin" | "editor_soal")}
                  className="w-full rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                >
                  <option value="editor_soal">Editor Soal (Hanya Kelola Ujian & Soal)</option>
                  <option value="admin">Admin (Akses Penuh Seluruh Sistem)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBukaFormTambah(false)}
                className="px-4 py-2 rounded-xl border border-[#cbd5e1] text-sm font-semibold text-[#475569] hover:bg-[#f8fafc]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={sedangKirim}
                className="tombol-biru text-sm font-semibold"
              >
                {sedangKirim ? "Menyimpan..." : "Simpan Penugasan"}
              </button>
            </div>
          </form>
        )}

        {/* Tab Navigasi */}
        <div className="flex border-b border-[#e2e8f0] gap-4 overflow-x-auto">
          <button
            onClick={() => setTabAktif("staf")}
            className={`pb-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
              tabAktif === "staf"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            Staf Pengelola ({daftarStaf.length})
          </button>

          <button
            onClick={() => setTabAktif("tertunda")}
            className={`pb-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabAktif === "tertunda"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Penugasan Tertunda ({penugasanTertunda.length})</span>
          </button>

          <button
            onClick={() => setTabAktif("peserta")}
            className={`pb-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
              tabAktif === "peserta"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            Daftar Peserta ({daftarPeserta.length})
          </button>

          <button
            onClick={() => setTabAktif("riwayat")}
            className={`pb-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabAktif === "riwayat"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            <History className="h-4 w-4" />
            <span>Riwayat Peran</span>
          </button>
        </div>

        {/* TAB 1: STAF PENGELOLA */}
        {tabAktif === "staf" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8fafc] text-[#475569] font-semibold border-b border-[#e2e8f0]">
                <tr>
                  <th className="py-3 px-4">Nama Lengkap & Email</th>
                  <th className="py-3 px-4">Peran</th>
                  <th className="py-3 px-4">WhatsApp</th>
                  <th className="py-3 px-4">Tanggal Masuk</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {daftarStaf.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#64748b]">
                      Belum ada staf yang terdaftar selain Anda.
                    </td>
                  </tr>
                ) : (
                  daftarStaf.map((staf) => {
                    const adalahAdminIni = staf.email.toLowerCase() === adminEmail.toLowerCase();
                    return (
                      <tr key={staf.id} className="hover:bg-[#f8fafc]">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-[#0f172a]">
                            {staf.nama_lengkap || "(Belum mengisi nama)"}
                          </p>
                          <p className="text-xs text-[#64748b]">{staf.email}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              staf.peran === "admin"
                                ? "bg-[#eff6ff] text-[#1d4ed8]"
                                : "bg-[#f1f5f9] text-[#334155]"
                            }`}
                          >
                            {staf.peran === "admin" ? "Admin" : "Editor Soal"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#475569]">
                          {staf.nomor_whatsapp || "-"}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64748b]">
                          {new Date(staf.dibuat_pada || staf.created_at || Date.now()).toLocaleDateString("id-ID")}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {adalahAdminIni ? (
                            <span className="text-xs text-[#64748b] italic">Akun Anda</span>
                          ) : (
                            <div className="flex items-center justify-end gap-2">
                              {staf.peran === "admin" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    tanganiUbahPeran(staf.id, staf.email, "editor_soal")
                                  }
                                  className="text-xs px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] hover:bg-[#eff6ff] text-[#2563eb]"
                                >
                                  Ubah ke Editor Soal
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => tanganiUbahPeran(staf.id, staf.email, "admin")}
                                  className="text-xs px-2.5 py-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] hover:bg-[#dbeafe] text-[#1d4ed8] font-semibold"
                                >
                                  Jadikan Admin
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => tanganiUbahPeran(staf.id, staf.email, "peserta")}
                                className="text-xs px-2.5 py-1.5 rounded-lg border border-[#fed7aa] bg-[#fff7ed] hover:bg-[#ffedd5] text-[#c2410c]"
                                title="Cabut peran staf menjadi peserta biasa"
                              >
                                Cabut Peran
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: PENUGASAN TERTUNDA */}
        {tabAktif === "tertunda" && (
          <div className="space-y-3">
            <p className="text-xs text-[#64748b]">
              Daftar email yang telah ditetapkan perannya oleh Admin namun pemilik email belum pernah masuk / membuat akun di Arkana-LMS.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f8fafc] text-[#475569] font-semibold border-b border-[#e2e8f0]">
                  <tr>
                    <th className="py-3 px-4">Alamat Email</th>
                    <th className="py-3 px-4">Peran Tertunda</th>
                    <th className="py-3 px-4">Nama Awal</th>
                    <th className="py-3 px-4">Waktu Ditugaskan</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f5f9]">
                  {penugasanTertunda.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#64748b]">
                        Tidak ada penugasan staf yang tertunda.
                      </td>
                    </tr>
                  ) : (
                    penugasanTertunda.map((p) => (
                      <tr key={p.id} className="hover:bg-[#f8fafc]">
                        <td className="py-3.5 px-4 font-semibold text-[#0f172a]">{p.email}</td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#eff6ff] text-[#2563eb]">
                            {p.peran === "admin" ? "Admin" : "Editor Soal"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#475569]">{p.nama_awal || "-"}</td>
                        <td className="py-3.5 px-4 text-xs text-[#64748b]">
                          {new Date(p.dibuat_pada).toLocaleString("id-ID")}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => tanganiHapusTertunda(p.id, p.email)}
                            className="p-1.5 rounded-lg text-[#ea580c] hover:bg-[#fff7ed]"
                            title="Batalkan penugasan"
                            aria-label="Batalkan penugasan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DAFTAR PESERTA */}
        {tabAktif === "peserta" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8fafc] text-[#475569] font-semibold border-b border-[#e2e8f0]">
                <tr>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4">Alamat Email</th>
                  <th className="py-3 px-4">Nomor WhatsApp</th>
                  <th className="py-3 px-4">Status Profil</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {daftarPeserta.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#64748b]">
                      Belum ada peserta yang sesuai dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  daftarPeserta.map((peserta) => (
                    <tr key={peserta.id} className="hover:bg-[#f8fafc]">
                      <td className="py-3.5 px-4 font-semibold text-[#0f172a]">
                        {peserta.nama_lengkap || "(Belum mengisi)"}
                      </td>
                      <td className="py-3.5 px-4 text-[#475569]">{peserta.email}</td>
                      <td className="py-3.5 px-4 text-[#475569]">{peserta.nomor_whatsapp || "-"}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                            peserta.profil_lengkap
                              ? "bg-[#f0fdf4] text-[#166534]"
                              : "bg-[#fff7ed] text-[#9a3412]"
                          }`}
                        >
                          {peserta.profil_lengkap ? "Lengkap" : "Belum Lengkap"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => tanganiUbahPeran(peserta.id, peserta.email, "editor_soal")}
                            className="text-xs px-2.5 py-1 rounded-lg border border-[#cbd5e1] hover:bg-[#eff6ff] text-[#2563eb]"
                          >
                            Jadikan Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => tanganiUbahPeran(peserta.id, peserta.email, "admin")}
                            className="text-xs px-2.5 py-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] hover:bg-[#dbeafe] text-[#1d4ed8]"
                          >
                            Jadikan Admin
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: RIWAYAT PERUBAHAN PERAN */}
        {tabAktif === "riwayat" && (
          <div className="space-y-3">
            <p className="text-xs text-[#64748b]">
              Log audit pencatatan perubahan peran demi transparansi dan keamanan sistem.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f8fafc] text-[#475569] font-semibold border-b border-[#e2e8f0]">
                  <tr>
                    <th className="py-3 px-4">Target Email</th>
                    <th className="py-3 px-4">Perubahan Peran</th>
                    <th className="py-3 px-4">Keterangan</th>
                    <th className="py-3 px-4">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f5f9]">
                  {logRiwayat.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#64748b]">
                        Belum ada catatan log perubahan peran.
                      </td>
                    </tr>
                  ) : (
                    logRiwayat.map((log) => (
                      <tr key={log.id} className="hover:bg-[#f8fafc]">
                        <td className="py-3.5 px-4 font-semibold text-[#0f172a]">
                          {log.target_email}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-xs font-semibold text-[#475569]">
                            {log.peran_lama || "(Awal)"} →{" "}
                            <span className="text-[#2563eb]">{log.peran_baru}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569]">
                          {log.keterangan || "-"}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64748b]">
                          {new Date(log.dibuat_pada).toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
