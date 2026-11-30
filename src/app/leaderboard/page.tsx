import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import LeaderboardPublik from "@/components/LeaderboardPublik";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const sesi = await dapatkanPenggunaSaatIni();
  const pengaturan = await ambilPengaturanSitus();

  const adminDb = buatKlienSupabaseAdmin();

  // Ambil daftar ujian yang statusnya 'terbit'
  const { data: daftarUjianRaw } = await adminDb
    .from("ujian")
    .select("id, judul")
    .eq("status", "terbit")
    .order("created_at", { ascending: false });

  const daftarUjian = (daftarUjianRaw || []) as Array<{ id: string; judul: string }>;

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#090d16] text-[#0f172a] dark:text-[#f1f5f9] transition-colors duration-200">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={sesi?.profil.nama_lengkap || null}
        peran={sesi?.profil.peran || "peserta"}
      />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href={sesi ? "/ujian" : "/"}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{sesi ? "Kembali ke Daftar Ujian" : "Kembali ke Beranda"}</span>
          </Link>
        </div>

        {/* Header Title */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                Papan Peringkat (Leaderboard)
              </h1>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                Peringkat prestasi peserta berdasarkan nilai terbaik dan kecepatan pengerjaan.
              </p>
            </div>
          </div>
        </div>

        {/* Konten Leaderboard */}
        <LeaderboardPublik daftarUjianAwal={daftarUjian} />
      </main>
    </div>
  );
}
