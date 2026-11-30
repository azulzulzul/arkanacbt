import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import KelolaBankSoal from "@/components/KelolaBankSoal";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function AdminKelolaSoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin", "editor_soal"],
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
            href="/admin/ujian"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Dasbor Ujian</span>
          </Link>
        </div>

        <KelolaBankSoal ujianId={id} />
      </main>
    </div>
  );
}
