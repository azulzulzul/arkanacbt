"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionTemplate,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  CloudOff,
  Eye,
  FileSpreadsheet,
  Layers,
  Lock,
  PenLine,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Smartphone,
  Sparkles,
  Trophy,
  Wifi,
} from "lucide-react";
import SakelarTema from "@/components/SakelarTema";
import type { LandingSection, PengaturanSitus } from "@/types/database";

interface Props {
  pengaturan: PengaturanSitus;
  sections: LandingSection[];
  ujianPublik: Array<{ id: string; judul: string; deskripsi: string | null }>;
  sudahLogin: boolean;
}

/* ========================================================================== *
 *  KOMPONEN KARTU GLASSMORPHISM DENGAN CAHAYA SOROT KURSOR (SPOTLIGHT)       *
 * ========================================================================== */
function KartuGlassSpotlight({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${mouseX}px ${mouseY}px, rgba(37, 99, 235, 0.13), transparent 75%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden rounded-3xl backdrop-blur-2xl bg-white/55 dark:bg-slate-900/50 border border-white/75 dark:border-white/12 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_20px_50px_-15px_rgba(15,23,42,0.1)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_24px_60px_-15px_rgba(0,0,0,0.6)] transition-colors duration-300 ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: spotlightBg }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* ========================================================================== *
 *  KOMPONEN TEKS SCROLL-REVEAL KATA DEMI KATA (GAYA AWWWARDS)                *
 * ========================================================================== */
function KataScrollReveal({
  kata,
  progres,
  rentang,
  aksen = false,
}: {
  kata: string;
  progres: MotionValue<number>;
  rentang: [number, number];
  aksen?: boolean;
}) {
  const opacity = useTransform(progres, rentang, [0.16, 1]);
  const y = useTransform(progres, rentang, [8, 0]);

  return (
    <span className="relative mr-[0.34em] mb-[0.12em] inline-block">
      <motion.span
        style={{ opacity, y }}
        className={`inline-block transition-colors ${
          aksen
            ? "italic text-[#ea580c] dark:text-orange-400 font-semibold"
            : "text-slate-900 dark:text-white"
        }`}
      >
        {kata}
      </motion.span>
    </span>
  );
}

