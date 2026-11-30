"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Trophy,
  Award,
  Users,
  Settings,
  LogOut,
  GraduationCap,
  X,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { buatKlienSupabaseBrowser } from "@/lib/supabase/client";
import type { PeranPengguna } from "@/types/database";

interface AdminSidebarProps {
  namaSitus: string;
  namaPengguna: string | null;
  peran: PeranPengguna;
  email?: string | null;
  mobileTerbuka: boolean;
  onTutupMobile: () => void;
}

export default function AdminSidebar({
  namaSitus,
  namaPengguna,
  peran,
  email,
  mobileTerbuka,
  onTutupMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = buatKlienSupabaseBrowser();
  const adalahAdmin = peran === "admin";

  async function tanganiKeluar() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const inisialPengguna =
    (namaPengguna || "A")
      .trim()
      .split(" ")
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "A";

  const semuaMenu = [
    {
      href: "/admin",
      label: "Dasbor Utama",
      ikon: LayoutDashboard,
      tepat: true,
      tampil: true,
    },
    {
      href: "/admin/ujian",
      label: "Ujian & Bank Soal",
      ikon: BookOpen,
      tepat: false,
      tampil: true,
    },
    {
      href: "/admin/hasil",
      label: "Hasil & Percobaan",
      ikon: BarChart3,
      tepat: false,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/leaderboard",
      label: "Papan Peringkat",
      ikon: Trophy,
      tepat: false,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/sertifikat",
      label: "Template Sertifikat",
      ikon: Award,
      tepat: false,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/pengguna",
      label: "Pengguna & Peran",
      ikon: Users,
      tepat: false,
      tampil: adalahAdmin,
    },
    {
      href: "/admin/pengaturan",
      label: "Pengaturan Situs",
      ikon: Settings,
      tepat: false,
      tampil: adalahAdmin,
    },
  ];

  const daftarMenu = semuaMenu.filter((m) => m.tampil);

  const renderKontenNav = (tutupSaatKlik: boolean) => (
    <div className="flex h-full flex-col justify-between overflow-y-auto p-4 select-none">
      <div className="space-y-6">
        {/* Logo & Identitas */}
        <div className="flex items-center justify-between px-2">
          <Link
            href="/admin"
            onClick={() => tutupSaatKlik && onTutupMobile()}
            className="group flex items-center gap-3 transition-opacity hover:opacity-90"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-700 to-blue-500 text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                {namaSitus}
              </span>
              <div className="flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {adalahAdmin ? "Admin Panel" : "Editor Soal"}
                </span>
              </div>
            </div>
          </Link>

          {tutupSaatKlik && (
            <button
              type="button"
              onClick={onTutupMobile}
              aria-label="Tutup menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Menu Navigasi Modul */}
        <div className="space-y-1">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Modul Manajemen
          </p>
          <nav className="space-y-1">
            {daftarMenu.map((item) => {
              const aktif = item.tepat
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + "/");
              const Ikon = item.ikon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => tutupSaatKlik && onTutupMobile()}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all duration-200 ${
                    aktif
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Ikon
                    className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                      aktif
                        ? "text-white"
                        : "text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Tautan Portal Peserta */}
        <div className="pt-2">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Akses Cepat
          </p>
          <Link
            href="/ujian"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
          >
            <div className="flex items-center gap-3">
              <ExternalLink className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              <span>Portal Peserta</span>
            </div>
            <span className="rounded-md bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              Baru
            </span>
          </Link>
        </div>
      </div>

      {/* Profil Admin & Tombol Keluar di Bawah */}
      <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xs font-bold text-white shadow-xs">
            {inisialPengguna}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {namaPengguna || "Pengguna"}
            </p>
            <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
              {email || (adalahAdmin ? "Administrator" : "Editor Soal")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={tanganiKeluar}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Keluar dari Akun</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Permanent Desktop Sidebar */}
      <aside
        aria-label="Navigasi Utama Admin"
        className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-slate-200/75 dark:border-white/[0.08] bg-white/65 dark:bg-[#090e1c]/55 backdrop-blur-md backdrop-saturate-150 shadow-sm"
      >
        {renderKontenNav(false)}
      </aside>

      {/* 2. Responsive Mobile Drawer with Overlay */}
      {mobileTerbuka && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop Blur */}
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs transition-opacity duration-300"
            onClick={onTutupMobile}
            aria-hidden="true"
          />

          {/* Drawer Slide-in Panel */}
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white/90 dark:bg-[#090e1c]/90 backdrop-blur-xl shadow-2xl z-50 flex flex-col border-r border-slate-200 dark:border-white/[0.1] animate-in slide-in-from-left duration-300">
            {renderKontenNav(true)}
          </div>
        </div>
      )}
    </>
  );
}
