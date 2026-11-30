"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, User } from "lucide-react";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/client";
import type { PeranPengguna } from "@/types/database";

interface NavbarAplikasiProps {
  namaSitus: string;
  namaPengguna: string | null;
  peran: PeranPengguna;
}

export default function NavbarAplikasi({
  namaSitus,
  namaPengguna,
  peran,
}: NavbarAplikasiProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = buatKlienSupabaseBrowser();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  const menuPeserta = [
    { href: "/ujian", label: "Daftar Ujian" },
    { href: "/riwayat", label: "Riwayat & Sertifikat" },
    { href: "/leaderboard", label: "Papan Peringkat" },
    { href: "/profil", label: "Profil" },
  ];

  const menuEditor = [
    { href: "/admin", label: "Dasbor" },
    { href: "/admin/ujian", label: "Ujian & Soal" },
    { href: "/profil", label: "Profil" },
  ];

  const menuAdmin = [
    { href: "/admin", label: "Dasbor" },
    { href: "/admin/ujian", label: "Ujian & Soal" },
    { href: "/admin/hasil", label: "Hasil" },
    { href: "/admin/leaderboard", label: "Peringkat" },
    { href: "/admin/sertifikat", label: "Sertifikat" },
    { href: "/admin/pengguna", label: "Pengguna" },
    { href: "/admin/pengaturan", label: "Pengaturan" },
  ];

  const daftarMenu =
    peran === "admin"
      ? menuAdmin
      : peran === "editor_soal"
      ? menuEditor
      : menuPeserta;

  async function tanganiKeluar() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-blue-900/10 bg-[#1e3a8a] text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href={peran === "peserta" ? "/ujian" : "/admin"}
          className="text-lg font-bold tracking-tight"
        >
          {namaSitus}
        </Link>

        {/* Navigasi Desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          {daftarMenu.map((item) => {
            const aktif =
              pathname === item.href ||
              (item.href !== "/admin" &&
                item.href !== "/ujian" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  aktif
                    ? "bg-white/20 text-white"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={tanganiKeluar}
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </nav>

        {/* Tombol Menu HP */}
        <button
          type="button"
          onClick={() => setMenuTerbuka(!menuTerbuka)}
          aria-label={menuTerbuka ? "Tutup menu" : "Buka menu"}
          className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10 md:hidden"
        >
          {menuTerbuka ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Laci Menu HP */}
      {menuTerbuka && (
        <div className="border-t border-white/10 bg-[#1e3a8a] px-4 py-3 md:hidden">
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm">
            <User className="h-4 w-4 shrink-0" />
            <span className="truncate font-medium">
              {namaPengguna || "Pengguna"}
            </span>
          </div>
          <nav className="flex flex-col gap-1">
            {daftarMenu.map((item) => {
              const aktif = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuTerbuka(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium ${
                    aktif
                      ? "bg-white/20 text-white"
                      : "text-blue-100 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={tanganiKeluar}
              className="mt-2 flex min-h-[44px] items-center gap-2 rounded-lg bg-white/10 px-3 text-left text-base font-medium text-white hover:bg-white/20"
            >
              <LogOut className="h-5 w-5" />
              Keluar
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
