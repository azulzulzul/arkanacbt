import Link from "next/link";
import { BookOpen, Clock, History, Trophy } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function DaftarUjianPage() {
  const { profil } = await wajibLogin({ wajibProfilLengkap: true });
  const pengaturan = await ambilPengaturanSitus();

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6">
        <div className="kartu-putih p-6">
          <h1 className="text-xl font-bold text-[#0f172a] sm:text-2xl">
            Halo, {profil.nama_lengkap || "Peserta"}
          </h1>
          <p className="mt-1 text-base text-[#334155]">
            Pilih ujian yang tersedia di bawah ini untuk mulai mengerjakan.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/riwayat" className="tombol-sekunder text-sm">
              <History className="h-4 w-4 text-[#2563eb]" />
              Riwayat & Sertifikat
            </Link>
            <Link href="/leaderboard" className="tombol-sekunder text-sm">
              <Trophy className="h-4 w-4 text-[#2563eb]" />
              Papan Peringkat
            </Link>
          </div>
        </div>

        <section className="kartu-putih p-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#2563eb]" />
            <h2 className="text-lg font-bold text-[#0f172a]">
              Daftar Ujian Tersedia
            </h2>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] p-6 text-center">
            <Clock className="mx-auto h-8 w-8 text-[#64748b]" />
            <p className="mt-2 font-semibold text-[#0f172a]">
              Belum ada ujian yang diterbitkan
            </p>
            <p className="mt-1 text-sm text-[#475569]">
              Modul pengelolaan ujian & pengerjaan soal akan hadir pada fase
              berikutnya.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
