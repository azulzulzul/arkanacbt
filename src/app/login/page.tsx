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
    <div className="min-h-dvh flex flex-col md:items-center md:justify-center bg-gradient-to-b from-white via-blue-50/50 to-indigo-50/60 md:bg-none md:bg-[#eef1f6] dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/50 md:dark:bg-slate-950 md:px-4 md:py-6 sm:md:p-8">
      <LoginForm namaSitus={pengaturan.nama_situs} />
    </div>
  );
}
