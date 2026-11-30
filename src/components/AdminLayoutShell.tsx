"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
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

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#090d16] text-[#0f172a] dark:text-[#f1f5f9] transition-colors duration-200">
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
      <div className="lg:pl-64 flex flex-col min-h-screen transition-all duration-200">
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
