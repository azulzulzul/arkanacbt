"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Sparkles } from "lucide-react";

const KUNCI_CACHE_STATUS = "arkana_juz30_aktif_cache";

export default function TombolJuz30Melayang({
  aktifDariServer,
}: {
  aktifDariServer?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const pillRef = useRef<HTMLDivElement | null>(null);
  const [pillTerbuka, setPillTerbuka] = useState(false);
  const [aktif, setAktif] = useState<boolean>(aktifDariServer ?? false);

  useEffect(() => {
    if (aktifDariServer !== undefined) {
      setAktif(aktifDariServer);
      try {
        sessionStorage.setItem(KUNCI_CACHE_STATUS, aktifDariServer ? "1" : "0");
      } catch {
        // Abaikan
      }
      return;
    }

    // Jika tidak di-pass dari server, cek cache sessionStorage dulu lalu verifikasi ringan via API
    try {
      const cached = sessionStorage.getItem(KUNCI_CACHE_STATUS);
      if (cached === "1") setAktif(true);
    } catch {
      // Abaikan
    }

    let dibatalkan = false;
    fetch("/api/juz30/progres", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (dibatalkan || !d) return;
        const status = Boolean(d.tersedia && d.aktif);
        setAktif(status);
        try {
          sessionStorage.setItem(KUNCI_CACHE_STATUS, status ? "1" : "0");
        } catch {
          // Abaikan
        }
      })
      .catch(() => {
        // Graceful Migration Guard: diam jika gagal
      });
    return () => {
      dibatalkan = true;
    };
  }, [aktifDariServer]);

  // Tutup pill ekspansi mobile saat tap di luar
  useEffect(() => {
    if (!pillTerbuka) return;
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (pillRef.current && !pillRef.current.contains(e.target as Node)) {
        setPillTerbuka(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
    };
  }, [pillTerbuka]);

  // Auto-hide saat di rute /hafalan atau di tengah ujian aktif (/ujian/[id]/mulai)
  if (
    !aktif ||
    pathname === "/hafalan" ||
    pathname.startsWith("/hafalan/") ||
    pathname.includes("/mulai")
  ) {
    return null;
  }

  return (
    <div ref={pillRef}>
      {/* Mobile (< lg): 2-tap compact (44px) agar tidak menutupi konten */}
      <motion.button
        type="button"
        layout
        onClick={() => {
          if (!pillTerbuka) {
            setPillTerbuka(true);
            return;
          }
          setPillTerbuka(false);
          router.push("/hafalan");
        }}
        aria-label={pillTerbuka ? "Buka Hafalan Juz 30" : "Hafalan Juz 30"}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className="lg:hidden relative flex h-11 items-center gap-2 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-500 px-3 text-white shadow-[0_10px_24px_-6px_rgba(16,185,129,0.65)] ring-2 ring-white/85 dark:ring-slate-900/90 active:scale-95 transition-colors cursor-pointer"
      >
        <BookOpen className="h-4 w-4 shrink-0" />
        <AnimatePresence initial={false}>
          {pillTerbuka && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden whitespace-nowrap text-xs font-extrabold tracking-wide"
            >
              Hafalan Juz 30
            </motion.span>
          )}
        </AnimatePresence>
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-amber-950 ring-2 ring-white dark:ring-slate-900">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      </motion.button>

      {/* Desktop (>= lg): 1 klik langsung ke /hafalan */}
      <button
        type="button"
        onClick={() => router.push("/hafalan")}
        aria-label="Hafalan Juz 30"
        className="hidden lg:flex group relative h-11 items-center gap-2 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-500 px-4 text-white shadow-[0_10px_24px_-6px_rgba(16,185,129,0.6)] ring-2 ring-white/85 dark:ring-slate-900/90 hover:from-emerald-500 hover:to-teal-400 active:scale-95 transition-all cursor-pointer"
      >
        <BookOpen className="h-4 w-4 shrink-0" />
        <span className="text-xs font-extrabold tracking-wide whitespace-nowrap">
          Hafalan Juz 30
        </span>
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-amber-950">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      </button>
    </div>
  );
}
