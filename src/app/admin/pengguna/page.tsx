import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import KelolaPengguna from "@/components/KelolaPengguna";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function AdminPenggunaPage() {
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin"], // HANYA ADMIN
    wajibProfilLengkap: true,
  });

  const pengaturan = await ambilPengaturanSitus();

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Dasbor Admin</span>
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
            Kelola Pengguna dan Peran
          </h1>
          <p className="mt-1 text-base text-[#475569]">
            Tetapkan Admin dan Editor Soal berdasarkan email, kelola staf, serta pantau seluruh peserta.
          </p>
        </div>

        <KelolaPengguna adminEmail={profil.email} />
      </main>
    </div>
  );
}
