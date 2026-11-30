import { redirect } from "next/navigation";
import Link from "next/link";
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
    <div className="min-h-dvh flex flex-col items-center justify-center bg-[#f4f7fb] px-4 py-8">
      <LoginForm namaSitus={pengaturan.nama_situs} />
      <p className="mt-6 text-sm text-[#475569]">
        <Link href="/" className="font-medium text-[#2563eb] hover:underline">
          Kembali ke Beranda
        </Link>
      </p>
    </div>
  );
}
