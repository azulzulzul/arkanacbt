"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import RippleGrid from "./ui/RippleGrid";
import type { PeranPengguna } from "@/types/database";

interface AdminLayoutShellProps {
  namaSitus: string;
  namaPengguna: string | null;
  peran: PeranPengguna;
  email?: string | null;
  children: React.ReactNode;
}

export default function AdminLayoutShell({
  namaSitus,
  namaPengguna,
  peran,
  email,
  children,
}: AdminLayoutShellProps) {
  const [mobileTerbuka, setMobileTerbuka] = useState(false);
  const [adalahModeGelap, setAdalahModeGelap] = useState(false);

  useEffect(() => {
    const cekTema = () => {
      setAdalahModeGelap(document.documentElement.classList.contains("dark"));
    };
    cekTema();
    const observer = new MutationObserver(cekTema);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-dvh bg-[#f2f6fc] dark:bg-[#050914] text-slate-900 dark:text-slate-100 transition-colors duration-200 relative overflow-x-clip">
      {/* Lapisan RippleGrid + Ambient Mesh (Fixed ke viewport agar konsisten di Light & Dark Mode) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <RippleGrid
          color={adalahModeGelap ? "#60a5fa" : "#2563eb"}
          variant="lines"
          cellSize={44}
          lineWidth={1}
          glow={0.5}
          rippleStrength={0.8}
          autoRipple="center"
          rippleInterval={3.2}
          fade={0.35}
          opacity={adalahModeGelap ? 0.48 : 0.35}
          lightMode={!adalahModeGelap}
          mouseInteraction={true}
          clickRipple={true}
        />

        {/* Mesh Pastel Lembut (Light Mode) */}
        <div className="dark:hidden absolute -top-24 left-1/5 h-[380px] w-[380px] rounded-full bg-sky-200/50 blur-[110px]" />
        <div className="dark:hidden absolute top-1/3 -right-16 h-[340px] w-[340px] rounded-full bg-blue-200/40 blur-[110px]" />

        {/* Ambient Glow (Dark Mode) */}
        <div className="hidden dark:block absolute -top-24 left-1/5 h-[420px] w-[420px] rounded-full bg-blue-500/20 blur-[120px]" />
        <div className="hidden dark:block absolute top-1/3 -right-16 h-[360px] w-[360px] rounded-full bg-cyan-500/12 blur-[120px]" />
        <div className="hidden dark:block absolute bottom-0 left-1/4 h-[380px] w-[380px] rounded-full bg-indigo-500/18 blur-[130px]" />
      </div>

      {/* Sidebar Navigasi Admin */}
      <AdminSidebar
        namaSitus={namaSitus}
        namaPengguna={namaPengguna}
        peran={peran}
        email={email}
        mobileTerbuka={mobileTerbuka}
        onTutupMobile={() => setMobileTerbuka(false)}
      />

      {/* Area Konten Utama */}
      <div className="relative z-[1] lg:pl-64 flex flex-col min-h-dvh transition-all duration-200">
        <AdminTopbar
          namaSitus={namaSitus}
          onBukaMobile={() => setMobileTerbuka(true)}
        />
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
