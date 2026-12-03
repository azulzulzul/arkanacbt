"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  Monitor,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trophy,
  Wifi,
  WifiOff,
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
 *  TEKS REVEAL KATA-PER-KATA (PINNED SCROLL)                                 *
 * ========================================================================== */
function KataReveal({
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
  return (
    <span className="mr-[0.34em] mb-[0.18em] inline-block">
      <motion.span
        style={{ opacity }}
        className={
          aksen
            ? "italic text-orange-300 font-normal"
            : "text-white font-normal"
        }
      >
        {kata}
      </motion.span>
    </span>
  );
}

function NarasiJipingReveal({
  teks,
  progres,
}: {
  teks: string;
  progres: MotionValue<number>;
}) {
  const daftarKata = teks.split(" ");

  return (
    <p
      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      className="flex flex-wrap text-2xl sm:text-3xl lg:text-[2.65rem] leading-[1.38] tracking-[0.004em]"
    >
      {daftarKata.map((kata, i) => {
        const mulai = 0.05 + (i / daftarKata.length) * 0.7;
        const akhir = mulai + 0.7 / daftarKata.length;
        const bersih = kata.toLowerCase().replace(/[^a-z']/g, "");
        const aksen =
          bersih === "'jiping'" ||
          bersih === "kuping" ||
          bersih === "menguap" ||
          bersih === "catatan.";
        return (
          <KataReveal
            key={`${kata}-${i}`}
            kata={kata}
            progres={progres}
            rentang={[mulai, akhir]}
            aksen={aksen}
          />
        );
      })}
    </p>
  );
}

/* ========================================================================== *
 *  DATA DUMMY TERKURASI (PREVIEW REAL UI ANALISIS BUTIR SOAL)                *
 * ========================================================================== */
interface ButirSulitDummy {
  peringkat: number;
  soal: string;
  persen: number;
  rasio: string;
  level: "merah" | "oranye" | "hijau";
}

const DATA_ANALISIS: Record<
  "fikih" | "aqidah",
  {
    label: string;
    peserta: number;
    totalSoal: number;
    butir: ButirSulitDummy[];
  }
> = {
  fikih: {
    label: "Fikih Ibadah",
    peserta: 84,
    totalSoal: 10,
    butir: [
      {
        peringkat: 1,
        soal: "Apa perbedaan mendasar syarat sah dan syarat wajib shalat?",
        persen: 22,
        rasio: "18/84",
        level: "merah",
      },
      {
        peringkat: 2,
        soal: "Kapan sujud sahwi dilakukan sebelum salam menurut jumhur?",
        persen: 28,
        rasio: "24/84",
        level: "merah",
      },
      {
        peringkat: 3,
        soal: "Bagaimana ketentuan makmum masbuq yang mendapati imam ruku'?",
        persen: 46,
        rasio: "39/84",
        level: "oranye",
      },
      {
        peringkat: 4,
        soal: "Apa saja perkara yang membatalkan wudhu secara disepakati?",
        persen: 58,
        rasio: "49/84",
        level: "oranye",
      },
      {
        peringkat: 5,
        soal: "Manakah yang termasuk kategori air mutlak untuk bersuci?",
        persen: 79,
        rasio: "66/84",
        level: "hijau",
      },
      {
        peringkat: 6,
        soal: "Sebutkan urutan rukun wudhu yang wajib dipenuhi.",
        persen: 91,
        rasio: "76/84",
        level: "hijau",
      },
    ],
  },
  aqidah: {
    label: "Aqidah Dasar",
    peserta: 96,
    totalSoal: 10,
    butir: [
      {
        peringkat: 1,
        soal: "Apa dua syarat utama diterimanya amal ibadah seorang hamba?",
        persen: 24,
        rasio: "23/96",
        level: "merah",
      },
      {
        peringkat: 2,
        soal: "Bagaimana perbedaan tauhid rububiyah dan tauhid uluhiyah?",
        persen: 31,
        rasio: "30/96",
        level: "merah",
      },
      {
        peringkat: 3,
        soal: "Apa konsekuensi ucapan syahadat dalam ibadah harian?",
        persen: 52,
        rasio: "50/96",
        level: "oranye",
      },
      {
        peringkat: 4,
        soal: "Bagaimana sikap tawakkal yang benar disertai ikhtiar?",
        persen: 64,
        rasio: "61/96",
        level: "oranye",
      },
      {
        peringkat: 5,
        soal: "Apa bahaya riya terhadap keikhlasan amal ketaatan?",
        persen: 82,
        rasio: "79/96",
        level: "hijau",
      },
      {
        peringkat: 6,
        soal: "Sebutkan enam rukun iman yang wajib diyakini.",
        persen: 94,
        rasio: "90/96",
        level: "hijau",
      },
    ],
  },
};

const OPSI_DEMO = [
  { label: "A", teks: "Mencatat poin ushul lalu bermuroja'ah sebelum pekan berikutnya" },
  { label: "B", teks: "Cukup menyimak di majelis tanpa catatan maupun evaluasi" },
  { label: "C", teks: "Menyimpan rekaman kajian tanpa pernah dibuka kembali" },
];

const PESERTA_PROCTOR = [
  { inisial: "AF", nama: "Ahmad Fauzan", progres: "10/10", status: "selesai" as const },
  { inisial: "NR", nama: "Nadia Rahma", progres: "08/10", status: "fokus" as const },
  { inisial: "RP", nama: "Rizki Pratama", progres: "07/10", status: "peringatan" as const },
  { inisial: "BA", nama: "Bilal Al-Fatih", progres: "09/10", status: "fokus" as const },
  { inisial: "SA", nama: "Siti Aisyah", progres: "10/10", status: "selesai" as const },
  { inisial: "HZ", nama: "Hamzah Zaki", progres: "06/10", status: "fokus" as const },
];

/* ========================================================================== *
 *  LANDING PAGE EDITORIAL — LEGA, DEVICE MOCKUPS, CUTOUT PNG & PARALLAX      *
 * ========================================================================== */
export default function LandingBawaan({ pengaturan, sudahLogin }: Props) {
  const tujuanUtama = sudahLogin ? "/ujian" : "/login";

  // Navbar adaptif saat melewati Hero
  const [lewatHero, setLewatHero] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    setLewatHero(y > 60);
  });

  // Interaktif Bagian 01 (Preview Real UI Analisis Butir Soal)
  const [tabAnalisis, setTabAnalisis] = useState<"fikih" | "aqidah">("fikih");

  // Interaktif Bagian 03 (Live Connected Sandbox: Aksi Peserta ↔ Reaksi Pengajar)
  const [tabSistem, setTabSistem] = useState<"peserta" | "pengajar">("peserta");
  const [skalaFont, setSkalaFont] = useState<"kecil" | "normal" | "besar">("normal");
  const [opsiAktif, setOpsiAktif] = useState("A");
  const [tersimpan, setTersimpan] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [sinkronBaru, setSinkronBaru] = useState(false);
  const [pelanggaran, setPelanggaran] = useState(0);
  const [soalTerjawab, setSoalTerjawab] = useState(7);
  const [eksporSukses, setEksporSukses] = useState(false);
  const [logAudit, setLogAudit] = useState<
    Array<{ id: number; waktu: string; pesan: string; tipe: "normal" | "peringatan" | "sukses" }>
  >([
    {
      id: 1,
      waktu: "20:12",
      pesan: "Ahmad Fauzan memulai sesi · Urutan soal diacak otomatis",
      tipe: "normal",
    },
  ]);
  const [detikTimer, setDetikTimer] = useState(872); // 14:32

  useEffect(() => {
    const id = setInterval(() => {
      setDetikTimer((s) => (s > 60 ? s - 1 : 872));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const menitStr = String(Math.floor(detikTimer / 60)).padStart(2, "0");
  const detikStr = String(detikTimer % 60).padStart(2, "0");

  function waktuSekarang() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function tambahLog(pesan: string, tipe: "normal" | "peringatan" | "sukses") {
    setLogAudit((prev) => [
      { id: Date.now() + Math.random(), waktu: waktuSekarang(), pesan, tipe },
      ...prev.slice(0, 3),
    ]);
  }

  function toggleOffline() {
    setIsOffline((prev) => {
      const next = !prev;
      if (next) {
        tambahLog("Koneksi Ahmad Fauzan terputus · Mode cadangan offline aktif", "peringatan");
      } else {
        setSinkronBaru(true);
        setTimeout(() => setSinkronBaru(false), 2200);
        tambahLog("Koneksi pulih · Jawaban lokal tersinkron otomatis ke server", "sukses");
      }
      return next;
    });
  }

  function picuPindahTab() {
    setPelanggaran((prev) => {
      const next = Math.min(prev + 1, 3);
      tambahLog(
        `Ahmad Fauzan berpindah tab (${next}/3 batas toleransi)`,
        "peringatan"
      );
      return next;
    });
  }

  function resetSesiDemo() {
    setPelanggaran(0);
    setIsOffline(false);
    tambahLog("Sesi Ahmad Fauzan di-reset pengajar · Status kembali bersih", "sukses");
  }

  function eksporDemo() {
    setEksporSukses(true);
    setTimeout(() => setEksporSukses(false), 2200);
  }

  // 1. HERO + CURTAIN STACKING
  const curtainRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progresCurtain } = useScroll({
    target: curtainRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useSpring(
    useTransform(progresCurtain, [0, 0.55], [1, 0.92]),
    { stiffness: 90, damping: 24 }
  );
  const heroTextY = useTransform(progresCurtain, [0, 0.5], ["0%", "18%"]);
  const heroTextOpacity = useTransform(progresCurtain, [0, 0.42], [1, 0.12]);

  // 1B. HORIZONTAL SCROLL DECK (BAGIAN 01 — PINNED DI HP & DESKTOP + VERTICAL DEPTH PARALLAX)
  const deckRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresDeckRaw } = useScroll({
    target: deckRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: progresDeckVert } = useScroll({
    target: deckRef,
    offset: ["start end", "end start"],
  });
  const progresDeck = useSpring(progresDeckRaw, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });
  // Track 180vw (2 slide @ 90vw): Slide 2 mengintip 10vw di kanan, lalu bergeser mulus ke Slide 2 di HP & Desktop
  const deckX = useTransform(progresDeck, [0.06, 0.92], ["0%", "-44.44%"]);
  // Depth Parallax Vertikal: PNG di BELAKANG card (z-0, lambat) & di DEPAN card (z-30, cepat)
  const deckBgPngY = useTransform(progresDeckVert, [0, 1], [120, -140]);
  const deckBgPngRotate = useTransform(progresDeckVert, [0, 1], [-10, 10]);
  const deckFgPngY = useTransform(progresDeckVert, [0, 1], [150, -170]);
  const deckFgPngRotate = useTransform(progresDeckVert, [0, 1], [14, -12]);
  const segelX = useTransform(progresDeck, [0.15, 0.95], [40, -12]);
  const segelY = useTransform(progresDeckVert, [0, 1], [35, -45]);
  const segelRotate = useTransform(progresDeck, [0.15, 0.95], [-10, 6]);
  const [slideDeck, setSlideDeck] = useState<1 | 2>(1);
  useMotionValueEvent(progresDeckRaw, "change", (v) => {
    const target: 1 | 2 = v > 0.48 ? 2 : 1;
    if (target !== slideDeck) setSlideDeck(target);
  });

  // 2. PINNED SCROLL TEXT REVEAL (BAGIAN 02 — MINIMALIS + FLOATING PNG KITAB)
  const jipingRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresJiping } = useScroll({
    target: jipingRef,
    offset: ["start start", "end end"],
  });
  const jipingBgY = useTransform(progresJiping, [0, 1], ["-12%", "12%"]);
  const kitabY = useTransform(progresJiping, [0, 1], [65, -55]);
  const kitabRotate = useTransform(progresJiping, [0, 1], [-5, 5]);
  const jipingTakeawayOpacity = useTransform(progresJiping, [0.76, 0.9], [0, 1]);
  const jipingTakeawayY = useTransform(progresJiping, [0.76, 0.9], [16, 0]);
  const jipingHintOpacity = useTransform(progresJiping, [0, 0.72, 0.85], [0.8, 0.8, 0]);

  // 3. EPILOG — TRUE MULTI-LAYER PARALLAX (offset ["start end", "end end"] agar penuh 0→1 di dasar halaman!)
  const epilogRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresEpilog } = useScroll({
    target: epilogRef,
    offset: ["start end", "end end"],
  });
  const epilogBgY = useTransform(progresEpilog, [0, 1], ["-20%", "20%"]);
  const epilogBgScale = useTransform(progresEpilog, [0, 1], [1.16, 1.0]);
  const lenteraY = useTransform(progresEpilog, [0, 1], [85, -45]);
  const lenteraRotate = useTransform(progresEpilog, [0, 1], [-6, 5]);

  const analisis = DATA_ANALISIS[tabAnalisis];

  function pilihOpsi(label: string) {
    setOpsiAktif(label);
    setTersimpan(true);
    setSoalTerjawab((prev) => (prev < 10 ? prev + 1 : 10));
    tambahLog(
      isOffline
        ? `Jawaban opsi ${label} disimpan di cache offline browser`
        : `Jawaban opsi ${label} tersinkron real-time ke server`,
      isOffline ? "peringatan" : "sukses"
    );
    setTimeout(() => setTersimpan(false), 1600);
  }

  /* ======================================================================== *
   *  SLIDE 01 & SLIDE 02 UNTUK HORIZONTAL SCROLL DECK (BAGIAN 01)            *
   * ======================================================================== */
  const slideAnalisis = (
    <div className="relative h-full w-full flex items-center rounded-[1.5rem] sm:rounded-[2.25rem] backdrop-blur-2xl bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10 p-4 sm:p-8 lg:p-10 shadow-[0_28px_80px_-24px_rgba(15,23,42,0.16)]">
      <div className="grid w-full gap-5 lg:gap-8 lg:grid-cols-12 items-center">
        {/* Kiri: Judul & Penjelasan Ringkas (Sama Seperti Slide 02) */}
        <div className="lg:col-span-4 space-y-2.5 sm:space-y-4">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#2563eb] dark:text-blue-400">
            01.A · Untuk Pengajar
          </span>
          <h3
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            className="text-xl sm:text-3xl lg:text-[2.15rem] font-normal leading-[1.22] text-slate-900 dark:text-white"
          >
            Analisis Butir Soal{" "}
            <span className="italic text-slate-400 dark:text-slate-500">
              Otomatis dari Sistem.
            </span>
          </h3>
          <p className="text-[11px] sm:text-sm leading-[1.75] text-slate-600 dark:text-slate-300">
            Soal tersulit langsung diurutkan dari persentase benar terendah agar
            pengajar tahu persis materi yang perlu ditegaskan ulang.
          </p>
        </div>

        {/* Kanan: Preview Real UI Panel Admin Arkana-LMS (/admin/hasil → Analisis Soal) */}
        <div className="lg:col-span-8 relative">
          <div className="overflow-hidden rounded-2xl bg-[#070d1f] border border-slate-800/90 text-white shadow-[0_24px_65px_-16px_rgba(15,23,42,0.55)]">
            <div className="flex">
              {/* Mini Sidebar Real UI Admin (Desktop/Tablet) */}
              <aside className="hidden sm:flex w-36 shrink-0 flex-col justify-between border-r border-white/10 bg-[#050915] p-3 text-[10px]">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#2563eb] text-white">
                      <GraduationCap className="h-3.5 w-3.5" />
                    </span>
                    <div className="leading-tight">
                      <p className="font-semibold text-[10px] text-white">Arkana-LMS</p>
                      <p className="text-[8px] tracking-wider text-slate-400">ADMIN PANEL</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-slate-400">
                    <p className="px-2 py-1 rounded-md">Dasbor Utama</p>
                    <p className="px-2 py-1 rounded-md">Ujian &amp; Bank Soal</p>
                    <p className="px-2 py-1.5 rounded-lg bg-gradient-to-r from-[#2563eb] to-blue-500 text-white font-semibold shadow-[0_0_16px_rgba(37,99,235,0.45)]">
                      Hasil &amp; Percobaan
                    </p>
                    <p className="px-2 py-1 rounded-md">Papan Peringkat</p>
                    <p className="px-2 py-1 rounded-md">Template Sertifikat</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[9px] text-emerald-300 font-medium">Sistem Aktif</span>
                </div>
              </aside>

              {/* Area Konten Utama Real UI Analisis Soal */}
              <div
                className="flex-1 p-3 sm:p-4 space-y-3"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              >
                {/* Baris Tab + Chip Ujian */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0c1428] p-1 text-[10px]">
                    <span className="px-2 py-0.5 text-slate-400">
                      Hasil Peserta{" "}
                      <span className="ml-0.5 rounded bg-white/10 px-1 text-[9px] text-slate-300">
                        {analisis.peserta}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] px-2.5 py-0.5 font-semibold text-white shadow-sm">
                      <BarChart3 className="h-3 w-3" />
                      Analisis Soal
                      <span className="rounded bg-white/20 px-1 text-[9px]">
                        {analisis.totalSoal}
                      </span>
                    </span>
                  </div>

                  {/* Chip Switcher Interaktif (Fikih Ibadah | Aqidah Dasar) */}
                  <div className="inline-flex items-center gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setTabAnalisis("fikih")}
                      className={`rounded-lg px-2.5 py-1 font-medium transition-all cursor-pointer ${
                        tabAnalisis === "fikih"
                          ? "bg-[#2563eb] text-white shadow-sm"
                          : "bg-white/[0.06] text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      Fikih Ibadah
                    </button>
                    <button
                      type="button"
                      onClick={() => setTabAnalisis("aqidah")}
                      className={`rounded-lg px-2.5 py-1 font-medium transition-all cursor-pointer ${
                        tabAnalisis === "aqidah"
                          ? "bg-[#2563eb] text-white shadow-sm"
                          : "bg-white/[0.06] text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      Aqidah Dasar
                    </button>
                  </div>
                </div>

                {/* Panel Card Analisis Butir Soal (Soal Tersulit) */}
                <div className="rounded-xl border border-white/10 bg-[#0a1224]/90 p-3 sm:p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400">
                        <BarChart3 className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] sm:text-xs font-semibold text-white truncate">
                          Analisis Butir Soal (Soal Tersulit)
                        </p>
                        <p className="hidden sm:block text-[9px] text-slate-400 truncate">
                          Diurutkan dari persentase benar paling rendah untuk mendeteksi materi sulit.
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] text-slate-200">
                      {analisis.label}
                    </span>
                  </div>

                  {/* Grid 2 Kolom Peringkat Sulit #1 - #6 (HP tampil 4 item agar muat 100dvh, sm+ tampil 6 item) */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={tabAnalisis}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      {analisis.butir.map((b, idx) => {
                        const badgeClass =
                          b.level === "merah"
                            ? "bg-red-500/15 text-red-300 border-red-500/30"
                            : b.level === "oranye"
                            ? "bg-orange-500/15 text-orange-300 border-orange-500/30"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
                        const barClass =
                          b.level === "merah"
                            ? "bg-gradient-to-r from-[#dc2626] to-rose-500"
                            : b.level === "oranye"
                            ? "bg-gradient-to-r from-[#ea580c] to-orange-400"
                            : "bg-gradient-to-r from-emerald-600 to-emerald-400";

                        return (
                          <div
                            key={`${tabAnalisis}-${b.peringkat}`}
                            className={`${
                              idx >= 3 ? "hidden sm:block" : "block"
                            } rounded-lg border border-white/10 bg-[#0e172c]/90 p-2.5 space-y-1.5`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[9px] font-medium text-slate-400">
                                Peringkat Sulit #{b.peringkat}
                              </span>
                              <span
                                className={`rounded-full border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tabular-nums ${badgeClass}`}
                              >
                                {b.persen}% benar ({b.rasio})
                              </span>
                            </div>
                            <p className="text-[10.5px] leading-snug text-slate-100 line-clamp-1">
                              {b.soal}
                            </p>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <motion.div
                                initial={{ width: 0 }}
                                whileInView={{ width: `${b.persen}%` }}
                                viewport={{ once: true }}
                                transition={{
                                  duration: 0.75,
                                  delay: idx * 0.06,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className={`h-full rounded-full ${barClass}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const slideSertifikat = (
    <div className="relative h-full w-full flex items-center rounded-[1.75rem] sm:rounded-[2.25rem] backdrop-blur-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-6 sm:p-10 lg:p-12 shadow-[0_28px_80px_-24px_rgba(15,23,42,0.16)]">
      <div className="grid w-full gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5 space-y-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-emerald-700 dark:text-emerald-400">
            01.B · Untuk Peserta
          </span>
          <h3
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            className="text-2xl sm:text-3xl lg:text-4xl font-normal leading-[1.24] text-slate-900 dark:text-white"
          >
            Nilai Instan &amp; Sertifikat{" "}
            <span className="italic text-slate-400 dark:text-slate-500">
              Terverifikasi QR.
            </span>
          </h3>
          <p className="text-xs sm:text-sm leading-[1.85] text-slate-600 dark:text-slate-300">
            Selesai mengerjakan, peserta langsung melihat capaian muroja&apos;ah,
            papan peringkat, dan mengunduh sertifikat PDF/PNG yang keasliannya
            dapat dipindai publik.
          </p>
        </div>

        <div className="lg:col-span-7 relative py-4 sm:py-6">
          {/* Kartu Sertifikat Bergaya Fisik */}
          <div className="relative mx-auto max-w-md rounded-[1.5rem] bg-gradient-to-br from-[#0f172a] via-[#172554] to-[#080d1a] p-5 sm:p-7 text-white shadow-[0_28px_70px_-20px_rgba(15,23,42,0.5)] border border-white/15 -rotate-1 hover:rotate-0 transition-transform duration-700">
            <div className="rounded-xl border border-white/15 p-4 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-blue-200/80">
                    Sertifikat Kelulusan
                  </p>
                  <p
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-xl sm:text-2xl font-normal text-white"
                  >
                    Ahmad Fauzan
                  </p>
                  <p className="text-xs text-slate-300">
                    Evaluasi Fikih Thaharah &amp; Shalat
                  </p>
                </div>

                <div className="rounded-xl bg-white p-2 text-slate-900 shadow-lg shrink-0">
                  <QrCode className="h-11 w-11" />
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  Nilai · 96 / 100
                </span>
                <span className="font-mono text-[11px] opacity-80">
                  PDF &amp; PNG
                </span>
              </div>
            </div>
          </div>

          {/* FLOATING CUTOUT PNG — SEGEL VERIFIKASI 3D (VERTICAL + HORIZONTAL PARALLAX) */}
          <motion.div
            style={{ x: segelX, y: segelY, rotate: segelRotate }}
            className="pointer-events-none absolute -top-3 right-0 sm:right-2 z-30 w-20 sm:w-28 drop-shadow-[0_20px_28px_rgba(15,23,42,0.35)] will-change-transform"
          >
            <Image
              src="/landing/obj-segel-verifikasi.png"
              alt="Segel verifikasi sertifikat"
              width={260}
              height={285}
              className="h-auto w-full object-contain"
            />
          </motion.div>

          {/* Floating Mini Podium Pill */}
          <div className="relative sm:absolute sm:-bottom-1 sm:left-4 z-20 mt-4 sm:mt-0 inline-flex items-center gap-2.5 rounded-full backdrop-blur-2xl bg-white/95 dark:bg-[#0f172a]/95 border border-slate-200/80 dark:border-white/15 px-4 py-2 shadow-xl text-xs">
            <Trophy className="h-3.5 w-3.5 text-[#ea580c]" />
            <span className="font-semibold text-slate-900 dark:text-white">
              #1 Ahmad · 96
            </span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <span className="text-slate-600 dark:text-slate-300">
              #2 Nadia · 92
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#f8f9fb] dark:bg-[#070b14] text-slate-900 dark:text-slate-100 selection:bg-[#1e3a8a] selection:text-white overflow-x-clip">
      {/* ==================================================================== *
       *  NAVBAR TRANSPARAN → FROSTED GLASS                                    *
       * ==================================================================== */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          lewatHero
            ? "backdrop-blur-2xl bg-white/80 dark:bg-[#070b14]/80 border-b border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-white py-3.5"
            : "bg-transparent text-white py-6"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 sm:px-10">
          <Link href="/" className="flex items-center gap-3">
            {pengaturan.logo_url ? (
              <Image
                src={pengaturan.logo_url}
                alt={pengaturan.nama_situs}
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-contain bg-white p-0.5"
              />
            ) : (
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold tracking-wider transition-colors ${
                  lewatHero
                    ? "bg-[#1e3a8a] text-white"
                    : "bg-white/15 backdrop-blur-md border border-white/25 text-white"
                }`}
              >
                {pengaturan.nama_situs?.slice(0, 1).toUpperCase() || "A"}
              </span>
            )}
            <span
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-lg sm:text-xl font-semibold tracking-[0.02em]"
            >
              {pengaturan.nama_situs}
            </span>
          </Link>

          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-9 text-[13px] font-medium tracking-[0.02em]"
          >
            <a href="#peta-pemahaman" className="opacity-75 hover:opacity-100 transition-opacity">
              Peta Pemahaman
            </a>
            <a href="#jebakan-jiping" className="opacity-75 hover:opacity-100 transition-opacity">
              Jebakan Jiping
            </a>
            <a href="#cara-kerja" className="opacity-75 hover:opacity-100 transition-opacity">
              Cara Kerja
            </a>
            {pengaturan.leaderboard_publik && (
              <Link href="/leaderboard" className="opacity-75 hover:opacity-100 transition-opacity">
                Peringkat
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <SakelarTema ringkas />
            <Link
              href={tujuanUtama}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-[13px] font-semibold transition-all ${
                lewatHero
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                  : "backdrop-blur-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white"
              }`}
            >
              <span>{sudahLogin ? "Dasbor" : "Masuk"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ================================================================== *
         *  HERO 100DVH FULL-BLEED + CURTAIN STACKING                          *
         * ================================================================== */}
        <div ref={curtainRef} className="relative">
          <section className="sticky top-0 z-10 h-[100dvh] w-full overflow-hidden bg-[#070b14]">
            <motion.div
              style={{ scale: heroScale }}
              className="absolute inset-0 will-change-transform"
            >
              <Image
                src={pengaturan.hero_gambar_url || "/landing/hero-majelis.jpg"}
                alt="Suasana mencatat kajian dan evaluasi digital"
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#070b14]/60 via-[#070b14]/30 to-[#070b14]/88"
            />

            <motion.div
              style={{ y: heroTextY, opacity: heroTextOpacity }}
              className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-6 sm:px-10 pb-20 sm:pb-28 pt-28"
            >
              <div className="max-w-4xl space-y-7 sm:space-y-9">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-blue-200/90">
                  Evaluasi Kajian Intensif
                </p>

                <h1
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-[2.4rem] sm:text-6xl lg:text-[4.5rem] font-normal leading-[1.18] tracking-[0.005em] text-white"
                >
                  Lebih dari Sekadar{" "}
                  <span className="italic text-orange-300">&ldquo;Jiping&rdquo;</span>.
                  <br />
                  Ikat Ilmu dengan Muroja&apos;ah Terukur.
                </h1>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 pt-2">
                  <p className="max-w-md text-sm sm:text-base leading-[1.9] text-slate-200/85">
                    Pendamping kajian rutin agar peserta aktif mencatat dan
                    pengajar tahu persis materi mana yang belum mengakar.
                  </p>

                  <div className="flex items-center gap-3.5 shrink-0">
                    <Link
                      href={tujuanUtama}
                      className="group inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 px-7 py-3 text-sm font-semibold transition-all"
                    >
                      <span>Mulai Evaluasi</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <a
                      href="#peta-pemahaman"
                      className="inline-flex min-h-[52px] items-center gap-2 rounded-full backdrop-blur-xl bg-white/10 hover:bg-white/20 border border-white/25 px-6 py-3 text-sm font-medium text-white transition-all"
                    >
                      <span>Lihat Fitur</span>
                      <ArrowDown className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* ================================================================ *
           *  BAGIAN 01 — PINNED HORIZONTAL SCROLL DECK (HP & DESKTOP)         *
           *  + MULTI-LAYER VERTICAL PARALLAX PNG (BELAKANG & DEPAN CARD)      *
           * ================================================================ */}
          <section
            id="peta-pemahaman"
            ref={deckRef}
            className="relative z-20 scroll-mt-16 rounded-t-[2.25rem] sm:rounded-t-[3.25rem] bg-[#f8f9fb] dark:bg-[#090e1a] border-t border-white/70 dark:border-white/10 shadow-[0_-30px_90px_rgba(0,0,0,0.45)] h-[215dvh]"
          >
            <div className="sticky top-0 h-[100dvh] flex flex-col justify-center pt-16 sm:pt-20 pb-4 sm:pb-8 overflow-hidden">
              {/* DEPTH LAYER BELAKANG CARD (z-0, Parallax Vertikal Lambat — Terlihat Samar di Balik Frosted Glass) */}
              <motion.div
                style={{ y: deckBgPngY, rotate: deckBgPngRotate }}
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 right-[-8%] sm:right-[4%] z-0 w-56 sm:w-80 lg:w-[400px] opacity-45 dark:opacity-55 will-change-transform"
              >
                <Image
                  src="/landing/obj-prisma-arsitektur.png"
                  alt=""
                  width={447}
                  height={560}
                  className="h-auto w-full object-contain"
                />
              </motion.div>

              {/* Header Editorial + Chapter Progress Indicator (Tampil di HP & Desktop) */}
              <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-10 mb-4 sm:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
                <div className="space-y-1 sm:space-y-2">
                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-[#2563eb] dark:text-blue-400">
                    01 — Peta Pemahaman
                  </span>
                  <h2
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-xl sm:text-4xl font-normal leading-[1.2] text-slate-900 dark:text-white"
                  >
                    Terpantau Langsung.{" "}
                    <span className="italic text-slate-400 dark:text-slate-500">
                      Tepat Sasaran.
                    </span>
                  </h2>
                </div>

                {/* Spatial Affordance: Counter 01/02 + Horizontal Progress Bar (HP & Desktop) */}
                <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs">
                    <span
                      className={`font-medium transition-colors ${
                        slideDeck === 1
                          ? "text-slate-900 dark:text-white font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      Analisis Pengajar
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">→</span>
                    <span
                      className={`font-medium transition-colors ${
                        slideDeck === 2
                          ? "text-slate-900 dark:text-white font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      Sertifikat Peserta
                    </span>
                    <span className="ml-1 sm:ml-2 font-mono text-[11px] sm:text-xs font-semibold text-[#2563eb] dark:text-blue-400">
                      0{slideDeck} / 02
                    </span>
                  </div>
                  <div className="h-[2px] w-44 sm:w-56 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <motion.div
                      style={{ scaleX: progresDeck, transformOrigin: "0% 50%" }}
                      className="h-full w-full bg-gradient-to-r from-[#2563eb] via-orange-500 to-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* MIDGROUND: PINNED HORIZONTAL TRACK (z-10, Aktif di HP & Desktop, Slide 2 Peeking 10vw di Kanan!) */}
              <div className="relative z-10 w-full overflow-hidden">
                <motion.div
                  style={{ x: deckX }}
                  className="flex w-[180%] items-stretch will-change-transform"
                >
                  {/* SLIDE 01 (90vw) */}
                  <div className="w-1/2 shrink-0 pl-4 pr-2.5 sm:pl-10 sm:pr-6 xl:pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))] xl:pr-8">
                    {slideAnalisis}
                  </div>
                  {/* SLIDE 02 (90vw — Mengintip 10vw di Kanan Saat Slide 01 Aktif) */}
                  <div className="w-1/2 shrink-0 pl-2.5 pr-4 sm:pl-6 sm:pr-10 xl:pl-8 xl:pr-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">
                    {slideSertifikat}
                  </div>
                </motion.div>
              </div>

              {/* DEPTH LAYER DEPAN CARD (z-30, Parallax Vertikal Cepat — Melayang di Depan Card!) */}
              <motion.div
                style={{ y: deckFgPngY, rotate: deckFgPngRotate }}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 left-2 sm:left-[4%] z-30 w-16 sm:w-24 lg:w-28 drop-shadow-[0_24px_36px_rgba(15,23,42,0.38)] will-change-transform"
              >
                <Image
                  src="/landing/obj-prisma-arsitektur.png"
                  alt=""
                  width={447}
                  height={560}
                  className="h-auto w-full object-contain"
                />
              </motion.div>
            </div>
          </section>
        </div>

        {/* ================================================================== *
         *  BAGIAN 02 — PINNED SCROLL TEXT REVEAL (MINIMALIS + PNG KITAB)      *
         * ================================================================== */}
        <section
          id="jebakan-jiping"
          ref={jipingRef}
          className="relative z-20 scroll-mt-16 h-[240dvh] w-full bg-[#070b14]"
        >
          <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center pt-20 sm:pt-24 pb-8 sm:pb-12">
            {/* Foto Latar Penuh dengan Parallax Halus */}
            <motion.div
              aria-hidden="true"
              style={{ y: jipingBgY }}
              className="pointer-events-none absolute -inset-y-24 inset-x-0 will-change-transform"
            >
              <Image
                src="/landing/story-jiping.jpg"
                alt=""
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover object-center opacity-50"
              />
            </motion.div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070b14]/88 via-[#070b14]/75 to-[#070b14]/92"
            />

            {/* FLOATING CUTOUT PNG — KITAB & PENA BERGERAK DENGAN PARALLAX */}
            <motion.div
              style={{ y: kitabY, rotate: kitabRotate }}
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute right-[4%] xl:right-[7%] top-1/2 -translate-y-1/2 z-10 w-64 xl:w-80 drop-shadow-[0_40px_60px_rgba(0,0,0,0.65)] will-change-transform"
            >
              <Image
                src="/landing/obj-kitab-pena.png"
                alt=""
                width={560}
                height={500}
                className="h-auto w-full object-contain"
              />
            </motion.div>

            {/* Ruang Kosong Sangat Lega — Hanya 1 Narasi Tajam */}
            <div className="relative z-20 mx-auto w-full max-w-6xl px-6 sm:px-10">
              <div className="max-w-3xl space-y-6 sm:space-y-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
                    02 — Mengapa Ini Dibutuhkan
                  </span>
                  <motion.span
                    style={{ opacity: jipingHintOpacity }}
                    className="text-xs text-slate-400"
                  >
                    Terus scroll ↓
                  </motion.span>
                </div>

                <NarasiJipingReveal
                  progres={progresJiping}
                  teks="Hadir di majelis, menyimak tenang, lalu pulang tanpa sebaris catatan. Kebiasaan 'jiping' — ngaji kuping — membuat faidah ilmu perlahan menguap sebelum sempat diamalkan."
                />

                {/* Garis Progres Tipis */}
                <div className="h-[2px] w-full max-w-md overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    style={{ scaleX: progresJiping, transformOrigin: "0% 50%" }}
                    className="h-full w-full bg-gradient-to-r from-orange-400 via-blue-400 to-emerald-400"
                  />
                </div>

                {/* Satu Baris Ringkas Muncul Setelah Semua Kata Terungkap */}
                <motion.p
                  style={{ opacity: jipingTakeawayOpacity, y: jipingTakeawayY }}
                  className="text-sm sm:text-base tracking-[0.18em] uppercase text-slate-300"
                >
                  Catat · Muroja&apos;ah · Ukur Pemahaman
                </motion.p>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================== *
         *  BAGIAN 03 — LIVE CONNECTED SANDBOX (AKSI PESERTA ↔ REAKSI PENGAJAR)*
         *  (Interaktif penuh di HP & Desktop tanpa sticky-scroll yg patah)    *
         * ================================================================== */}
        <section
          id="cara-kerja"
          className="relative z-20 scroll-mt-16 bg-[#f8f9fb] dark:bg-[#090e1a] py-24 sm:py-36"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-10 space-y-10 sm:space-y-14">
            {/* Header + Bar Tombol Skenario Interaktif */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7">
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[#2563eb] dark:text-blue-400">
                  03 — Simulasi Cara Kerja
                </span>
                <h2
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-3xl sm:text-5xl font-normal leading-[1.2] text-slate-900 dark:text-white"
                >
                  Coba Langsung.{" "}
                  <span className="italic text-slate-400 dark:text-slate-500">
                    Lihat Reaksi Sistem.
                  </span>
                </h2>
                <p className="max-w-xl text-xs sm:text-sm leading-[1.85] text-slate-600 dark:text-slate-300">
                  Klik jawaban atau tekan tombol skenario di bawah — setiap aksi
                  di layar peserta langsung terpantau real-time di monitor
                  pengajar.
                </p>
              </div>

              {/* 3 Tombol Skenario Nyata (Bisa Dicoba Langsung di HP & Desktop) */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleOffline}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold border transition-all cursor-pointer ${
                    isOffline
                      ? "bg-[#ea580c] text-white border-[#ea580c] shadow-md"
                      : "bg-white dark:bg-white/[0.06] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-white/15 hover:border-slate-400"
                  }`}
                >
                  {isOffline ? (
                    <>
                      <Wifi className="h-3.5 w-3.5" />
                      <span>Sambungkan Sinyal</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-3.5 w-3.5 text-[#ea580c]" />
                      <span>Simulasi Sinyal Putus</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={picuPindahTab}
                  className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-white/[0.06] hover:bg-orange-50 dark:hover:bg-orange-500/15 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-white/15 hover:border-orange-400 px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-[#ea580c]" />
                  <span>
                    Simulasi Pindah Tab{pelanggaran > 0 ? ` (${pelanggaran}/3)` : ""}
                  </span>
                </button>

                {(pelanggaran > 0 || isOffline) && (
                  <button
                    type="button"
                    onClick={resetSesiDemo}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer hover:opacity-90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Sesi</span>
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Thumb-Zone Switcher (< lg): Pindah Cepat HP Peserta ↔ Monitor Pengajar */}
            <div className="lg:hidden grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-200/80 dark:bg-white/[0.07] p-1.5 border border-slate-300/60 dark:border-white/10">
              <button
                type="button"
                onClick={() => setTabSistem("peserta")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  tabSistem === "peserta"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Layar Peserta</span>
              </button>
              <button
                type="button"
                onClick={() => setTabSistem("pengajar")}
                className={`relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  tabSistem === "pengajar"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Monitor Pengajar</span>
                {pelanggaran > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ea580c] px-1 font-mono text-[9px] font-bold text-white animate-pulse">
                    {pelanggaran}
                  </span>
                )}
              </button>
            </div>

            {/* PANGGUNG DUAL TERHUBUNG: Desktop (Berdampingan), HP (Sesuai Tab Aktif) */}
            <div className="relative rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-slate-200/65 via-white to-blue-50/60 dark:from-white/[0.04] dark:via-[#0d1426] dark:to-blue-950/20 border border-slate-200/80 dark:border-white/10 p-5 sm:p-8 lg:p-10">
              <div className="grid gap-8 lg:grid-cols-12 items-center">
                {/* === KIRI: MOCKUP LAYAR HP PESERTA === */}
                <div
                  className={`${
                    tabSistem === "peserta" ? "flex" : "hidden lg:flex"
                  } lg:col-span-5 flex-col items-center gap-3`}
                >
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    <Smartphone className="h-3.5 w-3.5 text-[#2563eb]" />
                    <span>Layar Peserta · Ahmad Fauzan</span>
                  </div>

                  {/* Frame Smartphone */}
                  <div className="w-full max-w-[335px] rounded-[2.4rem] bg-[#0b1120] p-2.5 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.5)] ring-1 ring-white/15">
                    <div className="overflow-hidden rounded-[1.85rem] bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white">
                      {/* Status Bar HP + Dynamic Island */}
                      <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>20:14</span>
                        <span className="h-3.5 w-16 rounded-full bg-slate-950" />
                        <span
                          className={`flex items-center gap-1 ${
                            isOffline
                              ? "text-[#ea580c]"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {isOffline ? (
                            <WifiOff className="h-3 w-3" />
                          ) : (
                            <Wifi className="h-3 w-3" />
                          )}
                          {isOffline ? "Offline" : "5G"}
                        </span>
                      </div>

                      {/* Header Ruang Ujian HP */}
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 px-4 py-2.5">
                        <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#1e3a8a] dark:text-blue-300">
                          <Clock className="h-3.5 w-3.5" />
                          {menitStr}:{detikStr}
                        </div>

                        <div className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 dark:bg-white/10 p-0.5">
                          {(
                            [
                              ["kecil", "A-"],
                              ["normal", "A"],
                              ["besar", "A+"],
                            ] as const
                          ).map(([k, l]) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => setSkalaFont(k)}
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-all cursor-pointer ${
                                skalaFont === k
                                  ? "bg-white text-slate-950 shadow-xs"
                                  : "text-slate-500 dark:text-slate-300"
                              }`}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Banner Dinamis: Peringatan Pelanggaran atau Offline */}
                      <AnimatePresence>
                        {pelanggaran > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-orange-500/15 border-b border-orange-500/30 px-4 py-2 text-[11px] font-medium text-[#ea580c] dark:text-orange-300 flex items-center justify-between gap-2"
                          >
                            <span className="flex items-center gap-1.5">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                              Pindah tab tercatat ({pelanggaran}/3)
                            </span>
                            <button
                              type="button"
                              onClick={() => setTabSistem("pengajar")}
                              className="lg:hidden underline font-semibold shrink-0 cursor-pointer"
                            >
                              Cek Monitor →
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <AnimatePresence>
                        {isOffline && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-slate-900 dark:bg-orange-950/60 px-4 py-2 text-[11px] text-orange-200 flex items-center gap-1.5"
                          >
                            <WifiOff className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                            <span>Sinyal putus · Jawaban aman di cache lokal</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Konten Soal di Layar HP */}
                      <div className="p-4 space-y-3.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono text-slate-400">
                            TERJAWAB {String(soalTerjawab).padStart(2, "0")} / 10
                          </span>
                          <span
                            className={`font-medium ${
                              isOffline
                                ? "text-[#ea580c]"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {sinkronBaru
                              ? "✓ Tersinkron ke server"
                              : tersimpan
                              ? isOffline
                                ? "✓ Disimpan offline"
                                : "✓ Tersimpan barusan"
                              : isOffline
                              ? "● Cache offline"
                              : "● Auto-save"}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <p
                            dir="rtl"
                            className={`font-serif text-slate-900 dark:text-white leading-loose ${
                              skalaFont === "kecil"
                                ? "text-base"
                                : skalaFont === "besar"
                                ? "text-2xl"
                                : "text-xl"
                            }`}
                          >
                            قَيِّدُوا الْعِلْمَ بِالْكِتَابِ
                          </p>
                          <p
                            className={`font-medium leading-relaxed text-slate-700 dark:text-slate-200 ${
                              skalaFont === "kecil"
                                ? "text-xs"
                                : skalaFont === "besar"
                                ? "text-[15px]"
                                : "text-[13px]"
                            }`}
                          >
                            Langkah terbaik agar faidah kajian tidak mudah
                            menguap adalah...
                          </p>
                        </div>

                        <div className="space-y-2">
                          {OPSI_DEMO.map((o) => {
                            const aktif = opsiAktif === o.label;
                            return (
                              <button
                                key={o.label}
                                type="button"
                                onClick={() => pilihOpsi(o.label)}
                                className={`w-full text-left flex items-center gap-2.5 rounded-xl p-2.5 border transition-all cursor-pointer ${
                                  aktif
                                    ? "border-[#2563eb] bg-blue-50/80 dark:bg-blue-500/15"
                                    : "border-slate-200/80 dark:border-white/10 hover:border-slate-300"
                                }`}
                              >
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                                    aktif
                                      ? "bg-[#2563eb] text-white"
                                      : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                                  }`}
                                >
                                  {aktif ? <Check className="h-3 w-3" /> : o.label}
                                </span>
                                <span className="text-xs leading-snug text-slate-700 dark:text-slate-200">
                                  {o.teks}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* === KANAN: MONITOR PROCTOR PENGAJAR (TERHUBUNG REAL-TIME) === */}
                <div
                  className={`${
                    tabSistem === "pengajar" ? "flex" : "hidden lg:flex"
                  } lg:col-span-7 flex-col gap-3`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-2">
                      <Monitor className="h-3.5 w-3.5 text-[#ea580c]" />
                      <span>Monitor Pengajar · Sinkron Live</span>
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Terhubung
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#0c1222] p-2 sm:p-2.5 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.5)] ring-1 ring-white/15">
                    <div className="overflow-hidden rounded-xl bg-[#0f172a] border border-white/10 text-white">
                      {/* Top Bar Monitor dengan Tombol Interaktif Sungguhan */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b1120] px-4 py-3 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                          <span className="font-mono text-[11px] text-slate-300">
                            Live Proctor · 42 Aktif
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={resetSesiDemo}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] text-slate-100 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Reset Sesi
                          </button>
                          <button
                            type="button"
                            onClick={eksporDemo}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                          >
                            <FileSpreadsheet className="h-3 w-3" />
                            {eksporSukses ? "✓ Siap (.xlsx)" : ".xlsx"}
                          </button>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-4">
                        {/* Grid Peserta Live — Kartu #1 (Ahmad Fauzan) Bereaksi Real-Time! */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {PESERTA_PROCTOR.map((p, idx) => {
                            const adalahDemo = idx === 0;
                            const statusAktual = adalahDemo
                              ? pelanggaran > 0
                                ? "peringatan"
                                : isOffline
                                ? "offline"
                                : "fokus"
                              : p.status;
                            const progresAktual = adalahDemo
                              ? `${String(soalTerjawab).padStart(2, "0")}/10`
                              : p.progres;

                            return (
                              <div
                                key={p.nama}
                                className={`rounded-xl border p-2.5 sm:p-3 space-y-1.5 transition-all duration-300 ${
                                  adalahDemo
                                    ? statusAktual === "peringatan"
                                      ? "bg-orange-500/15 border-orange-500/60 ring-1 ring-orange-400/40"
                                      : statusAktual === "offline"
                                      ? "bg-slate-800/80 border-orange-400/40"
                                      : "bg-blue-500/10 border-blue-400/50 ring-1 ring-blue-400/30"
                                    : statusAktual === "peringatan"
                                    ? "bg-orange-500/10 border-orange-500/35"
                                    : "bg-white/[0.03] border-white/10"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold">
                                    {p.inisial}
                                  </span>
                                  {adalahDemo && (
                                    <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[8.5px] font-mono font-semibold text-blue-300">
                                      DEMO ANDA
                                    </span>
                                  )}
                                  <span
                                    className={`h-2 w-2 rounded-full ${
                                      statusAktual === "peringatan"
                                        ? "bg-[#ea580c] animate-ping"
                                        : statusAktual === "offline"
                                        ? "bg-orange-400"
                                        : statusAktual === "selesai"
                                        ? "bg-blue-400"
                                        : "bg-emerald-400"
                                    }`}
                                  />
                                </div>
                                <div>
                                  <p className="text-[11px] sm:text-xs font-semibold truncate">
                                    {p.nama}
                                  </p>
                                  <p className="font-mono text-[9.5px] sm:text-[10px] text-slate-400">
                                    {progresAktual} ·{" "}
                                    <span
                                      className={
                                        statusAktual === "peringatan"
                                          ? "text-orange-300 font-semibold"
                                          : statusAktual === "offline"
                                          ? "text-orange-300"
                                          : statusAktual === "selesai"
                                          ? "text-blue-300"
                                          : "text-emerald-300"
                                      }
                                    >
                                      {adalahDemo && pelanggaran > 0
                                        ? `${pelanggaran}/3 Tab`
                                        : statusAktual === "offline"
                                        ? "Offline"
                                        : statusAktual === "peringatan"
                                        ? "1x Tab"
                                        : statusAktual === "selesai"
                                        ? "Selesai"
                                        : "Fokus"}
                                    </span>
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Live Audit Log Feed (Masuk Otomatis Saat Tombol Skenario Diklik) */}
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400">
                            Audit Log Real-Time
                          </p>
                          <div className="space-y-1.5">
                            <AnimatePresence initial={false}>
                              {logAudit.slice(0, 3).map((item) => (
                                <motion.div
                                  key={item.id}
                                  initial={{ opacity: 0, y: -8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.22 }}
                                  className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-[11px] ${
                                    item.tipe === "peringatan"
                                      ? "bg-orange-500/15 border-orange-500/35 text-orange-200"
                                      : item.tipe === "sukses"
                                      ? "bg-emerald-500/12 border-emerald-500/30 text-emerald-200"
                                      : "bg-white/[0.04] border-white/10 text-slate-300"
                                  }`}
                                >
                                  <span className="truncate">{item.pesan}</span>
                                  <span className="font-mono text-[10px] opacity-75 shrink-0">
                                    {item.waktu} WIB
                                  </span>
                                </motion.div>
                              ))}
                            </AnimatePresence>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================== *
         *  EPILOG — MULTI-LAYER CINEMATIC PARALLAX + FLOATING PNG LENTERA     *
         * ================================================================== */}
        <section
          id="mulai"
          ref={epilogRef}
          className="relative z-20 scroll-mt-16 min-h-[95dvh] w-full overflow-hidden flex items-center justify-center px-6 sm:px-10 pt-32 pb-24 bg-[#070b14]"
        >
          {/* LAYER 1: Foto Latar Penuh dengan Parallax Penuh 0→1 + Scale */}
          <motion.div
            aria-hidden="true"
            style={{ y: epilogBgY, scale: epilogBgScale }}
            className="pointer-events-none absolute -top-[25%] inset-x-0 h-[150%] will-change-transform"
          >
            <Image
              src="/landing/epilog-parallax.jpg"
              alt=""
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b14]/92 via-[#070b14]/45 to-[#070b14]/75"
          />

          {/* LAYER 2: Foreground Cutout PNG Lentera (Kecepatan Parallax Berbeda!) */}
          <motion.div
            style={{ y: lenteraY, rotate: lenteraRotate }}
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute right-[6%] lg:right-[10%] top-[16%] z-20 w-36 lg:w-48 drop-shadow-[0_30px_50px_rgba(0,0,0,0.65)] will-change-transform"
          >
            <Image
              src="/landing/obj-lentera-ilmu.png"
              alt=""
              width={421}
              height={560}
              className="h-auto w-full object-contain"
            />
          </motion.div>

          {/* LAYER 3: Kartu Kaca Frosted Minimalis & Lega */}
          <div className="relative z-10 w-full max-w-2xl rounded-[2.25rem] backdrop-blur-2xl bg-white/[0.1] border border-white/25 p-9 sm:p-16 text-center text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3),0_32px_90px_rgba(0,0,0,0.65)] space-y-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-blue-200">
              Siap Dipasang di HP (PWA)
            </p>

            <h2
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-3xl sm:text-5xl font-normal leading-[1.2] text-white"
            >
              Jadikan Setiap Majelis Ilmu Lebih Berbekas.
            </h2>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href={tujuanUtama}
                className="group inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 px-8 py-3 text-sm font-semibold transition-all"
              >
                <span>
                  {sudahLogin ? "Buka Ruang Ujian" : "Mulai Evaluasi Sekarang"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              {pengaturan.leaderboard_publik && (
                <Link
                  href="/leaderboard"
                  className="inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2 rounded-full backdrop-blur-xl bg-white/10 hover:bg-white/20 border border-white/30 px-7 py-3 text-sm font-medium text-white transition-all"
                >
                  <Trophy className="h-4 w-4 text-orange-300" />
                  <span>Papan Peringkat</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer Minimalis */}
      <footer className="relative z-20 bg-[#070b14] border-t border-white/10 py-9 text-xs text-slate-400">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            &copy; {new Date().getFullYear()} {pengaturan.nama_situs}. Evaluasi
            &amp; Muroja&apos;ah Kajian Terukur.
          </p>
          <div className="flex items-center gap-7">
            <a href="#peta-pemahaman" className="hover:text-white transition-colors">
              Peta Pemahaman
            </a>
            <a href="#jebakan-jiping" className="hover:text-white transition-colors">
              Jebakan Jiping
            </a>
            <Link href={tujuanUtama} className="text-white font-semibold hover:underline">
              {sudahLogin ? "Dasbor" : "Masuk"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
