import { notFound } from "next/navigation";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import PersiapanUjian from "@/components/PersiapanUjian";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import type { Ujian } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PersiapanUjianPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profil } = await wajibLogin({ wajibProfilLengkap: true });
  const pengaturan = await ambilPengaturanSitus();

  const adminDb = buatKlienSupabaseAdmin();
  const { data: ujianData, error } = await adminDb
    .from("ujian")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !ujianData) {
    notFound();
  }

  const ujian = ujianData as Ujian;

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
        <PersiapanUjian
          ujian={ujian}
          namaPeserta={profil.nama_lengkap || "Peserta"}
          emailPeserta={profil.email}
        />
      </main>
    </div>
  );
}
