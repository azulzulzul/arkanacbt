import Link from "next/link";
import {
  BookOpen,
  Award,
  Users,
  Settings,
  BarChart3,
  Trophy,
} from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin", "editor_soal"],
    wajibProfilLengkap: true,
  });
  const pengaturan = await ambilPengaturanSitus();
  const adalahAdmin = profil.peran === "admin";

  const kartuMenu = [
    {
      href: "/admin/ujian",
      judul: "Ujian & Bank Soal",
      deskripsi: "Buat ujian, atur jadwal, tulis soal, atau impor Excel/CSV.",
      ikon: BookOpen,
      tampil: true,
    },
    {
      href: "/admin/hasil",
      judul: "Hasil & Percobaan",
      deskripsi: "Pantau nilai, log pelanggaran, anulir nilai, dan ekspor CSV.",
      ikon: BarChart3,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/leaderboard",
      judul: "Papan Peringkat",
      deskripsi: "Lihat peringkat mingguan dan bulanan seluruh peserta.",
      ikon: Trophy,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/sertifikat",
      judul: "Template Sertifikat",
      deskripsi:
        "Atur gambar latar, font khusus, dan tata letak elemen sertifikat.",
      ikon: Award,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/pengguna",
      judul: "Pengguna & Peran",
      deskripsi: "Tambah Admin atau Editor Soal serta kelola daftar peserta.",
      ikon: Users,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/pengaturan",
      judul: "Pengaturan Situs",
      deskripsi:
        "Ubah nama situs, mode beranda, landing page, dan tautan Gmail.",
      ikon: Settings,
      tampil: adalahAdmin,
    },
  ].filter((m) => m.tampil);

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <div className="kartu-putih p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-[#0f172a] sm:text-2xl">
                Dasbor {adalahAdmin ? "Admin" : "Editor Soal"}
              </h1>
              <p className="mt-1 text-base text-[#334155]">
                Selamat datang, {profil.nama_lengkap || profil.email}.
              </p>
            </div>
            <span className="rounded-full bg-[#eff6ff] px-3 py-1 text-sm font-semibold text-[#1d4ed8]">
              Peran: {adalahAdmin ? "Admin" : "Editor Soal"}
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kartuMenu.map((item) => {
            const Ikon = item.ikon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="kartu-putih p-5 transition-colors hover:border-[#93c5fd] hover:bg-[#eff6ff]/40"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
                    <Ikon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#0f172a]">
                    {item.judul}
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {item.deskripsi}
                </p>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
