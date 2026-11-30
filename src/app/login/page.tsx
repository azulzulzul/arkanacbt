import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const pengguna = await dapatkanPenggunaSaatIni();
  if (pengguna) {
    if (
      pengguna.profil.peran === "admin" ||
      pengguna.profil.peran === "editor_soal"
    ) {
      redirect("/admin");
    }
    redirect("/ujian");
  }

  const pengaturan = await ambilPengaturanSitus();

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#eef1f6] dark:bg-slate-950 px-4 py-6 sm:p-8">
      <LoginForm namaSitus={pengaturan.nama_situs} />
    </div>
  );
}
