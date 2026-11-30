"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/client";

type ModeForm = "masuk" | "daftar" | "lupa";

export default function LoginForm({ namaSitus }: { namaSitus: string }) {
  const router = useRouter();
  const supabase = buatKlienSupabaseBrowser();

  const [mode, setMode] = useState<ModeForm>("masuk");
  const [email, setEmail] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [konfirmasiSandi, setKonfirmasiSandi] = useState("");
  const [tampilSandi, setTampilSandi] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "";

  async function tanganiGoogle() {
    setPesanError(null);
    setMemuat(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback`,
      },
    });
    if (error) {
      setPesanError("Gagal memulai masuk dengan Google. Silakan coba lagi.");
      setMemuat(false);
    }
  }

  async function tanganiSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPesanError(null);
    setPesanSukses(null);

    const emailBersih = email.trim().toLowerCase();
    if (!emailBersih) {
      setPesanError("Alamat email wajib diisi.");
      return;
    }

    setMemuat(true);

    try {
      if (mode === "masuk") {
        const { error } = await supabase.auth.signInWithPassword({
          email: emailBersih,
          password: kataSandi,
        });
        if (error) {
          setPesanError(
            "Email atau kata sandi tidak sesuai. Periksa kembali atau gunakan Google."
          );
          setMemuat(false);
          return;
        }
        router.push("/ujian");
        router.refresh();
      } else if (mode === "daftar") {
        if (kataSandi.length < 6) {
          setPesanError("Kata sandi minimal 6 karakter.");
          setMemuat(false);
          return;
        }
        if (kataSandi !== konfirmasiSandi) {
          setPesanError("Konfirmasi kata sandi tidak cocok.");
          setMemuat(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: emailBersih,
          password: kataSandi,
          options: {
            emailRedirectTo: `${siteUrl}/auth/callback`,
          },
        });
        if (error) {
          if (error.message.toLowerCase().includes("already registered")) {
            setPesanError(
              "Email ini sudah terdaftar. Silakan masuk dengan kata sandi atau Google."
            );
          } else {
            setPesanError(`Pendaftaran gagal: ${error.message}`);
          }
          setMemuat(false);
          return;
        }
        if (data.session) {
          router.push("/profil?lengkapi=1");
          router.refresh();
        } else {
          setPesanSukses(
            "Pendaftaran berhasil. Silakan periksa kotak masuk email Anda untuk tautan verifikasi."
          );
          setMemuat(false);
        }
      } else if (mode === "lupa") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          emailBersih,
          {
            redirectTo: `${siteUrl}/auth/callback?next=/atur-ulang-kata-sandi`,
          }
        );
        if (error) {
          setPesanError("Gagal mengirim email pemulihan kata sandi.");
          setMemuat(false);
          return;
        }
        setPesanSukses(
          "Tautan atur ulang kata sandi telah dikirim ke email Anda jika akun terdaftar."
        );
        setMemuat(false);
      }
    } catch {
      setPesanError("Terjadi gangguan koneksi. Silakan coba lagi.");
      setMemuat(false);
    }
  }

  return (
    <div className="kartu-putih w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 text-center">
        <span className="inline-block rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#1d4ed8]">
          {namaSitus}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#0f172a]">
          {mode === "masuk" && "Masuk ke Akun"}
          {mode === "daftar" && "Daftar Akun Peserta"}
          {mode === "lupa" && "Lupa Kata Sandi"}
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          {mode === "masuk" &&
            "Gunakan email dan kata sandi atau akun Google Anda."}
          {mode === "daftar" &&
            "Buat akun baru untuk mulai mengikuti latihan dan ulangan."}
          {mode === "lupa" &&
            "Masukkan email Anda untuk menerima tautan atur ulang kata sandi."}
        </p>
      </div>

      {pesanError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-[#fef2f2] p-3.5 text-sm font-medium text-[#dc2626]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{pesanError}</span>
        </div>
      )}

      {pesanSukses && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-green-200 bg-[#f0fdf4] p-3.5 text-sm font-medium text-[#15803d]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{pesanSukses}</span>
        </div>
      )}

      {mode !== "lupa" && (
        <>
          <button
            type="button"
            onClick={tanganiGoogle}
            disabled={memuat}
            className="tombol-sekunder w-full"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Masuk dengan Google
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e2e8f0]" />
            <span className="text-xs font-medium text-[#64748b]">
              atau dengan email
            </span>
            <div className="h-px flex-1 bg-[#e2e8f0]" />
          </div>
        </>
      )}

      <form onSubmit={tanganiSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-semibold text-[#0f172a]"
          >
            Alamat Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-[#64748b]" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
              className="min-h-[48px] w-full rounded-xl border border-[#cbd5e1] bg-white py-2.5 pr-4 pl-11 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>

        {mode !== "lupa" && (
          <div>
            <label
              htmlFor="kata-sandi"
              className="mb-1.5 block text-sm font-semibold text-[#0f172a]"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-[#64748b]" />
              <input
                id="kata-sandi"
                type={tampilSandi ? "text" : "password"}
                required
                autoComplete={
                  mode === "masuk" ? "current-password" : "new-password"
                }
                value={kataSandi}
                onChange={(e) => setKataSandi(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="min-h-[48px] w-full rounded-xl border border-[#cbd5e1] bg-white py-2.5 pr-12 pl-11 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <button
                type="button"
                onClick={() => setTampilSandi(!tampilSandi)}
                aria-label={
                  tampilSandi ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                className="absolute top-2.5 right-2.5 rounded-lg p-1.5 text-[#475569] hover:bg-slate-100"
              >
                {tampilSandi ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        )}

        {mode === "daftar" && (
          <div>
            <label
              htmlFor="konfirmasi-sandi"
              className="mb-1.5 block text-sm font-semibold text-[#0f172a]"
            >
              Ulangi Kata Sandi
            </label>
            <input
              id="konfirmasi-sandi"
              type={tampilSandi ? "text" : "password"}
              required
              autoComplete="new-password"
              value={konfirmasiSandi}
              onChange={(e) => setKonfirmasiSandi(e.target.value)}
              placeholder="Ketik ulang kata sandi"
              className="min-h-[48px] w-full rounded-xl border border-[#cbd5e1] bg-white px-4 py-2.5 text-base text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={memuat}
          className="tombol-utama w-full"
        >
          {memuat
            ? "Memproses..."
            : mode === "masuk"
            ? "Masuk"
            : mode === "daftar"
            ? "Daftar Sekarang"
            : "Kirim Tautan Pemulihan"}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm text-[#475569]">
        {mode === "masuk" && (
          <>
            <p>
              Belum punya akun?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("daftar");
                  setPesanError(null);
                  setPesanSukses(null);
                }}
                className="font-semibold text-[#2563eb] hover:underline"
              >
                Daftar Peserta
              </button>
            </p>
            <p>
              <button
                type="button"
                onClick={() => {
                  setMode("lupa");
                  setPesanError(null);
                  setPesanSukses(null);
                }}
                className="font-medium text-[#2563eb] hover:underline"
              >
                Lupa kata sandi?
              </button>
            </p>
          </>
        )}

        {(mode === "daftar" || mode === "lupa") && (
          <p>
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("masuk");
                setPesanError(null);
                setPesanSukses(null);
              }}
              className="font-semibold text-[#2563eb] hover:underline"
            >
              Kembali ke Masuk
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
