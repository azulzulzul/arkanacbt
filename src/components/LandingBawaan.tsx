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
  Check,
  Clock,
  FileSpreadsheet,
  QrCode,
  RotateCcw,
  ShieldCheck,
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
 *  DATA DUMMY KAYA UNTUK VISUALISASI FITUR                                   *
 * ========================================================================== */
interface ButirDummy {
  no: string;
  persen: number;
  topik: string;
  rekomendasi: string;
  status: "kritis" | "sedang" | "kuat";
}

const DATA_ANALISIS: Record<
  "fikih" | "aqidah",
  {
    judul: string;
    peserta: number;
    rataRata: string;
    kritisCount: number;
    defaultNo: string;
    butir: ButirDummy[];
  }
> = {
  fikih: {
    judul: "Fikih Ibadah — Thaharah & Shalat",
    peserta: 84,
    rataRata: "78.4",
    kritisCount: 2,
    defaultNo: "04",
    butir: [
      { no: "01", persen: 92, topik: "Rukun wudhu yang disepakati", rekomendasi: "Dikuasai sangat baik", status: "kuat" },
      { no: "02", persen: 88, topik: "Pembagian air mutlak & musta'mal", rekomendasi: "Dikuasai dengan baik", status: "kuat" },
      { no: "03", persen: 74, topik: "Tata cara tayammum saat uzur", rekomendasi: "Cukup dipahami jamaah", status: "sedang" },
      { no: "04", persen: 32, topik: "Syarat sah vs syarat wajib shalat", rekomendasi: "Perlu ditegaskan ulang pekan depan", status: "kritis" },
      { no: "05", persen: 81, topik: "Batas waktu shalat fardhu", rekomendasi: "Dikuasai dengan baik", status: "kuat" },
      { no: "06", persen: 67, topik: "Sujud sahwi sebelum & sesudah salam", rekomendasi: "Perlu 1 contoh kasus tambahan", status: "sedang" },
      { no: "07", persen: 94, topik: "Niat dan takbiratul ihram", rekomendasi: "Dikuasai sangat baik", status: "kuat" },
      { no: "08", persen: 41, topik: "Masbuq dalam shalat berjamaah", rekomendasi: "Perlu praktik singkat di majelis", status: "kritis" },
      { no: "09", persen: 76, topik: "Pembatal wudhu menurut jumhur", rekomendasi: "Cukup dipahami jamaah", status: "sedang" },
      { no: "10", persen: 89, topik: "Adab menuju masjid & shaf", rekomendasi: "Dikuasai dengan baik", status: "kuat" },
    ],
  },
  aqidah: {
    judul: "Ushul Aqidah — Pengantar Tauhid",
    peserta: 96,
    rataRata: "82.6",
    kritisCount: 1,
    defaultNo: "06",
    butir: [
      { no: "01", persen: 95, topik: "Adab penuntut ilmu di majelis", rekomendasi: "Dikuasai sangat baik", status: "kuat" },
      { no: "02", persen: 86, topik: "Makna syahadat secara bahasa & istilah", rekomendasi: "Dikuasai dengan baik", status: "kuat" },
      { no: "03", persen: 79, topik: "Pembagian tauhid dan penerapannya", rekomendasi: "Dipahami dengan baik", status: "sedang" },
      { no: "04", persen: 91, topik: "Rukun iman yang enam", rekomendasi: "Dikuasai sangat baik", status: "kuat" },
      { no: "05", persen: 84, topik: "Keutamaan ikhlas dalam beramal", rekomendasi: "Dikuasai dengan baik", status: "kuat" },
      { no: "06", persen: 36, topik: "Dua syarat diterimanya amal & konsekuensinya", rekomendasi: "Perlu ditegaskan ulang pekan depan", status: "kritis" },
      { no: "07", persen: 72, topik: "Konsep tawakkal dan ikhtiar", rekomendasi: "Cukup dipahami jamaah", status: "sedang" },
      { no: "08", persen: 88, topik: "Hakikat ibadah hati, lisan, dan anggota badan", rekomendasi: "Dikuasai dengan baik", status: "kuat" },
      { no: "09", persen: 90, topik: "Bahaya riya dalam ketaatan", rekomendasi: "Dikuasai sangat baik", status: "kuat" },
      { no: "10", persen: 93, topik: "Buah keimanan dalam keseharian", rekomendasi: "Dikuasai sangat baik", status: "kuat" },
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

  // Interaktif Bagian 01 (Laptop Monitor Analisis Butir Soal)
  const [tabAnalisis, setTabAnalisis] = useState<"fikih" | "aqidah">("fikih");
  const [soalAktif, setSoalAktif] = useState<string>("04");

  // Interaktif Bagian 03 (Device Mockup Peserta ↔ Pengajar)
  const [tabSistem, setTabSistem] = useState<"peserta" | "pengajar">("peserta");
  const [skalaFont, setSkalaFont] = useState<"kecil" | "normal" | "besar">("normal");
  const [opsiAktif, setOpsiAktif] = useState("A");
  const [tersimpan, setTersimpan] = useState(false);
  const [detikTimer, setDetikTimer] = useState(872); // 14:32

  useEffect(() => {
    const id = setInterval(() => {
      setDetikTimer((s) => (s > 60 ? s - 1 : 872));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const menitStr = String(Math.floor(detikTimer / 60)).padStart(2, "0");
  const detikStr = String(detikTimer % 60).padStart(2, "0");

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

  // 1B. HORIZONTAL SCROLL DECK (BAGIAN 01 — AWWWARDS 2-SLIDE PINNED DECK)
  const deckRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresDeckRaw } = useScroll({
    target: deckRef,
    offset: ["start start", "end end"],
  });
  const progresDeck = useSpring(progresDeckRaw, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });
  // Track 180vw (2 slide @ 90vw): Slide 2 langsung mengintip 10vw di kanan (Awwwards peeking), lalu bergeser mulus ke Slide 2
  const deckX = useTransform(progresDeck, [0.06, 0.92], ["0%", "-44.44%"]);
  const segelX = useTransform(progresDeck, [0.15, 0.95], [44, -14]);
  const segelRotate = useTransform(progresDeck, [0.15, 0.95], [-10, 5]);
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

  // 3. PINNED SPLIT-STORY (BAGIAN 03)
  const splitStoryRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progresSplit } = useScroll({
    target: splitStoryRef,
    offset: ["start center", "end center"],
  });
  useMotionValueEvent(progresSplit, "change", (v) => {
    if (v > 0.5 && tabSistem !== "pengajar") {
      setTabSistem("pengajar");
    } else if (v <= 0.5 && tabSistem !== "peserta") {
      setTabSistem("peserta");
    }
  });

  // 4. EPILOG — TRUE MULTI-LAYER PARALLAX (offset ["start end", "end end"] agar penuh 0→1 di dasar halaman!)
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
  const butirTerpilih =
    analisis.butir.find((b) => b.no === soalAktif) ||
    analisis.butir.find((b) => b.no === analisis.defaultNo) ||
    analisis.butir[0];

  function gantiTabAnalisis(tab: "fikih" | "aqidah") {
    setTabAnalisis(tab);
    setSoalAktif(DATA_ANALISIS[tab].defaultNo);
  }

  function pilihOpsi(label: string) {
    setOpsiAktif(label);
    setTersimpan(true);
    setTimeout(() => setTersimpan(false), 1500);
  }

  /* ======================================================================== *
   *  SLIDE 01 & SLIDE 02 UNTUK HORIZONTAL SCROLL DECK (BAGIAN 01)            *
   * ======================================================================== */
  const slideAnalisis = (
    <div className="relative h-full w-full flex flex-col justify-center">
      {/* Cahaya Ambient Halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-blue-500/12 via-transparent to-orange-500/10 blur-3xl"
      />

      {/* Bezel Laptop Gelap Modern */}
      <div className="relative rounded-[1.5rem] sm:rounded-[2rem] bg-[#0c1222] p-2 sm:p-3.5 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/10 dark:ring-white/15">
        <div className="overflow-hidden rounded-[1.1rem] sm:rounded-[1.45rem] bg-[#0f172a] border border-white/10 text-white">
          {/* Top Bar App */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-[#0b1120] px-4 sm:px-5 py-2.5 sm:py-3">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-orange-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-[11px] font-mono text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                arkana.id/admin/analisis-butir
              </div>
            </div>

            <div className="inline-flex rounded-full bg-white/[0.07] p-0.5 text-[11px] sm:text-xs font-medium">
              <button
                type="button"
                onClick={() => gantiTabAnalisis("fikih")}
                className={`rounded-full px-3 py-1 transition-all cursor-pointer ${
                  tabAnalisis === "fikih"
                    ? "bg-white text-slate-950 font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Fikih Ibadah
              </button>
              <button
                type="button"
                onClick={() => gantiTabAnalisis("aqidah")}
                className={`rounded-full px-3 py-1 transition-all cursor-pointer ${
                  tabAnalisis === "aqidah"
                    ? "bg-white text-slate-950 font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Ushul Aqidah
              </button>
            </div>
          </div>

          {/* Isi Layar Dashboard */}
          <div className="p-4 sm:p-7 space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-blue-300">
                  Untuk Pengajar · Klik Batang untuk Detail
                </p>
                <h3
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="mt-1 text-xl sm:text-2xl font-normal text-white"
                >
                  {analisis.judul}
                </h3>
              </div>

              <div className="flex items-center gap-5 sm:gap-7">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Peserta
                  </p>
                  <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-white">
                    {analisis.peserta}
                  </p>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Rata-rata
                  </p>
                  <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-emerald-400">
                    {analisis.rataRata}
                  </p>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Perlu Ulang
                  </p>
                  <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-orange-400">
                    {analisis.kritisCount} Soal
                  </p>
                </div>
              </div>
            </div>

            {/* Grafik Batang Interaktif 10 Soal */}
            <div className="relative pt-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-[56%] border-t border-dashed border-white/10 flex justify-end"
              >
                <span className="-mt-4 text-[10px] font-mono text-slate-500">
                  Ambang 50%
                </span>
              </div>

              <div className="grid grid-cols-10 gap-1.5 sm:gap-3 items-end h-36 sm:h-44 pt-4">
                {analisis.butir.map((b, idx) => {
                  const aktif = butirTerpilih.no === b.no;
                  const warnaBar =
                    b.status === "kritis"
                      ? "from-[#ea580c] to-orange-400"
                      : b.status === "kuat"
                      ? "from-emerald-600 to-emerald-400"
                      : "from-[#2563eb] to-blue-400";

                  return (
                    <button
                      key={`${tabAnalisis}-${b.no}`}
                      type="button"
                      onClick={() => setSoalAktif(b.no)}
                      className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`font-mono text-[9px] sm:text-[11px] tabular-nums transition-opacity ${
                          aktif
                            ? b.status === "kritis"
                              ? "text-orange-300 font-bold opacity-100"
                              : "text-white font-bold opacity-100"
                            : "text-slate-400 opacity-70 group-hover:opacity-100"
                        }`}
                      >
                        {b.persen}%
                      </span>

                      <div className="relative w-full h-full flex items-end justify-center">
                        <motion.div
                          key={`${tabAnalisis}-bar-${b.no}`}
                          initial={{ height: 0 }}
                          whileInView={{ height: `${b.persen}%` }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.7,
                            delay: idx * 0.035,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`w-full max-w-[30px] rounded-t-md bg-gradient-to-t ${warnaBar} transition-all duration-300 ${
                            aktif
                              ? "ring-2 ring-white ring-offset-2 ring-offset-[#0f172a] opacity-100 shadow-[0_0_20px_rgba(234,88,12,0.45)]"
                              : "opacity-55 group-hover:opacity-90"
                          }`}
                        />
                      </div>

                      <span
                        className={`font-mono text-[9px] sm:text-[10px] ${
                          aktif ? "text-white font-semibold" : "text-slate-500"
                        }`}
                      >
                        #{b.no}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Callout Diagnostik Real-Time */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${tabAnalisis}-${butirTerpilih.no}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 sm:p-4 ${
                  butirTerpilih.status === "kritis"
                    ? "bg-orange-500/10 border-orange-500/30"
                    : "bg-white/[0.04] border-white/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                      butirTerpilih.status === "kritis"
                        ? "bg-[#ea580c] text-white"
                        : butirTerpilih.status === "kuat"
                        ? "bg-emerald-600 text-white"
                        : "bg-[#2563eb] text-white"
                    }`}
                  >
                    #{butirTerpilih.no}
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-white">
                      {butirTerpilih.topik}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-300">
                      {butirTerpilih.rekomendasi}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 self-start sm:self-center inline-flex items-center rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                    butirTerpilih.status === "kritis"
                      ? "bg-orange-500/20 text-orange-300"
                      : butirTerpilih.status === "kuat"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-blue-500/20 text-blue-300"
                  }`}
                >
                  {butirTerpilih.persen}% Benar
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Base / Lip Laptop Tipis */}
      <div
        aria-hidden="true"
        className="mx-auto h-2.5 w-[86%] rounded-b-2xl bg-gradient-to-b from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-800 shadow-md"
      />
    </div>
  );

  const slideSertifikat = (
    <div className="relative h-full w-full flex flex-col justify-center">
      {/* Cahaya Ambient Halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500/12 via-transparent to-blue-500/12 blur-3xl"
      />

      {/* Bezel Laptop Gelap Modern (Kembar dengan Slide 1 agar Scanning Mulus) */}
      <div className="relative rounded-[1.5rem] sm:rounded-[2rem] bg-[#0c1222] p-2 sm:p-3.5 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/10 dark:ring-white/15">
        <div className="overflow-hidden rounded-[1.1rem] sm:rounded-[1.45rem] bg-[#0f172a] border border-white/10 text-white">
          {/* Top Bar App */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-[#0b1120] px-4 sm:px-5 py-2.5 sm:py-3">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-orange-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-[11px] font-mono text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                arkana.id/sertifikat/verifikasi
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[11px] font-mono font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Terverifikasi QR
            </div>
          </div>

          {/* Isi Layar Dashboard Peserta */}
          <div className="p-4 sm:p-7 space-y-5 sm:space-y-6">
            {/* Header Judul + 3 KPI Ringkas (Selaras dengan Slide 1) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-emerald-300">
                  Untuk Peserta · Hasil Instan &amp; Papan Peringkat
                </p>
                <h3
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="mt-1 text-xl sm:text-2xl font-normal text-white"
                >
                  Nilai Instan &amp; Sertifikat Terverifikasi QR
                </h3>
              </div>

              <div className="flex items-center gap-5 sm:gap-7">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Nilai Akhir
                  </p>
                  <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-emerald-400">
                    96
                  </p>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Peringkat
                  </p>
                  <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-orange-400">
                    #1
                  </p>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Format
                  </p>
                  <p className="font-mono text-lg sm:text-xl font-semibold text-white">
                    PDF · PNG
                  </p>
                </div>
              </div>
            </div>

            {/* Area Visual Utama (Sejajar Tinggi dengan Grafik Batang Slide 1) */}
            <div className="grid gap-4 sm:gap-6 lg:grid-cols-12 items-center min-h-[168px] sm:min-h-[184px]">
              {/* Kiri: Preview Sertifikat + Floating PNG Segel 3D */}
              <div className="lg:col-span-7 relative">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#172554] via-[#111c3d] to-[#080d1a] p-4 sm:p-5 border border-white/15 shadow-xl">
                  <div className="rounded-xl border border-white/12 p-3.5 sm:p-4 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[9px] uppercase tracking-[0.26em] text-blue-200/80">
                        Sertifikat Kelulusan
                      </p>
                      <p
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        className="text-lg sm:text-2xl font-normal text-white"
                      >
                        Ahmad Fauzan
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-300">
                        Evaluasi Fikih Thaharah &amp; Shalat
                      </p>
                    </div>

                    <div className="rounded-lg bg-white p-2 text-slate-900 shadow-md shrink-0">
                      <QrCode className="h-10 w-10 sm:h-11 sm:w-11" />
                    </div>
                  </div>
                </div>

                {/* FLOATING CUTOUT PNG — SEGEL VERIFIKASI 3D */}
                <motion.div
                  style={{ x: segelX, rotate: segelRotate }}
                  className="pointer-events-none absolute -top-5 -right-2 sm:-right-3 z-20 w-16 sm:w-22 drop-shadow-[0_18px_24px_rgba(0,0,0,0.5)] will-change-transform"
                >
                  <Image
                    src="/landing/obj-segel-verifikasi.png"
                    alt="Segel verifikasi sertifikat"
                    width={260}
                    height={285}
                    className="h-auto w-full object-contain"
                  />
                </motion.div>
              </div>

              {/* Kanan: Mini Papan Peringkat Live */}
              <div className="lg:col-span-5 space-y-2">
                {[
                  { rank: "#1", nama: "Ahmad Fauzan", skor: "96", top: true },
                  { rank: "#2", nama: "Nadia Rahma", skor: "92", top: false },
                  { rank: "#3", nama: "Bilal Al-Fatih", skor: "89", top: false },
                ].map((r) => (
                  <div
                    key={r.rank}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border text-xs ${
                      r.top
                        ? "bg-blue-500/15 border-blue-400/35 text-white"
                        : "bg-white/[0.03] border-white/10 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          r.top ? "text-orange-300" : "text-slate-400"
                        }`}
                      >
                        {r.rank}
                      </span>
                      <span className={r.top ? "font-semibold" : ""}>
                        {r.nama}
                      </span>
                    </div>
                    <span className="font-mono font-semibold tabular-nums text-emerald-300">
                      {r.skor}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Callout Verifikasi Bawah (Selaras dengan Bar Diagnostik Slide 1) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 sm:p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Trophy className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-xs sm:text-sm font-medium text-white">
                    Keaslian sertifikat dapat dipindai publik via kode QR
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300">
                    Tersedia langsung untuk diunduh dalam format PDF cetak &amp; PNG siap bagikan
                  </p>
                </div>
              </div>

              <span className="shrink-0 self-start sm:self-center inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                Scan QR Valid
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Base / Lip Laptop Tipis */}
      <div
        aria-hidden="true"
        className="mx-auto h-2.5 w-[86%] rounded-b-2xl bg-gradient-to-b from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-800 shadow-md"
      />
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
           *  BAGIAN 01 — AWWWARDS PINNED HORIZONTAL SCROLL DECK (2 SLIDE)     *
           *  (Desktop: Sticky 100dvh + Partial Peeking + Spring Inertia;      *
           *   Mobile: Native Horizontal Touch Snap Carousel)                  *
           * ================================================================ */}
          <section
            id="peta-pemahaman"
            ref={deckRef}
            className="relative z-20 scroll-mt-16 rounded-t-[2.25rem] sm:rounded-t-[3.25rem] bg-[#f8f9fb] dark:bg-[#090e1a] border-t border-white/70 dark:border-white/10 shadow-[0_-30px_90px_rgba(0,0,0,0.45)] py-20 lg:py-0 lg:h-[210dvh]"
          >
            <div className="lg:sticky lg:top-0 lg:h-[100dvh] lg:flex lg:flex-col lg:justify-center lg:pt-20 lg:pb-8 overflow-hidden">
              {/* Header Editorial + Chapter Progress Indicator (Awwwards Affordance) */}
              <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 mb-8 lg:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#2563eb] dark:text-blue-400">
                    01 — Peta Pemahaman
                  </span>
                  <h2
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-2xl sm:text-4xl font-normal leading-[1.2] text-slate-900 dark:text-white"
                  >
                    Terpantau Langsung.{" "}
                    <span className="italic text-slate-400 dark:text-slate-500">
                      Tepat Sasaran.
                    </span>
                  </h2>
                </div>

                {/* Desktop Spatial Affordance: Counter 01/02 + Horizontal Progress Bar */}
                <div className="hidden lg:flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-3 text-xs">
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
                    <span className="ml-2 font-mono text-xs font-semibold text-[#2563eb] dark:text-blue-400">
                      0{slideDeck} / 02
                    </span>
                  </div>
                  <div className="h-[2px] w-56 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <motion.div
                      style={{ scaleX: progresDeck, transformOrigin: "0% 50%" }}
                      className="h-full w-full bg-gradient-to-r from-[#2563eb] via-orange-500 to-emerald-500"
                    />
                  </div>
                </div>

                {/* Mobile Swipe Hint */}
                <p className="lg:hidden text-xs font-medium text-slate-500 dark:text-slate-400">
                  Geser ke samping untuk melihat sertifikat →
                </p>
              </div>

              {/* DESKTOP: PINNED HORIZONTAL TRACK (180vw = 2 × 90vw, Slide 2 Peeking 10vw di Kanan!) */}
              <div className="hidden lg:block w-full overflow-hidden">
                <motion.div
                  style={{ x: deckX }}
                  className="flex w-[180%] items-stretch will-change-transform"
                >
                  {/* SLIDE 01 (90vw) */}
                  <div className="w-1/2 shrink-0 pl-10 pr-6 xl:pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))] xl:pr-8">
                    {slideAnalisis}
                  </div>
                  {/* SLIDE 02 (90vw — Mengintip 10vw di Kanan Saat Slide 01 Aktif) */}
                  <div className="w-1/2 shrink-0 pl-6 pr-10 xl:pl-8 xl:pr-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">
                    {slideSertifikat}
                  </div>
                </motion.div>
              </div>

              {/* MOBILE (< lg): NATIVE HORIZONTAL TOUCH SNAP CAROUSEL */}
              <div className="flex lg:hidden overflow-x-auto snap-x snap-mandatory gap-5 px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="w-[88vw] shrink-0 snap-center">
                  {slideAnalisis}
                </div>
                <div className="w-[88vw] shrink-0 snap-center">
                  {slideSertifikat}
                </div>
              </div>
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
         *  BAGIAN 03 — PINNED SPLIT-STORY (HP PESERTA ↔ LAPTOP PENGAJAR)      *
         * ================================================================== */}
        <section
          id="cara-kerja"
          className="relative z-20 scroll-mt-16 bg-[#f8f9fb] dark:bg-[#090e1a] py-28 sm:py-44"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-10 space-y-16 sm:space-y-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="space-y-5">
                <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[#2563eb] dark:text-blue-400">
                  03 — Cara Kerja Sistem
                </span>
                <h2
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-3xl sm:text-5xl font-normal leading-[1.2] text-slate-900 dark:text-white"
                >
                  Tenang di Genggaman,
                  <br />
                  <span className="italic text-slate-400 dark:text-slate-500">
                    Jujur dalam Pengawasan.
                  </span>
                </h2>
              </div>

              <div className="inline-flex self-start rounded-full bg-slate-200/80 dark:bg-white/[0.07] p-1.5 text-xs sm:text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setTabSistem("peserta")}
                  className={`rounded-full px-5 py-2.5 transition-all cursor-pointer ${
                    tabSistem === "peserta"
                      ? "bg-white text-slate-950 font-semibold shadow-sm"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Sisi Peserta
                </button>
                <button
                  type="button"
                  onClick={() => setTabSistem("pengajar")}
                  className={`rounded-full px-5 py-2.5 transition-all cursor-pointer ${
                    tabSistem === "pengajar"
                      ? "bg-white text-slate-950 font-semibold shadow-sm"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Sisi Pengajar
                </button>
              </div>
            </div>

            <div
              ref={splitStoryRef}
              className="grid gap-12 lg:grid-cols-12 lg:items-start"
            >
              {/* Kolom Kiri: Minimalis & Lega (Tanpa Daftar Bullet Panjang) */}
              <div className="lg:col-span-4 space-y-6 lg:space-y-10">
                <div
                  onClick={() => setTabSistem("peserta")}
                  className={`cursor-pointer lg:min-h-[60dvh] flex flex-col justify-center rounded-3xl p-7 border transition-all duration-500 ${
                    tabSistem === "peserta"
                      ? "bg-white dark:bg-white/[0.05] border-blue-200 dark:border-blue-500/35 shadow-sm opacity-100"
                      : "bg-transparent border-transparent opacity-40 hover:opacity-75"
                  }`}
                >
                  <div className="space-y-4">
                    <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#2563eb] dark:text-blue-400">
                      03.A · Layar Peserta
                    </span>
                    <h3
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      className="text-2xl sm:text-3xl font-normal leading-snug text-slate-900 dark:text-white"
                    >
                      Nyaman Dibaca di HP, Tetap Aman Saat Sinyal Lemah.
                    </h3>
                    <p className="text-sm leading-[1.9] text-slate-600 dark:text-slate-300">
                      Ukuran huruf A-/A+, teks Arab-Latin jernih, dan cadangan
                      jawaban offline otomatis di browser.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setTabSistem("pengajar")}
                  className={`cursor-pointer lg:min-h-[60dvh] flex flex-col justify-center rounded-3xl p-7 border transition-all duration-500 ${
                    tabSistem === "pengajar"
                      ? "bg-white dark:bg-white/[0.05] border-orange-200 dark:border-orange-500/35 shadow-sm opacity-100"
                      : "bg-transparent border-transparent opacity-40 hover:opacity-75"
                  }`}
                >
                  <div className="space-y-4">
                    <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#ea580c] dark:text-orange-400">
                      03.B · Monitor Pengajar
                    </span>
                    <h3
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      className="text-2xl sm:text-3xl font-normal leading-snug text-slate-900 dark:text-white"
                    >
                      Pengawasan Senyap &amp; Audit Otomatis.
                    </h3>
                    <p className="text-sm leading-[1.9] text-slate-600 dark:text-slate-300">
                      Soal teracak per peserta, perpindahan tab tercatat
                      berstempel waktu, dengan kendali reset dan ekspor Excel
                      1 klik.
                    </p>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: PINNED DEVICE STAGE (HP MOCKUP ↔ LAPTOP PROCTOR) */}
              <div className="lg:col-span-8 lg:sticky lg:top-24">
                <div className="relative flex min-h-[540px] items-center justify-center rounded-[2.25rem] bg-gradient-to-br from-slate-200/70 via-white to-blue-50/70 dark:from-white/[0.04] dark:via-[#0d1426] dark:to-blue-950/20 border border-slate-200/80 dark:border-white/10 p-6 sm:p-10">
                  <AnimatePresence mode="wait">
                    {tabSistem === "peserta" ? (
                      /* === MOCKUP LAYAR HP PESERTA INTERAKTIF === */
                      <motion.div
                        key="device-hp"
                        initial={{ opacity: 0, y: 18, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -18, scale: 0.97 }}
                        transition={{ duration: 0.3 }}
                        className="relative w-full max-w-[350px]"
                      >
                        {/* Frame Smartphone */}
                        <div className="rounded-[2.6rem] bg-[#0b1120] p-3 shadow-[0_32px_80px_-20px_rgba(15,23,42,0.55)] ring-1 ring-white/15">
                          <div className="overflow-hidden rounded-[2rem] bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white">
                            {/* Status Bar HP + Dynamic Island */}
                            <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              <span>20:14</span>
                              <span className="h-4 w-20 rounded-full bg-slate-950" />
                              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <Wifi className="h-3 w-3" />
                                100%
                              </span>
                            </div>

                            {/* Header Ruang Ujian HP */}
                            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 px-4 py-3">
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
                                        ? "bg-white dark:bg-white text-slate-950 shadow-xs"
                                        : "text-slate-500 dark:text-slate-300"
                                    }`}
                                  >
                                    {l}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Konten Soal di Layar HP */}
                            <div className="p-4 space-y-4">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-mono text-slate-400">
                                  SOAL 04 / 20
                                </span>
                                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                  {tersimpan ? "✓ Tersimpan barusan" : "● Auto-save"}
                                </span>
                              </div>

                              <div className="space-y-2">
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
                                      className={`w-full text-left flex items-center gap-2.5 rounded-xl p-3 border transition-all cursor-pointer ${
                                        aktif
                                          ? "border-[#2563eb] bg-blue-50/80 dark:bg-blue-500/15"
                                          : "border-slate-200/80 dark:border-white/10"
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
                      </motion.div>
                    ) : (
                      /* === MOCKUP LAYAR MONITOR PROCTOR PENGAJAR === */
                      <motion.div
                        key="device-proctor"
                        initial={{ opacity: 0, y: 18, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -18, scale: 0.97 }}
                        transition={{ duration: 0.3 }}
                        className="w-full"
                      >
                        <div className="rounded-2xl bg-[#0c1222] p-2.5 shadow-[0_32px_80px_-20px_rgba(15,23,42,0.5)] ring-1 ring-white/15">
                          <div className="overflow-hidden rounded-xl bg-[#0f172a] border border-white/10 text-white">
                            {/* Top Bar Monitor */}
                            <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1120] px-4 py-3 text-xs">
                              <div className="flex items-center gap-2.5">
                                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="font-mono text-slate-300">
                                  Live Proctor · 42 Aktif
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-[11px] text-slate-200">
                                  <RotateCcw className="h-3 w-3" />
                                  Reset
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                                  <FileSpreadsheet className="h-3 w-3" />
                                  .xlsx
                                </span>
                              </div>
                            </div>

                            <div className="p-5 space-y-5">
                              {/* Grid Peserta Live */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {PESERTA_PROCTOR.map((p) => (
                                  <div
                                    key={p.nama}
                                    className={`rounded-xl border p-3 space-y-2 ${
                                      p.status === "peringatan"
                                        ? "bg-orange-500/10 border-orange-500/40"
                                        : "bg-white/[0.03] border-white/10"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold">
                                        {p.inisial}
                                      </span>
                                      <span
                                        className={`h-2 w-2 rounded-full ${
                                          p.status === "peringatan"
                                            ? "bg-[#ea580c] animate-ping"
                                            : p.status === "selesai"
                                            ? "bg-blue-400"
                                            : "bg-emerald-400"
                                        }`}
                                      />
                                    </div>
                                    <div>
                                      <p className="text-xs font-semibold truncate">
                                        {p.nama}
                                      </p>
                                      <p className="font-mono text-[10px] text-slate-400">
                                        {p.progres} ·{" "}
                                        <span
                                          className={
                                            p.status === "peringatan"
                                              ? "text-orange-300"
                                              : p.status === "selesai"
                                              ? "text-blue-300"
                                              : "text-emerald-300"
                                          }
                                        >
                                          {p.status === "peringatan"
                                            ? "1x Tab"
                                            : p.status === "selesai"
                                            ? "Selesai"
                                            : "Fokus"}
                                        </span>
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Live Audit Toast */}
                              <div className="flex items-center justify-between gap-3 rounded-xl bg-orange-500/15 border border-orange-500/35 px-4 py-3 text-xs">
                                <div className="flex items-center gap-2.5 text-orange-200">
                                  <AlertTriangle className="h-4 w-4 shrink-0 text-orange-400" />
                                  <span>
                                    <strong className="text-white">Rizki Pratama</strong>{" "}
                                    berpindah tab (1/3 batas toleransi)
                                  </span>
                                </div>
                                <span className="font-mono text-[11px] text-orange-300 shrink-0">
                                  20:14 WIB
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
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
