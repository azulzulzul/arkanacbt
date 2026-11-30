import Link from "next/link";
import { ArrowLeft, BarChart3 } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import DasborHasilAdmin from "@/components/DasborHasilAdmin";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function AdminHasilPage() {
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin"],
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

      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-6">
        {/* Tombol Kembali & Navigasi Cepat */}
        <div className="flex items-center gap-2 text-sm text-[#475569]">
          <Link
            href="/admin"
            className="flex items-center gap-1 font-semibold text-[#2563eb] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Dasbor Admin
          </Link>
          <span>/</span>
          <span className="font-bold text-[#0f172a]">Hasil & Percobaan Ujian</span>
        </div>

        {/* Komponen Dasbor Hasil Admin */}
        <DasborHasilAdmin />
      </main>
    </div>
  );
}
