import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import LeaderboardAdmin from "@/components/LeaderboardAdmin";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminLeaderboardPage() {
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin", "editor_soal"],
    wajibProfilLengkap: true,
  });

  const pengaturan = await ambilPengaturanSitus();

  const adminDb = buatKlienSupabaseAdmin();
  const { data: daftarUjianRaw } = await adminDb
    .from("ujian")
    .select("id, judul")
    .eq("status", "terbit")
    .order("created_at", { ascending: false });

  const daftarUjian = (daftarUjianRaw || []) as Array<{ id: string; judul: string }>;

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
            Papan Peringkat Peserta
          </h1>
          <p className="mt-1 text-base text-[#475569]">
            Pantau peringkat mingguan dan bulanan peserta dengan data lengkap nama, skor, durasi pengerjaan, dan tingkat kelulusan.
          </p>
        </div>

        <LeaderboardAdmin daftarUjianAwal={daftarUjian} />
      </main>
    </div>
  );
}
