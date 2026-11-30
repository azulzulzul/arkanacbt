"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Link2, Unlink } from "lucide-react";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/client";
import type { Profil } from "@/types/database";

interface IdentitasRingkas {
  id: string;
  provider: string;
  email?: string;
}

export default function ProfilForm({
  profil,
  wajibLengkapi,
}: {
  profil: Profil;
  wajibLengkapi: boolean;
}) {
  const router = useRouter();
  const supabase = buatKlienSupabaseBrowser();

  const [nama, setNama] = useState(profil.nama_lengkap ?? "");
  const [wa, setWa] = useState(profil.nomor_whatsapp ?? "");
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const [identitas, setIdentitas] = useState<IdentitasRingkas[]>([]);
  const [memuatIdentitas, setMemuatIdentitas] = useState(true);

  useEffect(() => {
    async function muatIdentitas() {
      const { data } = await supabase.auth.getUserIdentities();
      if (data?.identities) {
        setIdentitas(
          data.identities.map((id) => ({
            id: id.identity_id,
            provider: id.provider,
            email: (id.identity_data?.email as string | undefined) ?? undefined,
          }))
        );
      }
      setMemuatIdentitas(false);
    }
    muatIdentitas();
  }, [supabase]);

  const adaEmail = identitas.some((i) => i.provider === "email");
  const googleId = identitas.find((i) => i.provider === "google");

  async function tanganiSimpan(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSukses(null);
    setMemuat(true);

    try {
      const res = await fetch("/api/profil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_lengkap: nama,
          nomor_whatsapp: wa,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan profil.");
        setMemuat(false);
        return;
      }

      setSukses("Profil berhasil disimpan.");
      setMemuat(false);
      router.refresh();

      if (wajibLengkapi) {
        router.push(profil.peran === "peserta" ? "/ujian" : "/admin");
      }
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setMemuat(false);
    }
  }

  async function tanganiTautkanGoogle() {
    setError(null);
    const siteUrl = window.location.origin;
    const { error: linkErr } = await supabase.auth.linkIdentity({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback?next=/profil`,
      },
    });
    if (linkErr) {
      if (linkErr.message.toLowerCase().includes("already")) {
        setError(
          "Akun Google tersebut sudah terhubung ke pengguna lain. Penautan ditolak untuk menjaga keamanan akun."
        );
      } else {
        setError(`Gagal menautkan Google: ${linkErr.message}`);
      }
    }
  }

  async function tanganiLepasGoogle() {
    if (!googleId) return;
    if (!adaEmail) {
      setError(
        "Tidak dapat melepas tautan Google karena Anda belum memiliki metode masuk email dan kata sandi yang aktif."
      );
      return;
    }

    setError(null);
    const { data: userIdentities } = await supabase.auth.getUserIdentities();
    const target = userIdentities?.identities.find(
      (i) => i.provider === "google"
    );
    if (!target) return;

    const { error: unlinkErr } = await supabase.auth.unlinkIdentity(target);
    if (unlinkErr) {
      setError(`Gagal melepas tautan Google: ${unlinkErr.message}`);
      return;
    }

    setIdentitas((prev) => prev.filter((i) => i.provider !== "google"));
    setSukses("Tautan Google berhasil dilepas dari akun Anda.");
  }

  const labelPeran =
    profil.peran === "admin"
      ? "Admin"
      : profil.peran === "editor_soal"
      ? "Editor Soal"
      : "Peserta";

  return (
    <div className="space-y-6">
      {wajibLengkapi && (
        <div className="flex items-start gap-2.5 rounded-xl border border-orange-200 bg-[#fff7ed] p-4 text-sm font-medium text-[#ea580c]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            Silakan lengkapi profil Anda terlebih dahulu sebelum melanjutkan.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-[#fef2f2] p-4 text-sm font-medium text-[#dc2626]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {sukses && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-green-200 bg-[#f0fdf4] p-4 text-sm font-medium text-[#15803d]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{sukses}</span>
        </div>
      )}

      <form onSubmit={tanganiSimpan} className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-4">
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Profil Pengguna</h1>
          <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60">
            Peran: {labelPeran}
          </span>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Alamat Email Akun
          </label>
          <input
            type="email"
            disabled
            value={profil.email}
            className="min-h-[48px] w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 px-4 py-2.5 text-base text-slate-500 dark:text-slate-400 cursor-not-allowed"
          />
        </div>

        <div>
          <label
            htmlFor="nama_lengkap"
            className="mb-1.5 block text-sm font-semibold text-[#0f172a]"
          >
            Nama Lengkap <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="nama_lengkap"
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="min-h-[48px] w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-4 py-2.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="nomor_whatsapp"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            Nomor WhatsApp{" "}
            {profil.peran === "peserta" ? (
              <span className="text-[#dc2626]">*</span>
            ) : (
              <span className="text-xs font-normal text-slate-400">
                (opsional untuk staf)
              </span>
            )}
          </label>
          <input
            id="nomor_whatsapp"
            type="tel"
            inputMode="tel"
            required={profil.peran === "peserta"}
            value={wa}
            onChange={(e) => setWa(e.target.value)}
            placeholder="Contoh: 081234567890"
            className="min-h-[48px] w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-4 py-2.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <button type="submit" disabled={memuat} className="tombol-utama w-full sm:w-auto !min-h-[46px]">
          {memuat ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>

      {/* Metode Masuk & Penautan Gmail */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl border border-slate-200/80 dark:border-slate-800">
        <h2 className="text-lg font-black text-slate-900 dark:text-white">
          Metode Masuk & Tautan Gmail
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Anda dapat menautkan akun Google / Gmail ke akun yang sama agar bisa
          masuk menggunakan kedua metode tanpa membuat akun baru.
        </p>

        {memuatIdentitas ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Memuat status metode masuk...</p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  Email & Kata Sandi
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{profil.email}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  adaEmail
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                }`}
              >
                {adaEmail ? "Aktif" : "Belum Aktif"}
              </span>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">Google / Gmail</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {googleId
                    ? `Terhubung (${googleId.email || "Akun Google"})`
                    : "Belum terhubung"}
                </p>
              </div>
              {googleId ? (
                <button
                  type="button"
                  onClick={tanganiLepasGoogle}
                  disabled={!adaEmail}
                  className="tombol-sekunder text-xs sm:text-sm !min-h-[42px]"
                >
                  <Unlink className="h-4 w-4" />
                  Lepas Tautan Google
                </button>
              ) : (
                <button
                  type="button"
                  onClick={tanganiTautkanGoogle}
                  className="tombol-sekunder text-xs sm:text-sm !min-h-[42px]"
                >
                  <Link2 className="h-4 w-4 text-[#2563eb]" />
                  Hubungkan Gmail
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
