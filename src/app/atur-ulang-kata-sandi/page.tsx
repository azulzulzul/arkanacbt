"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/client";

export default function AturUlangKataSandiPage() {
  const router = useRouter();

  const [sandiBaru, setSandiBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sukses, setSukses] = useState(false);

  async function tanganiSimpan(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (sandiBaru.length < 6) {
      setError("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (sandiBaru !== konfirmasi) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setMemuat(true);
    const supabase = buatKlienSupabaseBrowser();
    const { error: updateErr } = await supabase.auth.updateUser({
      password: sandiBaru,
    });

    if (updateErr) {
      setError("Gagal memperbarui kata sandi. Tautan mungkin sudah kedaluwarsa.");
      setMemuat(false);
      return;
    }

    setSukses(true);
    setMemuat(false);
    setTimeout(() => {
      router.push("/ujian");
    }, 1500);
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#f4f7fb] px-4 py-8">
      <div className="kartu-putih w-full max-w-md p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#0f172a]">
          Atur Ulang Kata Sandi
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Masukkan kata sandi baru untuk akun Anda.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-[#fef2f2] p-3 text-sm text-[#dc2626]">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {sukses && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-[#f0fdf4] p-3 text-sm text-[#15803d]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <span>Kata sandi berhasil diperbarui. Mengalihkan...</span>
          </div>
        )}

        <form onSubmit={tanganiSimpan} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="sandi-baru"
              className="mb-1.5 block text-sm font-semibold text-[#0f172a]"
            >
              Kata Sandi Baru
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-[#64748b]" />
              <input
                id="sandi-baru"
                type="password"
                required
                value={sandiBaru}
                onChange={(e) => setSandiBaru(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="min-h-[48px] w-full rounded-xl border border-[#cbd5e1] bg-white py-2.5 pr-4 pl-11 text-base focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="konfirmasi"
              className="mb-1.5 block text-sm font-semibold text-[#0f172a]"
            >
              Ulangi Kata Sandi Baru
            </label>
            <input
              id="konfirmasi"
              type="password"
              required
              value={konfirmasi}
              onChange={(e) => setKonfirmasi(e.target.value)}
              placeholder="Ketik ulang kata sandi baru"
              className="min-h-[48px] w-full rounded-xl border border-[#cbd5e1] bg-white px-4 py-2.5 text-base focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <button
            type="submit"
            disabled={memuat || sukses}
            className="tombol-utama w-full"
          >
            {memuat ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      </div>
    </div>
  );
}