function ParagrafScrollReveal({ teks }: { teks: string }) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.9", "end 0.5"],
  });

  const daftarKata = teks.split(" ");

  return (
    <p
      ref={containerRef}
      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      className="flex flex-wrap text-2xl sm:text-[2rem] lg:text-[2.4rem] font-semibold leading-[1.52] tracking-[0.005em]"
    >
      {daftarKata.map((kata, i) => {
        const mulai = i / daftarKata.length;
        const akhir = mulai + 1 / daftarKata.length;
        const bersih = kata.toLowerCase().replace(/[^a-z']/g, "");
        const adalahAksen =
          bersih === "'jiping'" ||
          bersih === "kuping" ||
          bersih === "menguap" ||
          bersih === "catatan.";
        return (
          <KataScrollReveal
            key={`${kata}-${i}`}
            kata={kata}
            progres={scrollYProgress}
            rentang={[mulai, akhir]}
            aksen={adalahAksen}
          />
        );
      })}
    </p>
  );
}

/* ========================================================================== *
 *  DATA SIMULASI INTERAKTIF DI LANDING PAGE                                  *
 * ========================================================================== */
const SAMPEL_ANALISIS_KAJIAN = {
  fikih: {
    label: "Kajian Fikih Ibadah",
    peserta: 84,
    rataRata: 78,
    butir: [
      {
        kode: "Soal #04",
        materi: "Perbedaan Syarat Sah & Syarat Wajib Shalat",
        persen: 32,
        status: "Perlu Diulas Pekan Depan",
        warnaBar: "bg-[#ea580c]",
        warnaBadge:
          "bg-orange-500/15 text-[#c2410c] dark:text-orange-300 border-orange-500/30",
      },
      {
        kode: "Soal #09",
        materi: "Rincian Pembatal Wudhu yang Disepakati Ulama",
        persen: 58,
        status: "Cukup Dipahami",
        warnaBar: "bg-blue-600",
        warnaBadge:
          "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
      },
      {
        kode: "Soal #02",
        materi: "Hukum Air Musta'mal & Air Mutlak dalam Thaharah",
        persen: 91,
        status: "Mengakar Kuat",
        warnaBar: "bg-emerald-600",
        warnaBadge:
          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      },
    ],
  },
  aqidah: {
    label: "Kajian Ushul Aqidah",
    peserta: 96,
    rataRata: 82,
    butir: [
      {
        kode: "Soal #06",
        materi: "Konsekuensi Syarat diterimanya Amal Shalih",
        persen: 36,
        status: "Perlu Diulas Pekan Depan",
        warnaBar: "bg-[#ea580c]",
        warnaBadge:
          "bg-orange-500/15 text-[#c2410c] dark:text-orange-300 border-orange-500/30",
      },
      {
        kode: "Soal #03",
        materi: "Pembagian Tauhid & Contoh Penerapannya",
        persen: 74,
        status: "Dipahami Baik",
        warnaBar: "bg-blue-600",
        warnaBadge:
          "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
      },
      {
        kode: "Soal #01",
        materi: "Keutamaan Menuntut Ilmu Syar'i & Adab Majelis",
        persen: 95,
        status: "Mengakar Kuat",
        warnaBar: "bg-emerald-600",
        warnaBadge:
          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      },
    ],
  },
} as const;

const SAMPEL_OPSI_UJIAN = [
  {
    label: "A",
    teks: "Mencatat poin pokok (ushul) lalu mengulanginya sebelum kajian berikutnya",
  },
  {
    label: "B",
    teks: "Cukup mengandalkan ingatan sesaat selama duduk di majelis",
  },
  {
    label: "C",
    teks: "Menyimpan rekaman tanpa pernah dibuka atau dievaluasi kembali",
  },
];

/* ========================================================================== *
 *  KOMPONEN UTAMA LANDING PAGE STORYTELLING                                  *
 * ========================================================================== */
export default function LandingBawaan({
  pengaturan,
  ujianPublik,
  sudahLogin,
}: Props) {
  const tujuanUtama = sudahLogin ? "/ujian" : "/login";

  // State Navbar mengambang saat di-scroll
  const [terscroll, setTerscroll] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    setTerscroll(latest > 28);
  });

  // State Interaktif Bagian 01 (Analisis Soal)
  const [paketAnalisis, setPaketAnalisis] = useState<"fikih" | "aqidah">("fikih");

  // State Interaktif Bagian 03 (Simulasi Soal & Pinned Split-Story)
  const [faseAktif, setFaseAktif] = useState<"peserta" | "pengajar">("peserta");
  const [ukuranTeksDemo, setUkuranTeksDemo] = useState<"kecil" | "normal" | "besar">(
    "normal"
  );
  const [opsiTerpilih, setOpsiTerpilih] = useState<string>("A");
  const [baruTersimpan, setBaruTersimpan] = useState(false);

  // Scroll-Tracking untuk Hero Curtain Effect (Bagian 01 naik menutupi Hero)
  const heroWrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progresHero } = useScroll({
    target: heroWrapRef,
    offset: ["start start", "end start"],
  });
  const skalaHeroHalus = useSpring(
    useTransform(progresHero, [0, 0.7], [1, 0.9]),
    { stiffness: 120, damping: 24 }
  );
  const opasitasHero = useTransform(progresHero, [0, 0.55], [1, 0.18]);
  const gambarHeroY = useTransform(progresHero, [0, 0.7], ["0%", "14%"]);

  // Scroll-Tracking untuk Bagian 02 (Parallax Gambar Jiping)
  const jipingRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progresJiping } = useScroll({
    target: jipingRef,
    offset: ["start end", "end start"],
  });
  const jipingGambarY = useTransform(progresJiping, [0, 1], ["-12%", "12%"]);

  // Scroll-Tracking untuk Bagian 03 (Otomatis ganti fase saat di-scroll)
  const splitStoryRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progresSplit } = useScroll({
    target: splitStoryRef,
    offset: ["start center", "end center"],
  });
  useMotionValueEvent(progresSplit, "change", (v) => {
    if (v > 0.5 && faseAktif !== "pengajar") {
      setFaseAktif("pengajar");
    } else if (v <= 0.5 && faseAktif !== "peserta") {
      setFaseAktif("peserta");
    }
  });

  // Scroll-Tracking untuk Epilog Cinematic Parallax Outro
  const epilogRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresEpilog } = useScroll({
    target: epilogRef,
    offset: ["start end", "end start"],
  });
  const epilogParallaxY = useTransform(progresEpilog, [0, 1], ["-24%", "24%"]);
  const epilogParallaxScale = useTransform(progresEpilog, [0, 0.5, 1], [1.22, 1.12, 1.22]);

  const dataAnalisis = SAMPEL_ANALISIS_KAJIAN[paketAnalisis];

  function pilihOpsiDemo(label: string) {
    setOpsiTerpilih(label);
    setBaruTersimpan(true);
    setTimeout(() => setBaruTersimpan(false), 1400);
  }

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#f4f7fb] dark:bg-[#070b14] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white overflow-x-clip transition-colors duration-300">
      {/* ==================================================================== *
       *  LATAR ATMOSFERIK CAHAYA (AGAR GLASSMORPHISM BLURRY TERLIHAT HIDUP)   *
       * ==================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-36 -left-32 h-[30rem] w-[30rem] rounded-full bg-blue-500/20 dark:bg-blue-600/20 blur-[130px]" />
        <div className="absolute top-[28%] -right-36 h-[28rem] w-[28rem] rounded-full bg-indigo-500/15 dark:bg-indigo-500/18 blur-[135px]" />
        <div className="absolute top-[62%] left-[12%] h-[24rem] w-[24rem] rounded-full bg-orange-500/10 dark:bg-orange-600/12 blur-[130px]" />
        <div className="absolute -bottom-32 right-[18%] h-[26rem] w-[26rem] rounded-full bg-emerald-500/12 dark:bg-emerald-500/12 blur-[135px]" />
        {/* Grid arsitektural sangat tipis */}
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.16) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* ==================================================================== *
       *  FLOATING GLASSMORPHISM NAVBAR                                        *
       * ==================================================================== */}
      <header className="sticky top-3 z-50 px-3 sm:px-6 pt-1">
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-3.5 sm:px-5 py-2.5 transition-all duration-300 backdrop-blur-2xl border ${
            terscroll
              ? "bg-white/75 dark:bg-slate-900/75 border-white/80 dark:border-white/15 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.14)] dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.65)]"
              : "bg-white/50 dark:bg-slate-900/45 border-white/60 dark:border-white/10 shadow-xs"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 group min-w-0">
            {pengaturan.logo_url ? (
              <Image
                src={pengaturan.logo_url}
                alt={pengaturan.nama_situs}
                width={36}
                height={36}
                className="h-9 w-9 rounded-xl object-contain bg-white p-0.5 shadow-xs shrink-0"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#1e3a8a] to-[#2563eb] text-white font-black text-sm shadow-md shadow-blue-600/25 ring-1 ring-white/30 transition-transform duration-200 group-hover:scale-105">
                {pengaturan.nama_situs?.slice(0, 1).toUpperCase() || "A"}
              </div>
            )}
            <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white truncate">
              {pengaturan.nama_situs}
            </span>
          </Link>

          {/* Navigasi Babak Cerita (Desktop) */}
          <nav
            aria-label="Babak Cerita"
            className="hidden lg:flex items-center gap-1 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.04] p-1 border border-slate-200/60 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            <a
              href="#peta-pemahaman"
              className="rounded-lg px-3 py-1.5 hover:bg-white/80 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              01 Dampak
            </a>
            <a
              href="#jebakan-jiping"
              className="rounded-lg px-3 py-1.5 hover:bg-white/80 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              02 Masalah Jiping
            </a>
            <a
              href="#cara-kerja"
              className="rounded-lg px-3 py-1.5 hover:bg-white/80 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              03 Cara Kerja
            </a>
            <a
              href="#mulai"
              className="rounded-lg px-3 py-1.5 hover:bg-white/80 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              04 Mulai
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <SakelarTema ringkas />
            {pengaturan.leaderboard_publik && (
              <Link
                href="/leaderboard"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
              >
                <Trophy className="h-3.5 w-3.5 text-[#ea580c] dark:text-orange-400" />
                <span>Peringkat</span>
              </Link>
            )}
            <Link
              href={tujuanUtama}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-600/25 transition-all active:scale-95"
            >
              <span>{sudahLogin ? "Dasbor" : "Masuk"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* ================================================================== *
         *  PROLOG + BAGIAN 01 DALAM SHARED STICKY CONTAINER (CURTAIN EFFECT)  *
         * ================================================================== */}
        <div ref={heroWrapRef} className="relative">
          <motion.section
            style={{ scale: skalaHeroHalus, opacity: opasitasHero }}
            className="mx-auto max-w-6xl px-5 sm:px-8 pt-10 pb-20 sm:pt-20 sm:pb-32 sticky top-16 z-10 origin-top"
          >
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              {/* Kolom Kiri: Tipografi Editorial */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7 space-y-7 sm:space-y-8"
              >
                <div className="inline-flex items-center gap-2.5 rounded-full backdrop-blur-xl bg-white/70 dark:bg-white/[0.07] border border-blue-200/80 dark:border-white/15 px-4 py-1.5 shadow-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563eb]" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1e3a8a] dark:text-blue-300">
                    Evaluasi Kajian Intensif
                  </span>
                </div>

                <h1
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-[2.15rem] sm:text-5xl lg:text-[3.35rem] font-semibold leading-[1.24] tracking-[0.005em] text-slate-900 dark:text-white"
                >
                  Lebih dari Sekadar{" "}
                  <span className="italic text-[#ea580c] dark:text-orange-400">
                    &ldquo;Jiping&rdquo;
                  </span>
                  .{" "}
                  <span className="block mt-2 bg-gradient-to-r from-[#1e3a8a] via-[#2563eb] to-indigo-600 dark:from-white dark:via-blue-200 dark:to-blue-400 bg-clip-text text-transparent">
                    Ikat Faidah Ilmu dengan Muroja&apos;ah Terukur.
                  </span>
                </h1>

                <p className="max-w-xl text-base sm:text-[1.08rem] leading-[1.8] tracking-[0.01em] text-slate-600 dark:text-slate-300">
                  Platform ulangan online untuk mendampingi kajian rutin —
                  mendorong peserta aktif mencatat, memudahkan{" "}
                  <em className="not-italic font-semibold text-slate-800 dark:text-slate-100">
                    muroja&apos;ah
                  </em>
                  , dan membantu pengajar memetakan pemahaman jamaah secara
                  presisi.
                </p>

                {pengaturan.teks_sambutan && (
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 border-l-2 border-blue-500/60 pl-3">
                    {pengaturan.teks_sambutan}
                  </p>
                )}

                <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href={tujuanUtama}
                    className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#1e3a8a] via-[#2563eb] to-indigo-600 px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-xl shadow-blue-600/25 hover:shadow-blue-600/40 transition-all active:scale-[0.98]"
                  >
                    <span>Mulai Evaluasi</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>

                  <a
                    href="#peta-pemahaman"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl backdrop-blur-xl bg-white/65 dark:bg-white/[0.06] border border-white/80 dark:border-white/15 px-5 py-3 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-white/90 dark:hover:bg-white/12 shadow-xs transition-all"
                  >
                    <Sparkles className="h-4 w-4 text-[#2563eb] dark:text-blue-400" />
                    <span>Lihat Cara Kerjanya</span>
                  </a>

                  {pengaturan.leaderboard_publik && (
                    <Link
                      href="/leaderboard"
                      className="sm:hidden inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl backdrop-blur-xl bg-white/55 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      <Trophy className="h-4 w-4 text-[#ea580c]" />
                      <span>Lihat Papan Peringkat</span>
                    </Link>
                  )}
                </div>

                {/* Strip Metrik Tipis Editorial */}
                <div className="pt-3 grid grid-cols-3 gap-3 max-w-lg border-t border-slate-200/70 dark:border-white/10">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-[#2563eb] dark:text-blue-400">
                      Auto-Save
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Aman walau sinyal putus
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Analitik Bab
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Deteksi materi tersulit
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-[#ea580c] dark:text-orange-400">
                      Anti-Curang
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Acak soal &amp; audit tab
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Kolom Kanan: Frame Kaca Berlapis + Gambar Editorial LCP */}
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.75,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="lg:col-span-5 relative"
              >
                <div className="relative rounded-[2rem] p-2.5 sm:p-3 backdrop-blur-2xl bg-white/55 dark:bg-white/[0.06] border border-white/80 dark:border-white/15 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_30px_70px_-20px_rgba(15,23,42,0.25)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_30px_80px_-20px_rgba(0,0,0,0.8)]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.45rem] bg-slate-900">
                    <motion.div
                      style={{ y: gambarHeroY }}
                      className="relative h-[116%] w-full -top-[8%]"
                    >
                      <Image
                        src={
                          pengaturan.hero_gambar_url ||
                          "/landing/hero-majelis.jpg"
                        }
                        alt="Catatan kajian dan perangkat evaluasi digital modern"
                        fill
                        priority
                        fetchPriority="high"
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover"
                      />
                    </motion.div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

                    {/* Chip Kaca Melayang Kiri Atas */}
                    <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full backdrop-blur-xl bg-slate-950/55 border border-white/25 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg">
                      <PenLine className="h-3.5 w-3.5 text-orange-400" />
                      <span>Catat • Muroja&apos;ah • Uji</span>
                    </div>

                    {/* Kartu Kaca Melayang Bawah */}
                    <div className="absolute inset-x-3.5 bottom-3.5 rounded-2xl backdrop-blur-xl bg-white/18 dark:bg-slate-950/55 border border-white/30 p-3.5 text-white shadow-lg">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
                            Filosofi Menuntut Ilmu
                          </p>
                          <p className="text-xs sm:text-sm font-bold leading-snug text-white mt-0.5">
                            &ldquo;Ikatlah ilmu dengan tulisan &amp; penjagaan
                            muroja&apos;ah.&rdquo;
                          </p>
                        </div>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/25 border border-emerald-300/40 text-emerald-200">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.section>

        {/* ================================================================== *
         *  BAGIAN 01 — PETA PEMAHAMAN (CURTAIN GLASS NAIK MENUTUPI HERO)      *
         * ================================================================== */}
        <section
          id="peta-pemahaman"
          className="relative z-20 rounded-t-[2.25rem] sm:rounded-t-[3rem] backdrop-blur-3xl bg-white/80 dark:bg-[#0b1120]/90 border-t border-white/80 dark:border-white/15 shadow-[0_-24px_70px_-15px_rgba(15,23,42,0.2)] dark:shadow-[0_-30px_80px_-15px_rgba(0,0,0,0.85)] py-20 sm:py-32"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-12 sm:space-y-16">
            {/* Header Bagian 01 */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3.5 max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#2563eb] dark:text-blue-400">
                  <span>01 / Dampak Nyata</span>
                </span>
                <h2
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-2xl sm:text-4xl font-semibold tracking-[0.005em] text-slate-900 dark:text-white leading-[1.28]"
                >
                  Tahu Kompetensi Peserta, Tepat Sasaran Mengulang Materi.
                </h2>
              </div>
              <p className="text-sm sm:text-base leading-[1.8] text-slate-600 dark:text-slate-300 max-w-md">
                Begitu evaluasi selesai, baik pengajar maupun peserta langsung
                memperoleh gambaran jernih—tanpa rekap manual berjam-jam.
              </p>
            </div>

            {/* Bento Grid 2 Kartu Utama */}
            <div className="grid gap-8 lg:grid-cols-12">
              {/* KARTU KIRI (7 Kolom): Untuk Pengajar — Analisis Butir Soal Interaktif */}
              <KartuGlassSpotlight className="lg:col-span-7 p-6 sm:p-9">
                <div className="flex flex-col h-full justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 border border-blue-500/20 px-3 py-1.5 text-xs font-bold text-[#1e3a8a] dark:text-blue-300">
                        <BarChart3 className="h-4 w-4 text-[#2563eb] dark:text-blue-400" />
                        <span>Untuk Pengajar • Analisis Butir Soal</span>
                      </div>

                      {/* Switcher Interaktif Contoh Kajian */}
                      <div className="inline-flex rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.06] p-1 border border-slate-200/70 dark:border-white/10 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setPaketAnalisis("fikih")}
                          className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                            paketAnalisis === "fikih"
                              ? "bg-white dark:bg-blue-600 text-blue-700 dark:text-white shadow-xs"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          Fikih Ibadah
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaketAnalisis("aqidah")}
                          className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                            paketAnalisis === "aqidah"
                              ? "bg-white dark:bg-blue-600 text-blue-700 dark:text-white shadow-xs"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          Ushul Aqidah
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        Peta Materi yang Belum Dipahami Jamaah
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        Sistem mengurutkan otomatis butir soal dari persentase
                        benar terendah agar ustadz tahu poin mana yang perlu
                        ditegaskan kembali.
                      </p>
                    </div>

                    {/* Panel Mockup Hidup Analisis Soal */}
                    <div className="rounded-2xl backdrop-blur-xl bg-white/75 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 p-4 space-y-3.5 shadow-inner">
                      <div className="flex items-center justify-between text-xs border-b border-slate-200/70 dark:border-white/10 pb-2.5">
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {dataAnalisis.label}
                        </span>
                        <span className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {dataAnalisis.peserta} Peserta • Rata-rata{" "}
                          <strong className="text-slate-900 dark:text-white">
                            {dataAnalisis.rataRata}
                          </strong>
                        </span>
                      </div>

                      <div className="space-y-3">
                        {dataAnalisis.butir.map((item) => (
                          <div key={item.kode} className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2 text-xs">
                              <div className="min-w-0">
                                <span className="font-mono text-[11px] font-bold text-slate-400 mr-1.5">
                                  {item.kode}
                                </span>
                                <span className="font-bold text-slate-800 dark:text-slate-100">
                                  {item.materi}
                                </span>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${item.warnaBadge}`}
                              >
                                {item.persen}% benar
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                              <motion.div
                                initial={{ width: 0 }}
                                whileInView={{ width: `${item.persen}%` }}
                                viewport={{ once: true }}
                                transition={{
                                  type: "spring",
                                  stiffness: 90,
                                  damping: 20,
                                }}
                                className={`h-full rounded-full ${item.warnaBar}`}
                              />
                            </div>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Status: {item.status}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.05] px-3 py-1.5 border border-slate-200/60 dark:border-white/10">
                      <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Ekspor Rekap Excel (.xlsx)
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.05] px-3 py-1.5 border border-slate-200/60 dark:border-white/10">
                      <Eye className="h-3.5 w-3.5 text-[#2563eb] dark:text-blue-400" />
                      Monitoring Sesi Live
                    </span>
                  </div>
                </div>
              </KartuGlassSpotlight>

              {/* KARTU KANAN (5 Kolom): Untuk Peserta — Tolok Ukur Muroja'ah & Sertifikat QR */}
              <KartuGlassSpotlight className="lg:col-span-5 p-6 sm:p-9">
                <div className="flex flex-col h-full justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-600/10 dark:bg-emerald-500/15 border border-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Untuk Peserta • Tolok Ukur &amp; Sertifikat</span>
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        Umpan Balik Instan &amp; Bukti Kelulusan Resmi
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        Skor langsung keluar begitu selesai, dilengkapi papan
                        peringkat penyemangat belajar dan sertifikat ber-QR Code
                        verifikasi publik.
                      </p>
                    </div>

                    {/* Visual Kartu Sertifikat Mini Ber-QR */}
                    <div className="relative rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#1e3a8a] p-4 sm:p-5 text-white border border-blue-400/25 shadow-xl overflow-hidden">
                      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-400/20 blur-2xl" />
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <span className="inline-block rounded-md bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-blue-200">
                            Sertifikat Kelulusan
                          </span>
                          <p className="text-base sm:text-lg font-serif font-bold text-white truncate pt-1">
                            Ahmad Fauzan
                          </p>
                          <p className="text-xs text-blue-200 truncate">
                            Evaluasi Fikih Thaharah &amp; Shalat
                          </p>
                        </div>

                        <div className="shrink-0 rounded-xl bg-white p-2 text-slate-900 shadow-md">
                          <QrCode className="h-10 w-10" />
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Nilai Akhir: 96 / 100
                        </span>
                        <span className="font-mono text-[10px] text-slate-300">
                          Terverifikasi Publik
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Strip Podium Penyemangat */}
                  <div className="rounded-2xl backdrop-blur-md bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ea580c] text-white shadow-sm">
                        <Trophy className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          Papan Peringkat Kajian
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          Memacu jamaah berlomba dalam kebaikan
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-orange-500/15 px-2.5 py-1 text-[11px] font-extrabold text-[#c2410c] dark:text-orange-300">
                      PDF &amp; PNG
                    </span>
                  </div>
                </div>
              </KartuGlassSpotlight>
            </div>
          </div>
        </section>
        </div>

        {/* ================================================================== *
         *  BAGIAN 02 — JEBAKAN "JIPING" (SCROLL TEXT REVEAL + GAMBAR 3D)      *
         * ================================================================== */}
        <section
          id="jebakan-jiping"
          ref={jipingRef}
          className="relative z-20 py-20 sm:py-32"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-16">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              {/* Kiri: Kinetic Scroll Word-by-Word Reveal */}
              <div className="lg:col-span-7 space-y-7">
                <span className="inline-flex items-center gap-2 rounded-full backdrop-blur-xl bg-orange-500/10 border border-orange-500/25 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#c2410c] dark:text-orange-300">
                  02 / Mengapa Ini Dibutuhkan?
                </span>

                <ParagrafScrollReveal teks="Hadir di majelis, duduk menyimak, lalu pulang tanpa sebaris catatan. Kebiasaan 'jiping' — ngaji kuping — membuat faidah ilmu yang disampaikan ustadz perlahan menguap sebelum sempat diamalkan." />

                <p className="text-sm sm:text-base leading-[1.85] tracking-[0.01em] text-slate-600 dark:text-slate-300 max-w-xl">
                  Tanpa evaluasi terjadwal, mencatat terasa opsional. Ketika ada
                  ulangan ringkas di setiap akhir bab, peserta terdorong
                  merapikan catatan dan menghidupkan kembali{" "}
                  <strong className="font-bold text-slate-900 dark:text-white">
                    muroja&apos;ah
                  </strong>{" "}
                  di rumah.
                </p>
              </div>

              {/* Kanan: Visual 3D Glass Art (story-jiping.png) */}
              <div className="lg:col-span-5">
                <div className="relative rounded-[2rem] p-2.5 backdrop-blur-2xl bg-white/55 dark:bg-white/[0.05] border border-white/75 dark:border-white/12 shadow-2xl overflow-hidden">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.4rem] bg-[#090d16]">
                    <motion.div
                      style={{ y: jipingGambarY }}
                      className="relative h-[126%] w-full -top-[13%]"
                    >
                      <Image
                        src="/landing/story-jiping.jpg"
                        alt="Ilustrasi gelombang suara yang memudar menjadi kristal ilmu yang terikat rapi"
                        fill
                        loading="lazy"
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </motion.div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                    <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2 rounded-xl backdrop-blur-xl bg-slate-950/55 border border-white/20 px-3.5 py-2.5 text-[11px] font-semibold text-slate-200">
                      <span className="text-slate-400">
                        Kiri: Sekadar didengar
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                      <span className="font-bold text-white">
                        Kanan: Diikat catatan
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Kartu Konflik Bernomor */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  nomor: "01",
                  judul: "Tanpa Catatan, Sulit Muroja'ah",
                  isi: "Materi pekan lalu sudah kabur sebelum pertemuan berikutnya tiba karena tidak ada ringkasan yang bisa dibuka kembali.",
                },
                {
                  nomor: "02",
                  judul: "Merasa Paham Saat Mendengar",
                  isi: "Sering kali peserta merasa sudah mengerti ketika menyimak, namun baru menyadari kekeliruannya saat diuji dengan soal kasus.",
                },
                {
                  nomor: "03",
                  judul: "Pengajar Tanpa Peta Jamaah",
                  isi: "Tanpa tolok ukur objektif, pengajar sulit membedakan bab yang sudah tuntas dikuasai dan bab yang menyisakan salah paham.",
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.nomor}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                >
                  <KartuGlassSpotlight className="p-5 sm:p-6 h-full">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/[0.06] dark:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 font-mono text-xs font-black text-[#2563eb] dark:text-blue-400">
                      {item.nomor}
                    </span>
                    <h3 className="mt-4 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      {item.judul}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.isi}
                    </p>
                  </KartuGlassSpotlight>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================== *
         *  BAGIAN 03 — BAGAIMANA SISTEM BEKERJA (PINNED SPLIT-STORY)          *
         * ================================================================== */}
        <section
          id="cara-kerja"
          ref={splitStoryRef}
          className="relative z-20 py-20 sm:py-32"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-10 sm:space-y-14">
            <div className="max-w-2xl space-y-3.5">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#2563eb] dark:text-blue-400">
                03 / Bagaimana Sistem Bekerja
              </span>
              <h2
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-2xl sm:text-4xl font-semibold tracking-[0.005em] text-slate-900 dark:text-white leading-[1.28]"
              >
                Tenang bagi Peserta. Jujur &amp; Terkendali bagi Pengajar.
              </h2>
            </div>

            {/* Pemilih Cepat Mobile/Tablet (juga bisa diklik di Desktop) */}
            <div className="inline-grid grid-cols-2 w-full sm:w-fit rounded-2xl p-1.5 backdrop-blur-xl bg-white/60 dark:bg-slate-900/60 border border-white/80 dark:border-white/12 shadow-xs">
              <button
                type="button"
                onClick={() => setFaseAktif("peserta")}
                className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  faseAktif === "peserta"
                    ? "bg-[#2563eb] text-white shadow-md shadow-blue-600/25"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Sisi Peserta Kajian
              </button>
              <button
                type="button"
                onClick={() => setFaseAktif("pengajar")}
                className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  faseAktif === "pengajar"
                    ? "bg-[#2563eb] text-white shadow-md shadow-blue-600/25"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Sisi Ustadz &amp; Pengawas
              </button>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Kolom Kiri: 2 Blok Narasi dengan Jarak Scroll Lega untuk Pinned Stage */}
              <div className="lg:col-span-5 space-y-6 lg:space-y-44 lg:py-8">
                {/* Narasi Fase Peserta */}
                <div
                  onClick={() => setFaseAktif("peserta")}
                  className={`cursor-pointer rounded-3xl p-5 sm:p-6 transition-all duration-300 border ${
                    faseAktif === "peserta"
                      ? "backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65 border-blue-400/50 dark:border-blue-500/40 shadow-lg"
                      : "backdrop-blur-md bg-white/35 dark:bg-slate-900/25 border-white/50 dark:border-white/8 opacity-65 hover:opacity-95"
                  }`}
                >
                  <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#2563eb] dark:text-blue-400">
                    <BookOpen className="h-4 w-4" />
                    <span>Ruang Muroja&apos;ah yang Tenang</span>
                  </div>
                  <h3 className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    Fokus Menjawab Tanpa Takut Jawaban Hilang
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Dirancang ringan untuk layar HP jamaah dari berbagai usia.
                    Setiap ketukan jawaban langsung tersimpan ke server dan
                    dicadangkan secara lokal saat sinyal goyah.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2">
                      <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Auto-save instan + cadangan offline otomatis</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5 text-[#2563eb] dark:text-blue-400 shrink-0" />
                      <span>
                        Ukuran huruf fleksibel (A- / A / A+) &amp; dukungan teks
                        Arab-Latin
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Smartphone className="h-3.5 w-3.5 text-[#ea580c] dark:text-orange-400 shrink-0" />
                      <span>
                        Screen Wake Lock menjaga layar tetap menyala saat baca
                        soal
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Narasi Fase Pengajar */}
                <div
                  onClick={() => setFaseAktif("pengajar")}
                  className={`cursor-pointer rounded-3xl p-5 sm:p-6 transition-all duration-300 border ${
                    faseAktif === "pengajar"
                      ? "backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65 border-blue-400/50 dark:border-blue-500/40 shadow-lg"
                      : "backdrop-blur-md bg-white/35 dark:bg-slate-900/25 border-white/50 dark:border-white/8 opacity-65 hover:opacity-95"
                  }`}
                >
                  <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#ea580c] dark:text-orange-400">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Kejujuran &amp; Amanah Ilmu</span>
                  </div>
                  <h3 className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    Pengawasan Otomatis Tanpa Aplikasi Tambahan
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Menjaga kemurnian hasil evaluasi agar nilai benar-benar
                    mencerminkan pemahaman peserta, bukan hasil menyontek atau
                    membuka tab pencarian.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2">
                      <Shuffle className="h-3.5 w-3.5 text-[#2563eb] dark:text-blue-400 shrink-0" />
                      <span>Acak urutan soal &amp; pilihan jawaban per peserta</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldAlert className="h-3.5 w-3.5 text-[#ea580c] dark:text-orange-400 shrink-0" />
                      <span>
                        Deteksi pindah tab &amp; keluar layar penuh dengan batas
                        toleransi
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        Catatan audit transparan dengan fitur Reset &amp; Anulir
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Kolom Kanan: Pinned Interactive Glass Stage */}
              <div className="lg:col-span-7 lg:sticky lg:top-24">
                <KartuGlassSpotlight className="p-5 sm:p-7 min-h-[370px]">
                  <AnimatePresence mode="wait">
                    {faseAktif === "peserta" ? (
                      <motion.div
                        key="stage-peserta"
                        initial={{ opacity: 0, y: 14, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -14, scale: 0.985 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="space-y-4"
                      >
                        {/* Bar Atas Simulasi Ujian */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/10">
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-[#2563eb] px-2.5 py-1 text-[11px] font-black text-white">
                              Soal 01 / 10
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                              <CloudOff className="h-3 w-3" />
                              {baruTersimpan
                                ? "Tersimpan barusan!"
                                : "Auto-Save Aktif"}
                            </span>
                          </div>

                          {/* Kontrol Ukuran Huruf Interaktif */}
                          <div
                            role="group"
                            aria-label="Coba ubah ukuran teks soal"
                            className="inline-flex items-center gap-1 rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.06] p-1 border border-slate-200/70 dark:border-white/10"
                          >
                            {(
                              [
                                ["kecil", "A-"],
                                ["normal", "A"],
                                ["besar", "A+"],
                              ] as const
                            ).map(([uk, lbl]) => (
                              <button
                                key={uk}
                                type="button"
                                onClick={() => setUkuranTeksDemo(uk)}
                                className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold transition-all cursor-pointer ${
                                  ukuranTeksDemo === uk
                                    ? "bg-white dark:bg-blue-600 text-blue-700 dark:text-white shadow-xs"
                                    : "text-slate-500 dark:text-slate-300"
                                }`}
                              >
                                {lbl}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Pertanyaan Demo (Arab + Indonesia) */}
                        <div className="rounded-2xl bg-white/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 p-4 space-y-2.5">
                          <p
                            dir="rtl"
                            className={`font-serif text-slate-900 dark:text-white leading-loose ${
                              ukuranTeksDemo === "kecil"
                                ? "text-base"
                                : ukuranTeksDemo === "besar"
                                ? "text-2xl"
                                : "text-xl"
                            }`}
                          >
                            قَيِّدُوا الْعِلْمَ بِالْكِتَابِ
                          </p>
                          <p
                            className={`font-bold text-slate-800 dark:text-slate-100 leading-relaxed ${
                              ukuranTeksDemo === "kecil"
                                ? "text-xs"
                                : ukuranTeksDemo === "besar"
                                ? "text-base"
                                : "text-sm"
                            }`}
                          >
                            Sikap penuntut ilmu yang paling tepat agar faidah
                            kajian rutin tidak mudah hilang adalah...
                          </p>
                        </div>

                        {/* Pilihan Jawaban Interaktif (Bisa Diklik Pengunjung!) */}
                        <div className="space-y-2">
                          {SAMPEL_OPSI_UJIAN.map((opsi) => {
                            const dipilih = opsiTerpilih === opsi.label;
                            return (
                              <button
                                key={opsi.label}
                                type="button"
                                onClick={() => pilihOpsiDemo(opsi.label)}
                                className={`w-full text-left flex items-center gap-3 rounded-2xl p-3 border transition-all cursor-pointer ${
                                  dipilih
                                    ? "bg-blue-600/12 dark:bg-blue-500/20 border-[#2563eb] shadow-xs"
                                    : "bg-white/65 dark:bg-slate-950/40 border-slate-200/80 dark:border-white/10 hover:border-blue-400/50"
                                }`}
                              >
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-black transition-colors ${
                                    dipilih
                                      ? "bg-[#2563eb] text-white"
                                      : "bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                  }`}
                                >
                                  {dipilih ? (
                                    <Check className="h-3.5 w-3.5" />
                                  ) : (
                                    opsi.label
                                  )}
                                </span>
                                <span
                                  className={`font-semibold text-slate-800 dark:text-slate-100 ${
                                    ukuranTeksDemo === "kecil"
                                      ? "text-xs"
                                      : ukuranTeksDemo === "besar"
                                      ? "text-sm sm:text-base"
                                      : "text-xs sm:text-sm"
                                  }`}
                                >
                                  {opsi.teks}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <p className="text-[11px] text-center font-medium text-slate-500 dark:text-slate-400">
                          Coba klik pilihan jawaban atau tombol{" "}
                          <strong>A- / A / A+</strong> di atas.
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="stage-pengajar"
                        initial={{ opacity: 0, y: 14, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -14, scale: 0.985 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/10">
                          <div className="inline-flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Panel Pengawasan &amp; Audit Sesi Live
                            </span>
                          </div>
                          <span className="rounded-lg bg-slate-900/[0.06] dark:bg-white/[0.08] px-2.5 py-1 text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
                            Mode Acak: ON
                          </span>
                        </div>

                        {/* 3 Indikator Keamanan */}
                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="rounded-2xl bg-white/75 dark:bg-slate-950/55 border border-slate-200/80 dark:border-white/10 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Sedang Ujian
                            </p>
                            <p className="mt-1 text-xl font-black tabular-nums text-[#2563eb] dark:text-blue-400">
                              42
                            </p>
                          </div>
                          <div className="rounded-2xl bg-white/75 dark:bg-slate-950/55 border border-slate-200/80 dark:border-white/10 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Sesi Bersih
                            </p>
                            <p className="mt-1 text-xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                              97%
                            </p>
                          </div>
                          <div className="rounded-2xl bg-white/75 dark:bg-slate-950/55 border border-slate-200/80 dark:border-white/10 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Batas Pindah Tab
                            </p>
                            <p className="mt-1 text-xl font-black tabular-nums text-[#ea580c] dark:text-orange-400">
                              3x
                            </p>
                          </div>
                        </div>

                        {/* Contoh Log Audit Objektif */}
                        <div className="rounded-2xl bg-white/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 p-4 space-y-2.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Rekaman Audit Objektif
                          </p>
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs">
                            <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                              Rizki Pratama • Urutan #07→#02→#11
                            </span>
                            <span className="shrink-0 font-bold text-emerald-700 dark:text-emerald-300">
                              0 Pelanggaran
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-orange-500/10 border border-orange-500/25 px-3 py-2 text-xs">
                            <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                              Pindah tab browser terdeteksi (1/3)
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-bold text-[#c2410c] dark:text-orange-300">
                              20:14:09 WIB
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          Pengajar memiliki kendali penuh untuk meninjau log,
                          memberi kesempatan ulang (<em>Reset</em>) bagi yang
                          terkendala teknis, atau menganulir sesi yang melanggar.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </KartuGlassSpotlight>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================== *
         *  DAFTAR UJIAN TERBUKA DARI DATABASE (JIKA ADA)                      *
         * ================================================================== */}
        {ujianPublik.length > 0 && (
          <section className="relative z-20 py-10 sm:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
                    Evaluasi Aktif
                  </span>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                    Ujian &amp; Muroja&apos;ah yang Sedang Dibuka
                  </h2>
                </div>
                <Link
                  href={tujuanUtama}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#2563eb] dark:text-blue-400 hover:underline"
                >
                  <span>Lihat semua di ruang ujian</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ujianPublik.map((u) => (
                  <Link key={u.id} href={`/ujian/${u.id}`} className="block group">
                    <KartuGlassSpotlight className="p-5 h-full transition-transform duration-200 group-hover:-translate-y-1">
                      <div className="flex flex-col justify-between h-full space-y-4">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Terbuka
                          </span>
                          <h3 className="mt-3 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-[#2563eb] dark:group-hover:text-blue-400 transition-colors">
                            {u.judul}
                          </h3>
                          {u.deskripsi && (
                            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                              {u.deskripsi}
                            </p>
                          )}
                        </div>
                        <div className="pt-2 flex items-center justify-between text-xs font-bold text-[#2563eb] dark:text-blue-400">
                          <span>Intip Soal #1 &amp; Mulai</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </KartuGlassSpotlight>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================== *
         *  EPILOG — CINEMATIC PARALLAX OUTRO + KARTU KACA FROSTED             *
         * ================================================================== */}
        <section
          id="mulai"
          ref={epilogRef}
          className="relative z-20 px-3 sm:px-6 pt-8 pb-14 sm:pt-12 sm:pb-20"
        >
          <div className="relative mx-auto max-w-6xl min-h-[440px] sm:min-h-[520px] rounded-[2rem] sm:rounded-[2.75rem] overflow-clip flex items-center justify-center p-5 sm:p-12 shadow-2xl border border-white/25 dark:border-white/10">
            {/* Layer Latar Gambar dengan Real Scroll Parallax */}
            <motion.div
              aria-hidden="true"
              style={{ y: epilogParallaxY, scale: epilogParallaxScale }}
              className="pointer-events-none absolute -inset-y-32 inset-x-0"
            >
              <Image
                src="/landing/epilog-parallax.jpg"
                alt=""
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover"
              />
            </motion.div>

            {/* Vignette Sinematik Biru Malam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b14]/90 via-[#0f172a]/55 to-[#070b14]/65"
            />

            {/* Kartu Utama Liquid Frosted Glass di Tengah Parallax */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-2xl rounded-3xl backdrop-blur-2xl bg-white/14 dark:bg-slate-950/45 border border-white/30 dark:border-white/20 p-6 sm:p-10 text-center text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_32px_80px_-16px_rgba(0,0,0,0.65)] space-y-5"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-blue-100">
                <Smartphone className="h-3.5 w-3.5 text-blue-300" />
                <span>Siap Dipasang di HP (PWA) &amp; Notifikasi Jadwal</span>
              </div>

              <h2
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-2xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.25] tracking-[0.005em] text-white"
              >
                Jadikan Setiap Majelis Ilmu Lebih Berbekas.
              </h2>

              <p className="text-sm sm:text-base leading-[1.85] tracking-[0.01em] text-slate-200 max-w-xl mx-auto">
                Bantu peserta mengikat catatan kajian dengan evaluasi yang
                tenang, terarah, dan memberikan peta pemahaman nyata bagi
                pengajar.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <Link
                  href={tujuanUtama}
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-white text-[#0f172a] hover:bg-blue-50 px-7 py-3 text-sm sm:text-base font-extrabold shadow-xl transition-all active:scale-[0.98]"
                >
                  <span>{sudahLogin ? "Buka Ruang Ujian" : "Mulai Evaluasi Sekarang"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                {pengaturan.leaderboard_publik && (
                  <Link
                    href="/leaderboard"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl backdrop-blur-xl bg-white/12 hover:bg-white/20 border border-white/30 px-6 py-3 text-sm font-bold text-white transition-all"
                  >
                    <Trophy className="h-4 w-4 text-orange-300" />
                    <span>Papan Peringkat</span>
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ==================================================================== *
       *  FOOTER MINIMALIS                                                    *
       * ==================================================================== */}
      <footer className="relative z-20 border-t border-slate-200/80 dark:border-white/10 backdrop-blur-xl bg-white/60 dark:bg-slate-950/60 py-6 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            &copy; {new Date().getFullYear()} {pengaturan.nama_situs}. Evaluasi
            &amp; Muroja&apos;ah Kajian Terukur.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <a
              href="#peta-pemahaman"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Peta Pemahaman
            </a>
            <a
              href="#cara-kerja"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Cara Kerja
            </a>
            <Link
              href={tujuanUtama}
              className="text-[#2563eb] dark:text-blue-400 font-bold hover:underline"
            >
              {sudahLogin ? "Dasbor" : "Masuk Akun"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
