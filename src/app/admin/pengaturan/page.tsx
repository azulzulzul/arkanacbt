import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import PengaturanSitusForm from "@/components/PengaturanSitus";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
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
            Pengaturan Situs & Akun
          </h1>
          <p className="mt-1 text-base text-[#475569]">
            Tautkan akun Google untuk staf admin dan atur preferensi umum aplikasi.
          </p>
        </div>

        <PengaturanSitusForm profilAwal={profil} pengaturanAwal={pengaturan} />
      </main>
    </div>
  );
}
