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
  const [deskripsiSitus, setDeskripsiSitus] = useState(pengaturanAwal.deskripsi_situs || "");
  const [modeBeranda, setModeBeranda] = useState(pengaturanAwal.mode_beranda);
  const [sumberLanding, setSumberLanding] = useState(pengaturanAwal.sumber_landing);
  const [nilaiKelulusan, setNilaiKelulusan] = useState(
    pengaturanAwal.nilai_kelulusan_default ?? pengaturanAwal.nilai_kelulusan_bawaan ?? 70
  );
  const [batasPelanggaran, setBatasPelanggaran] = useState(
    pengaturanAwal.batas_pelanggaran_default ?? pengaturanAwal.batas_pelanggaran_bawaan ?? 3
  );
  const [maksPercobaanBawaan, setMaksPercobaanBawaan] = useState<string>(
    pengaturanAwal.maks_percobaan_bawaan !== null && pengaturanAwal.maks_percobaan_bawaan !== undefined
      ? String(pengaturanAwal.maks_percobaan_bawaan)
      : "1"
  );
  const [gradeMumtazMin, setGradeMumtazMin] = useState<number>(
    pengaturanAwal.grade_mumtaz_min ?? 90
  );
  const [gradeJayyidJiddanMin, setGradeJayyidJiddanMin] = useState<number>(
    pengaturanAwal.grade_jayyid_jiddan_min ?? 75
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
      setPesanError(err instanceof Error ? err.message : "Gagal menautkan Google.");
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
      setPesanError(err instanceof Error ? err.message : "Gagal melepas tautan.");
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
          maks_percobaan_bawaan: maksPercobaanBawaan === "" ? null : Number(maksPercobaanBawaan),
          grade_mumtaz_min: Number(gradeMumtazMin),
          grade_jayyid_jiddan_min: Number(gradeJayyidJiddanMin),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan pengaturan.");
      }

      setPesanSukses(data.pesan || "Pengaturan berhasil diperbarui.");
    } catch (err: unknown) {
      setPesanError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSedangSimpan(false);
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Navigasi Tab */}
      <div className="kartu-putih p-2 flex gap-2">
        <button
          type="button"
          onClick={() => setTabAktif("akun")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors ${
            tabAktif === "akun"
              ? "bg-[#eff6ff] text-[#1d4ed8]"
              : "text-[#475569] hover:bg-[#f8fafc]"
          }`}
        >
          <User className="h-4 w-4" />
          <span>Akun Saya & Penautan Gmail</span>
        </button>

        <button
          type="button"
          onClick={() => setTabAktif("situs")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors ${
            tabAktif === "situs"
              ? "bg-[#eff6ff] text-[#1d4ed8]"
              : "text-[#475569] hover:bg-[#f8fafc]"
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Pengaturan Umum Situs</span>
        </button>
      </div>

      {/* TAB 1: AKUN SAYA & PENAUTAN GMAIL */}
      {tabAktif === "akun" && (
        <div className="space-y-6">
          <div className="kartu-putih p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0f172a] flex items-center gap-2">
              <User className="h-5 w-5 text-[#2563eb]" />
              Profil Akun Admin Saat Ini
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-xl border border-[#e2e8f0] p-4 bg-[#f8fafc]">
                <p className="text-xs font-semibold text-[#64748b]">Alamat Email</p>
                <p className="text-base font-bold text-[#0f172a] mt-0.5">{profilAwal.email}</p>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] p-4 bg-[#f8fafc]">
                <p className="text-xs font-semibold text-[#64748b]">Nama Lengkap Staf</p>
                <p className="text-base font-bold text-[#0f172a] mt-0.5">
                  {profilAwal.nama_lengkap || "(Belum diisi)"}
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] p-4 bg-[#f8fafc]">
                <p className="text-xs font-semibold text-[#64748b]">Peran Akses</p>
                <p className="text-base font-bold text-[#1d4ed8] mt-0.5 capitalize">
                  {profilAwal.peran}
                </p>
              </div>

              <div className="rounded-xl border border-[#e2e8f0] p-4 bg-[#f8fafc]">
                <p className="text-xs font-semibold text-[#64748b]">Nomor WhatsApp</p>
                <p className="text-base font-bold text-[#0f172a] mt-0.5">
                  {profilAwal.nomor_whatsapp || "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Bagian Penautan Identitas Google */}
          <div className="kartu-putih p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0f172a] flex items-center gap-2">
              <LinkIcon className="h-5 w-5 text-[#2563eb]" />
              Penautan Akun Google (linkIdentity)
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Anda dapat menghubungkan akun Google (Gmail) ke akun admin ini. Setelah terhubung, Anda dapat masuk ke Arkana-LMS baik menggunakan email & kata sandi maupun tombol Masuk dengan Google tanpa membuat akun baru yang terpisah.
            </p>

            <div className="rounded-xl border border-[#e2e8f0] p-5 bg-[#f8fafc] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-white border border-[#cbd5e1] flex items-center justify-center">
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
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
                  <p className="font-bold text-[#0f172a]">Akun Google (Gmail)</p>
                  {identitasGoogle ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16a34a]" />
                      Terhubung
                    </span>
                  ) : (
                    <span className="text-xs text-[#64748b]">Belum terhubung</span>
                  )}
                </div>
              </div>

              <div>
                {identitasGoogle ? (
                  <button
                    type="button"
                    onClick={tanganiPutusTautanGoogle}
                    disabled={sedangPutus}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#fed7aa] bg-[#fff7ed] hover:bg-[#ffedd5] text-sm font-semibold text-[#c2410c]"
                  >
                    <Unlink className="h-4 w-4" />
                    <span>{sedangPutus ? "Melepas..." : "Putus Tautan Google"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={tanganiTautkanGoogle}
                    disabled={sedangTautkan}
                    className="tombol-biru inline-flex items-center gap-1.5 text-sm font-semibold"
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
        <form onSubmit={tanganiSimpanPengaturan} className="kartu-putih p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#0f172a] flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#2563eb]" />
              Identitas & Tampilan Situs
            </h2>
            <p className="text-sm text-[#475569] mt-0.5">
              Kelola nama institusi, deskripsi, dan tata letak halaman beranda.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                Nama Situs / Institusi <span className="text-[#ea580c]">*</span>
              </label>
              <input
                type="text"
                required
                value={namaSitus}
                onChange={(e) => setNamaSitus(e.target.value)}
                className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                Deskripsi Singkat Situs
              </label>
              <input
                type="text"
                value={deskripsiSitus}
                onChange={(e) => setDeskripsiSitus(e.target.value)}
                placeholder="Platform ujian online dan sertifikasi resmi"
                className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                Mode Tampilan Beranda (Halaman Utama /)
              </label>
              <select
                value={modeBeranda}
                onChange={(e) =>
                  setModeBeranda(e.target.value as "landing" | "login" | "ujian")
                }
                className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              >
                <option value="landing">Landing Page (Halaman Sambutan)</option>
                <option value="login">Langsung ke Halaman Masuk (/login)</option>
                <option value="ujian">Langsung ke Daftar Ujian (/ujian)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                Sumber Berkas Landing Page
              </label>
              <select
                value={sumberLanding}
                onChange={(e) =>
                  setSumberLanding(e.target.value as "bawaan" | "folder_khusus")
                }
                className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              >
                <option value="bawaan">Landing Page Bawaan Arkana-LMS</option>
                <option value="folder_khusus">
                  Folder Khusus Ahli (src/landing-custom)
                </option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-[#e2e8f0]">
            <h2 className="text-lg font-bold text-[#0f172a] flex items-center gap-2">
              <Sliders className="h-5 w-5 text-[#2563eb]" />
              Batas Ujian & Nilai Default
            </h2>
            <p className="text-sm text-[#475569] mt-0.5">
              Nilai acuan saat membuat ujian baru bila tidak ditentukan secara khusus.
            </p>

            <div className="grid gap-5 sm:grid-cols-2 mt-4">
              <div>
                <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                  Nilai Kelulusan Default (Passing Grade)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={nilaiKelulusan}
                  onChange={(e) => setNilaiKelulusan(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                  Batas Maksimal Pelanggaran Curang Default
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={batasPelanggaran}
                  onChange={(e) => setBatasPelanggaran(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                  Maksimal Percobaan Default untuk Ujian Baru
                </label>
                <input
                  type="number"
                  min="1"
                  value={maksPercobaanBawaan}
                  onChange={(e) => setMaksPercobaanBawaan(e.target.value)}
                  placeholder="Kosongkan jika tak terbatas"
                  className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                />
                <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                  1 = peserta hanya bisa mengerjakan sekali. Isi angka lebih besar untuk mengizinkan pengulangan. Kosongkan bila ingin tak terbatas.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#e2e8f0]">
              <h3 className="text-base font-bold text-[#0f172a] mb-1">
                Ambang Grade Prestasi Berbahasa Arab
              </h3>
              <p className="text-xs text-[#475569] mb-4 leading-relaxed">
                Grade hanya diberikan jika peserta lulus (nilai ≥ passing grade). Nilai Jayyid (جيد) otomatis diberikan untuk peserta yang lulus namun di bawah ambang Jayyid Jiddan.
              </p>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Ambang Grade Mumtaz (ممتاز — Istimewa)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={gradeMumtazMin}
                    onChange={(e) => setGradeMumtazMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                  />
                  <p className="text-xs text-[#475569] mt-1">Bawaan: 90</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0f172a] mb-1">
                    Ambang Grade Jayyid Jiddan (جيد جداً — Baik Sekali)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={gradeJayyidJiddanMin}
                    onChange={(e) => setGradeJayyidJiddanMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                  />
                  <p className="text-xs text-[#475569] mt-1">Bawaan: 75 (harus lebih kecil dari Mumtaz)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={sedangSimpan}
              className="tombol-biru flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              <span>{sedangSimpan ? "Menyimpan..." : "Simpan Pengaturan"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
