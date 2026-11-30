import NavbarAplikasi from "@/components/NavbarAplikasi";
import ProfilForm from "@/components/ProfilForm";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function ProfilPage({
  searchParams,
}: {
  searchParams: Promise<{ lengkapi?: string }>;
}) {
  const { profil } = await wajibLogin();
  const pengaturan = await ambilPengaturanSitus();
  const params = await searchParams;

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <ProfilForm
          profil={profil}
          wajibLengkapi={params.lengkapi === "1"}
        />
      </main>
    </div>
  );
}
