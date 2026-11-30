"use client";

import { useState, useEffect } from "react";
import {
  User,
  Settings,
  Link as LinkIcon,
  Unlink,
  CheckCircle2,
  AlertCircle,
  Save,
  Globe,
  Sliders,
  Shield,
  Sparkles,
  HelpCircle,
  RefreshCw,
} from "lucide-react";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/client";
import type { PengaturanSitus, Profil } from "@/types/database";
import type { UserIdentity } from "@supabase/supabase-js";

export default function PengaturanSitusForm({
  profilAwal,
  pengaturanAwal,
}: {
  profilAwal: Profil;
  pengaturanAwal: PengaturanSitus;
}) {
  const [tabAktif, setTabAktif] = useState<"akun" | "situs">("akun");

  // State Akun Saya & Penautan
  const [identities, setIdentities] = useState<UserIdentity[]>([]);
  const [sedangTautkan, setSedangTautkan] = useState(false);
  const [sedangPutus, setSedangPutus] = useState(false);

  // State Pengaturan Situs
  const [namaSitus, setNamaSitus] = useState(pengaturanAwal.nama_situs);
  const [deskripsiSitus, setDeskripsiSitus] = useState(
    pengaturanAwal.deskripsi_situs || ""
  );
  const [modeBeranda, setModeBeranda] = useState(pengaturanAwal.mode_beranda);
  const [sumberLanding, setSumberLanding] = useState(
    pengaturanAwal.sumber_landing
  );
  const [nilaiKelulusan, setNilaiKelulusan] = useState(
    pengaturanAwal.nilai_kelulusan_default ??
      pengaturanAwal.nilai_kelulusan_bawaan ??
      70
  );
  const [batasPelanggaran, setBatasPelanggaran] = useState(
    pengaturanAwal.batas_pelanggaran_default ??
      pengaturanAwal.batas_pelanggaran_bawaan ??
      3
  );
  const [maksPercobaanBawaan, setMaksPercobaanBawaan] = useState<string>(
    pengaturanAwal.maks_percobaan_bawaan !== null &&
      pengaturanAwal.maks_percobaan_bawaan !== undefined
      ? String(pengaturanAwal.maks_percobaan_bawaan)
      : "1"
  );
  const [gradeMumtazMin, setGradeMumtazMin] = useState<number>(
    pengaturanAwal.grade_mumtaz_min ?? 90
  );
  const [gradeJayyidJiddanMin, setGradeJayyidJiddanMin] = useState<number>(
    pengaturanAwal.grade_jayyid_jiddan_min ?? 75
  );
  const [gradeJayyidMin, setGradeJayyidMin] = useState<number>(
    pengaturanAwal.grade_jayyid_min ?? 60
  );

  // Status UI
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    async function muatIdentitas() {
      try {
        const supabase = buatKlienSupabaseBrowser();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.identities) {
          setIdentities(user.identities);
        }
      } catch (err: unknown) {
        console.error("Gagal membaca identitas pengguna:", err);
      }
    }
    muatIdentitas();
  }, []);

  const identitasGoogle = identities.find((id) => id.provider === "google");

  const tanganiTautkanGoogle = async () => {
    setPesanError(null);
    setPesanSukses(null);
    setSedangTautkan(true);

    try {
      const supabase = buatKlienSupabaseBrowser();
      const redirectUrl = `${window.location.origin}/admin/pengaturan`;

      const { error } = await supabase.auth.linkIdentity({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        if (
          error.message.includes("already registered") ||
          error.message.includes("already linked") ||
          error.message.includes("identity_already_exists")
        ) {
          throw new Error(
            "Akun Google (Gmail) ini sudah terdaftar pada pengguna lain. Satu akun Google hanya dapat ditautkan ke satu profil."
          );
        }
        throw new Error(error.message);
      }
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Gagal menautkan Google."
      );
      setSedangTautkan(false);
    }
  };

  const tanganiPutusTautanGoogle = async () => {
    if (!identitasGoogle) return;

    const konfirmasi = window.confirm(
      "Apakah Anda yakin ingin melepas tautan akun Google ini? Pastikan Anda masih dapat masuk menggunakan email dan kata sandi."
    );
    if (!konfirmasi) return;

    setPesanError(null);
    setPesanSukses(null);
    setSedangPutus(true);

    try {
      const supabase = buatKlienSupabaseBrowser();
      const { error } = await supabase.auth.unlinkIdentity(identitasGoogle);

      if (error) {
        throw new Error(error.message);
      }

      setPesanSukses("Tautan akun Google berhasil dilepas.");
      setIdentities((prev) => prev.filter((id) => id.provider !== "google"));
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Gagal melepas tautan."
      );
    } finally {
      setSedangPutus(false);
    }
  };

  const tanganiSimpanPengaturan = async (e: React.FormEvent) => {
    e.preventDefault();
    setPesanError(null);
    setPesanSukses(null);
    setSedangSimpan(true);

    try {
      const res = await fetch("/api/admin/pengaturan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_situs: namaSitus,
          deskripsi_situs: deskripsiSitus,
          mode_beranda: modeBeranda,
          sumber_landing: sumberLanding,
          nilai_kelulusan_default: Number(nilaiKelulusan),
          batas_pelanggaran_default: Number(batasPelanggaran),
          maks_percobaan_bawaan:
            maksPercobaanBawaan === "" ? null : Number(maksPercobaanBawaan),
          grade_mumtaz_min: Number(gradeMumtazMin),
          grade_jayyid_jiddan_min: Number(gradeJayyidJiddanMin),
          grade_jayyid_min: Number(gradeJayyidMin),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan pengaturan.");
      }

      setPesanSukses(data.pesan || "Pengaturan berhasil diperbarui.");
      setTimeout(() => setPesanSukses(null), 4000);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan."
      );
    } finally {
      setSedangSimpan(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notifikasi */}
      {pesanSukses && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-xs">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span className="text-sm font-semibold">{pesanSukses}</span>
        </div>
      )}

      {pesanError && (
        <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-orange-900 shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#ea580c]" />
          <span className="text-sm font-semibold">{pesanError}</span>
        </div>
      )}

      {/* Navigasi Tab Modern SaaS 2026 */}
      <div className="glass-card rounded-2xl p-1.5 flex gap-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setTabAktif("akun")}
          className={`flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl font-bold text-sm transition-all ${
            tabAktif === "akun"
              ? "bg-[#2563eb] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <User className="h-4 w-4" />
          <span>Akun Saya & Penautan Gmail</span>
        </button>

        <button
          type="button"
          onClick={() => setTabAktif("situs")}
          className={`flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl font-bold text-sm transition-all ${
            tabAktif === "situs"
              ? "bg-[#2563eb] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Pengaturan Umum Situs</span>
        </button>
      </div>

      {/* TAB 1: AKUN SAYA & PENAUTAN GMAIL */}
      {tabAktif === "akun" && (
        <div className="space-y-6">
          {/* Kartu Profil Admin */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400 border border-blue-100 dark:border-blue-900/60">
                  <User className="h-5 w-5" />
                </div>
                <span>Profil Akun Admin Saat Ini</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Data identitas akun yang sedang aktif untuk sesi administrasi.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/50">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Alamat Email
                </span>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {profilAwal.email}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/50">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Nama Lengkap
                </span>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {profilAwal.nama_lengkap || "(Belum diisi)"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/50">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Peran Akses
                </span>
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-0.5 text-xs font-bold text-[#1d4ed8] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 capitalize">
                    <Shield className="h-3 w-3" />
                    {profilAwal.peran}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/50">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Nomor WhatsApp
                </span>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {profilAwal.nomor_whatsapp || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Bagian Penautan Identitas Google */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400 border border-blue-100 dark:border-blue-900/60">
                  <LinkIcon className="h-5 w-5" />
                </div>
                <span>Penautan Akun Google (Gmail)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-2xl">
                Hubungkan akun Google (Gmail) ke akun ini. Setelah terhubung,
                Anda dapat masuk memakai email & kata sandi maupun tombol Masuk
                dengan Google ke satu akun admin yang sama.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-xs">
                  <svg className="h-6 w-6" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>

                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Google OAuth 2.0</p>
                  {identitasGoogle ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Akun Tertaut Aktif
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">
                      Belum terhubung ke Gmail
                    </span>
                  )}
                </div>
              </div>

              <div>
                {identitasGoogle ? (
                  <button
                    type="button"
                    onClick={tanganiPutusTautanGoogle}
                    disabled={sedangPutus}
                    className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-xl border border-orange-200 dark:border-orange-800/60 bg-orange-50/50 dark:bg-orange-950/40 hover:bg-orange-100/70 dark:hover:bg-orange-900/50 text-sm font-bold text-orange-800 dark:text-orange-300 transition-colors"
                  >
                    <Unlink className="h-4 w-4" />
                    <span>{sedangPutus ? "Melepas..." : "Putus Tautan Google"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={tanganiTautkanGoogle}
                    disabled={sedangTautkan}
                    className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563eb] text-sm font-bold text-white shadow-xs hover:bg-[#1d4ed8] transition-all"
                  >
                    <LinkIcon className="h-4 w-4" />
                    <span>{sedangTautkan ? "Mengarahkan..." : "Tautkan Akun Google"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PENGATURAN UMUM SITUS */}
      {tabAktif === "situs" && (
        <form
          onSubmit={tanganiSimpanPengaturan}
          className="glass-card rounded-3xl p-6 sm:p-8 shadow-xs space-y-7"
        >
          {/* Identitas Situs */}
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400 border border-blue-100 dark:border-blue-900/60">
                  <Globe className="h-5 w-5" />
                </div>
                <span>Identitas & Beranda Situs</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Kelola nama institusi, deskripsi meta, dan halaman arahan utama.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Nama Situs / Lembaga <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaSitus}
                  onChange={(e) => setNamaSitus(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Deskripsi Singkat Situs
                </label>
                <input
                  type="text"
                  value={deskripsiSitus}
                  onChange={(e) => setDeskripsiSitus(e.target.value)}
                  placeholder="Platform ujian online dan sertifikasi resmi"
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Mode Tampilan Beranda (Route /)
                </label>
                <select
                  value={modeBeranda}
                  onChange={(e) =>
                    setModeBeranda(
                      e.target.value as "landing_page" | "langsung_login"
                    )
                  }
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                >
                  <option value="landing_page">
                    Landing Page (Halaman Sambutan Terbuka)
                  </option>
                  <option value="langsung_login">
                    Langsung ke Halaman Masuk (/login)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Sumber Berkas Landing Page
                </label>
                <select
                  value={sumberLanding}
                  onChange={(e) =>
                    setSumberLanding(
                      e.target.value as "bawaan" | "folder_khusus"
                    )
                  }
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                >
                  <option value="bawaan">Landing Page Bawaan Arkana-LMS</option>
                  <option value="folder_khusus">
                    Folder Kustom Ahli (src/landing-custom)
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Nilai Default Ujian Baru */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400 border border-blue-100 dark:border-blue-900/60">
                  <Sliders className="h-5 w-5" />
                </div>
                <span>Batas Standar & Nilai Bawaan</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Nilai acuan saat membuat ujian baru bila tidak ditentukan secara manual.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  KKM Bawaan (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={nilaiKelulusan}
                  onChange={(e) => setNilaiKelulusan(Number(e.target.value))}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Batas Anti-Curang Bawaan
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={batasPelanggaran}
                  onChange={(e) => setBatasPelanggaran(Number(e.target.value))}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Percobaan Bawaan
                </label>
                <input
                  type="number"
                  min="1"
                  value={maksPercobaanBawaan}
                  onChange={(e) => setMaksPercobaanBawaan(e.target.value)}
                  placeholder="Kosongkan jika tak terbatas"
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#2563eb] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Konfigurasi Ambang Grade Prestasi Arab */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#2563eb]" />
                <span>Ambang Grade Predikat Bahasa Arab</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Predikat disematkan jika peserta lulus ujian (skor ≥ KKM). Ambang batas diurutkan:
                Jayyid (Baik / KKM) &lt; Jayyid Jiddan (Sangat Baik) &lt; Mumtaz (Istimewa).
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/40 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    Grade Mumtaz (ممتاز)
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Sangat Baik
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={gradeMumtazMin}
                  onChange={(e) => setGradeMumtazMin(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                />
                <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-1 block">
                  Nilai minimum (standar: 90)
                </span>
              </div>

              <div className="rounded-2xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/40 dark:bg-blue-950/40 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                    Grade Jayyid Jiddan (جيد جداً)
                  </span>
                  <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                    Baik Sekali
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={gradeJayyidJiddanMin}
                  onChange={(e) =>
                    setGradeJayyidJiddanMin(Number(e.target.value))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                />
                <span className="text-[11px] text-blue-700/80 dark:text-blue-400/80 mt-1 block">
                  Nilai minimum (standar: 75)
                </span>
              </div>

              <div className="rounded-2xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/40 dark:bg-sky-950/40 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-sky-900 dark:text-sky-300">
                    Grade Jayyid (جيد)
                  </span>
                  <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    Baik / KKM
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={gradeJayyidMin}
                  onChange={(e) => setGradeJayyidMin(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                />
                <span className="text-[11px] text-sky-700/80 dark:text-sky-400/80 mt-1 block">
                  Nilai minimum (standar: 60)
                </span>
              </div>
            </div>
          </div>

          {/* Tombol Simpan */}
          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="submit"
              disabled={sedangSimpan}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#2563eb] px-7 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#1d4ed8] hover:shadow-md disabled:opacity-50"
            >
              {sedangSimpan ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Simpan Pengaturan</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
