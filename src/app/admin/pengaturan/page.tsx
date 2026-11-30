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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Pengaturan Situs & Preferensi
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
          Atur identitas aplikasi, ambang grade predikat Arab (Mumtaz, Jayyid Jiddan, Jayyid), dan preferensi akun.
        </p>
      </div>

      <PengaturanSitusForm profilAwal={profil} pengaturanAwal={pengaturan} />
    </div>
  );
}
