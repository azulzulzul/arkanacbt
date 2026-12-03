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
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  QrCode,
  Trophy,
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
 *  TEKS REVEAL KATA-PER-KATA MENGIKUTI SCROLL (EDITORIAL)                    *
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
  const opacity = useTransform(progres, rentang, [0.2, 1]);
  return (
    <span className="mr-[0.34em] mb-[0.14em] inline-block">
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

function NarasiJipingReveal({ teks }: { teks: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "end 0.45"],
  });
  const daftarKata = teks.split(" ");

  return (
    <p
      ref={ref}
      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      className="flex flex-wrap text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.45] tracking-[0.005em]"
    >
      {daftarKata.map((kata, i) => {
        const mulai = i / daftarKata.length;
        const akhir = mulai + 1 / daftarKata.length;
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
            progres={scrollYProgress}
            rentang={[mulai, akhir]}
            aksen={aksen}
          />
        );
      })}
    </p>
  );
}

/* ========================================================================== *
 *  DATA SIMULASI RINGKAS                                                     *
 * ========================================================================== */
const DATA_ANALISIS = {
  fikih: {
    judul: "Fikih Ibadah — Bab Thaharah & Shalat",
    meta: "84 Peserta · Rata-rata 78",
    butir: [
      {
        nomor: "04",
        materi: "Perbedaan syarat sah dan syarat wajib shalat",
        persen: 32,
        catatan: "Perlu ditegaskan ulang pekan depan",
        kritis: true,
      },
      {
        nomor: "09",
        materi: "Rincian pembatal wudhu yang disepakati ulama",
        persen: 58,
        catatan: "Cukup dipahami",
        kritis: false,
      },
      {
        nomor: "02",
        materi: "Pembagian air mutlak dan musta'mal",
        persen: 91,
        catatan: "Dikuasai dengan baik",
        kritis: false,
      },
    ],
  },
  aqidah: {
    judul: "Ushul Aqidah — Pengantar Tauhid",
    meta: "96 Peserta · Rata-rata 82",
    butir: [
      {
        nomor: "06",
        materi: "Dua syarat diterimanya amal shalih & konsekuensinya",
        persen: 36,
        catatan: "Perlu ditegaskan ulang pekan depan",
        kritis: true,
      },
      {
        nomor: "03",
        materi: "Pembagian tauhid beserta contoh penerapannya",
        persen: 74,
        catatan: "Dipahami dengan baik",
        kritis: false,
      },
      {
        nomor: "01",
        materi: "Adab penuntut ilmu & keutamaan majelis",
        persen: 95,
        catatan: "Dikuasai dengan baik",
        kritis: false,
      },
    ],
  },
} as const;

const OPSI_DEMO = [
  {
    label: "A",
    teks: "Mencatat poin pokok (ushul) lalu bermuroja'ah sebelum pertemuan berikutnya",
  },
  {
    label: "B",
    teks: "Cukup mendengarkan di majelis tanpa catatan maupun evaluasi",
  },
  {
    label: "C",
    teks: "Menyimpan rekaman kajian tanpa pernah dibuka kembali",
  },
];

/* ========================================================================== *
 *  LANDING PAGE FULL-BLEED EDITORIAL + LIQUID GLASSMORPHISM                  *
 * ========================================================================== */
export default function LandingBawaan({
  pengaturan,
  ujianPublik,
  sudahLogin,
}: Props) {
  const tujuanUtama = sudahLogin ? "/ujian" : "/login";

  // Navbar adaptif saat melewati Hero 100vh
  const [lewatHero, setLewatHero] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    setLewatHero(y > 60);
  });

  // Interaktif Bagian 01 & 03
  const [tabAnalisis, setTabAnalisis] = useState<"fikih" | "aqidah">("fikih");
  const [tabSistem, setTabSistem] = useState<"peserta" | "pengajar">("peserta");
  const [skalaFont, setSkalaFont] = useState<"kecil" | "normal" | "besar">(
    "normal"
  );
  const [opsiAktif, setOpsiAktif] = useState("A");
  const [tersimpan, setTersimpan] = useState(false);

  // 1. HERO FULL-BLEED + CURTAIN STACKING (Bagian 01 naik menutupi Hero 100vh)
  const curtainRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progresCurtain } = useScroll({
    target: curtainRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useSpring(
    useTransform(progresCurtain, [0, 0.55], [1, 1.08]),
    { stiffness: 90, damping: 24 }
  );
  const heroTextY = useTransform(progresCurtain, [0, 0.55], ["0%", "22%"]);
  const heroTextOpacity = useTransform(progresCurtain, [0, 0.42], [1, 0]);

  // 2. FULL-BLEED PARALLAX SECTION 02 (Jebakan Jiping)
  const jipingRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresJiping } = useScroll({
    target: jipingRef,
    offset: ["start end", "end start"],
  });
  const jipingBgY = useTransform(progresJiping, [0, 1], ["-18%", "18%"]);

  // 3. FULL-BLEED CINEMATIC PARALLAX OUTRO (Epilog)
  const epilogRef = useRef<HTMLElement>(null);
  const { scrollYProgress: progresEpilog } = useScroll({
    target: epilogRef,
    offset: ["start end", "end start"],
  });
  const epilogBgY = useTransform(progresEpilog, [0, 1], ["-22%", "22%"]);

  const analisis = DATA_ANALISIS[tabAnalisis];

  function pilihOpsi(label: string) {
    setOpsiAktif(label);
    setTersimpan(true);
    setTimeout(() => setTersimpan(false), 1400);
  }

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#f6f7f9] dark:bg-[#070b14] text-slate-900 dark:text-slate-100 selection:bg-[#1e3a8a] selection:text-white overflow-x-clip">
      {/* ==================================================================== *
       *  NAVBAR TRANSPARAN → FROSTED GLASS SAAT SCROLL                        *
       * ==================================================================== */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          lewatHero
            ? "backdrop-blur-2xl bg-white/75 dark:bg-[#070b14]/75 border-b border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-white py-3"
            : "bg-transparent text-white py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-10">
          <Link href="/" className="flex items-center gap-3 group">
            {pengaturan.logo_url ? (
              <Image
                src={pengaturan.logo_url}
                alt={pengaturan.nama_situs}
                width={34}
                height={34}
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
            className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.02em]"
          >
            <a
              href="#peta-pemahaman"
              className="opacity-80 hover:opacity-100 transition-opacity"
            >
              Peta Pemahaman
            </a>
            <a
              href="#jebakan-jiping"
              className="opacity-80 hover:opacity-100 transition-opacity"
            >
              Jebakan Jiping
            </a>
            <a
              href="#cara-kerja"
              className="opacity-80 hover:opacity-100 transition-opacity"
            >
              Cara Kerja
            </a>
            {pengaturan.leaderboard_publik && (
              <Link
                href="/leaderboard"
                className="opacity-80 hover:opacity-100 transition-opacity"
              >
                Peringkat
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <SakelarTema ringkas />
            <Link
              href={tujuanUtama}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-semibold tracking-[0.01em] transition-all ${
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
         *  SHARED CURTAIN WRAPPER: HERO 100VH FULL-BLEED + BAGIAN 01 NAIK     *
         * ================================================================== */}
        <div ref={curtainRef} className="relative">
          {/* HERO FULL-BLEED 100DVH — GAMBAR JADI LATAR PENUH SELAYAR */}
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

            {/* Scrim sinematik halus agar teks putih tajam terbaca tanpa merusak foto */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#070b14]/65 via-[#070b14]/35 to-[#070b14]/85"
            />

            {/* Konten Hero Editorial — Lega, Tenang, Tidak Penuh Teks */}
            <motion.div
              style={{ y: heroTextY, opacity: heroTextOpacity }}
              className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 sm:px-10 pb-16 sm:pb-24 pt-28"
            >
              <div className="max-w-4xl space-y-6 sm:space-y-8">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-blue-200/90">
                  Evaluasi Kajian Intensif
                </p>

                <h1
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-[2.35rem] sm:text-6xl lg:text-[4.4rem] font-normal leading-[1.16] tracking-[0.005em] text-white"
                >
                  Lebih dari Sekadar{" "}
                  <span className="italic text-orange-300">&ldquo;Jiping&rdquo;</span>.
                  <br />
                  Ikat Faidah Ilmu dengan Muroja&apos;ah Terukur.
                </h1>

                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-2">
                  <p className="max-w-xl text-sm sm:text-base lg:text-[1.05rem] leading-[1.85] text-slate-200/90 font-normal">
                    Platform ulangan online pendamping kajian rutin — mendorong
                    peserta aktif mencatat, memudahkan muroja&apos;ah, dan
                    membantu pengajar memetakan pemahaman jamaah.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <Link
                      href={tujuanUtama}
                      className="group inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 px-7 py-3 text-sm font-semibold transition-all"
                    >
                      <span>Mulai Evaluasi</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <a
                      href="#peta-pemahaman"
                      className="inline-flex min-h-[50px] items-center gap-2 rounded-full backdrop-blur-xl bg-white/12 hover:bg-white/20 border border-white/30 px-6 py-3 text-sm font-medium text-white transition-all"
                    >
                      <span>Jelajahi</span>
                      <ArrowDown className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* ================================================================ *
           *  BAGIAN 01 — PETA PEMAHAMAN (NAIK MENUTUPI HERO SEPERTI TIRAI)    *
           * ================================================================ */}
          <section
            id="peta-pemahaman"
            className="relative z-20 rounded-t-[2rem] sm:rounded-t-[3rem] bg-[#f6f7f9] dark:bg-[#090e1a] border-t border-white/60 dark:border-white/10 shadow-[0_-30px_80px_rgba(0,0,0,0.45)] py-24 sm:py-36"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-10 space-y-16 sm:space-y-24">
              {/* Pembuka Editorial Asimetris */}
              <div className="grid gap-8 lg:grid-cols-12 items-end border-b border-slate-200/80 dark:border-white/10 pb-12">
                <div className="lg:col-span-8 space-y-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#2563eb] dark:text-blue-400">
                    01 — Peta Pemahaman
                  </span>
                  <h2
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-3xl sm:text-5xl font-normal leading-[1.22] text-slate-900 dark:text-white"
                  >
                    Tahu Kompetensi Peserta,
                    <br />
                    <span className="italic text-slate-500 dark:text-slate-400">
                      Tepat Sasaran Mengulang Materi.
                    </span>
                  </h2>
                </div>
                <p className="lg:col-span-4 text-sm sm:text-base leading-[1.85] text-slate-600 dark:text-slate-300">
                  Begitu evaluasi selesai, pengajar langsung melihat materi mana
                  yang belum mengakar, sementara peserta mendapat tolok ukur
                  muroja&apos;ah dan sertifikat terverifikasi.
                </p>
              </div>

              {/* 2 Panel Kaca Lega (Bukan Kotak Dashboard Sempit) */}
              <div className="grid gap-10 lg:grid-cols-12 items-stretch">
                {/* Panel Kiri: Untuk Pengajar — Analisis Butir Soal */}
                <div className="lg:col-span-7 rounded-3xl backdrop-blur-2xl bg-white/75 dark:bg-white/[0.04] border border-white dark:border-white/10 p-7 sm:p-11 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.12)] flex flex-col justify-between space-y-8">
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Untuk Pengajar · Analisis Butir Soal
                      </span>

                      <div className="inline-flex rounded-full bg-slate-200/70 dark:bg-white/[0.07] p-1 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => setTabAnalisis("fikih")}
                          className={`rounded-full px-3.5 py-1.5 transition-all cursor-pointer ${
                            tabAnalisis === "fikih"
                              ? "bg-white dark:bg-white text-slate-950 shadow-xs font-semibold"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          Fikih Ibadah
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabAnalisis("aqidah")}
                          className={`rounded-full px-3.5 py-1.5 transition-all cursor-pointer ${
                            tabAnalisis === "aqidah"
                              ? "bg-white dark:bg-white text-slate-950 shadow-xs font-semibold"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          Ushul Aqidah
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                        className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-white"
                      >
                        {analisis.judul}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {analisis.meta}
                      </p>
                    </div>

                    {/* Daftar Bar Tipis & Lapang */}
                    <div className="divide-y divide-slate-200/70 dark:divide-white/10">
                      {analisis.butir.map((b) => (
                        <div key={b.nomor} className="py-5 first:pt-2 last:pb-0 space-y-3">
                          <div className="flex items-baseline justify-between gap-4">
                            <p className="text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                              <span className="font-mono text-xs text-slate-400 mr-3">
                                #{b.nomor}
                              </span>
                              {b.materi}
                            </p>
                            <span
                              className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                                b.kritis
                                  ? "text-[#ea580c] dark:text-orange-400"
                                  : "text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {b.persen}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                            <motion.div
                              key={`${tabAnalisis}-${b.nomor}`}
                              initial={{ width: 0 }}
                              whileInView={{ width: `${b.persen}%` }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 0.7,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className={`h-full rounded-full ${
                                b.kritis
                                  ? "bg-[#ea580c]"
                                  : b.persen >= 85
                                  ? "bg-emerald-600"
                                  : "bg-[#2563eb]"
                              }`}
                            />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {b.catatan}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Panel Kanan: Untuk Peserta — Tolok Ukur & Sertifikat Ber-QR */}
                <div className="lg:col-span-5 rounded-3xl backdrop-blur-2xl bg-white/75 dark:bg-white/[0.04] border border-white dark:border-white/10 p-7 sm:p-11 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.12)] flex flex-col justify-between space-y-10">
                  <div className="space-y-5">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      Untuk Peserta · Tolok Ukur &amp; Sertifikat
                    </span>
                    <h3
                      style={{
                        fontFamily: "'Playfair Display', Georgia, serif",
                      }}
                      className="text-2xl sm:text-3xl font-normal leading-[1.3] text-slate-900 dark:text-white"
                    >
                      Hasil Instan, Papan Peringkat, &amp; Sertifikat Ber-QR.
                    </h3>
                    <p className="text-sm leading-[1.85] text-slate-600 dark:text-slate-300">
                      Begitu selesai, peserta langsung mengetahui capaian
                      muroja&apos;ahnya beserta sertifikat kelulusan resmi yang
                      keasliannya dapat dipindai publik.
                    </p>
                  </div>

                  {/* Kartu Sertifikat Minimalis Elegan */}
                  <div className="relative rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#172554] to-[#090d16] p-6 text-white shadow-xl border border-white/15">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="text-[10px] uppercase tracking-[0.25em] text-blue-200/80">
                          Sertifikat Kelulusan
                        </p>
                        <p
                          style={{
                            fontFamily: "'Playfair Display', Georgia, serif",
                          }}
                          className="text-xl font-normal text-white pt-1"
                        >
                          Ahmad Fauzan
                        </p>
                        <p className="text-xs text-slate-300">
                          Evaluasi Fikih Thaharah &amp; Shalat
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-2 text-slate-900 shrink-0">
                        <QrCode className="h-11 w-11" />
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-slate-300">
                      <span className="font-semibold text-emerald-300">
                        Nilai Akhir · 96 / 100
                      </span>
                      <span className="font-mono text-[11px] opacity-80">
                        PDF &amp; PNG
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ================================================================== *
         *  BAGIAN 02 — FULL-BLEED 100VW PARALLAX: JEBAKAN "JIPING"            *
         *  (GAMBAR 3D KACA JADI LATAR PENUH SELAYAR + SHEET GLASS FROSTED)    *
         * ================================================================== */}
        <section
          id="jebakan-jiping"
          ref={jipingRef}
          className="relative z-20 min-h-[95dvh] w-full overflow-hidden flex items-center py-24 sm:py-36 bg-[#070b14]"
        >
          {/* Gambar Latar Penuh 100vw dengan Real Scroll Parallax */}
          <motion.div
            aria-hidden="true"
            style={{ y: jipingBgY }}
            className="pointer-events-none absolute -inset-y-28 inset-x-0 will-change-transform"
          >
            <Image
              src="/landing/story-jiping.jpg"
              alt=""
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover object-center opacity-80"
            />
          </motion.div>

          {/* Scrim Gelap Halus agar Teks & Frosted Glass Terbaca Nyaman */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070b14]/90 via-[#070b14]/65 to-[#070b14]/45"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-10 space-y-16">
            {/* Panel Kaca Transparan Besar Memuat Narasi Scroll Reveal */}
            <div className="max-w-4xl rounded-[2rem] backdrop-blur-2xl bg-slate-950/40 border border-white/15 p-8 sm:p-14 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_30px_80px_rgba(0,0,0,0.5)] space-y-8">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.26em] text-orange-300">
                02 — Mengapa Ini Dibutuhkan
              </span>

              <NarasiJipingReveal teks="Hadir di majelis, duduk menyimak, lalu pulang tanpa sebaris catatan. Kebiasaan 'jiping' — ngaji kuping — membuat faidah ilmu yang disampaikan ustadz perlahan menguap sebelum sempat diamalkan." />

              <p className="max-w-2xl text-sm sm:text-base leading-[1.9] text-slate-300">
                Evaluasi online bukan untuk menghakimi, melainkan menjaga amanah
                ilmu. Saat peserta tahu akan ada ulangan ringkas setelah kajian,
                semangat mencatat dan bermuroja&apos;ah tumbuh dengan sendirinya.
              </p>
            </div>

            {/* 3 Poin Editorial Berbingkai Garis Halus (Tanpa Kotak Ikon Ramai) */}
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                {
                  no: "01",
                  judul: "Tanpa catatan, muroja'ah terputus",
                  desc: "Materi pekan lalu cepat kabur sebelum pertemuan berikutnya dimulai.",
                },
                {
                  no: "02",
                  judul: "Merasa paham saat mendengar",
                  desc: "Tampak mengangguk di majelis, namun ragu ketika diuji dengan studi kasus.",
                },
                {
                  no: "03",
                  judul: "Pengajar tanpa peta pemahaman",
                  desc: "Sulit mengetahui bagian mana yang sudah mengakar dan mana yang masih keliru.",
                },
              ].map((item) => (
                <div
                  key={item.no}
                  className="rounded-2xl backdrop-blur-xl bg-white/[0.07] border border-white/15 p-6 sm:p-7 space-y-3 text-white"
                >
                  <span className="font-mono text-xs tracking-widest text-blue-300">
                    {item.no}
                  </span>
                  <h3
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-xl font-normal leading-snug text-white"
                  >
                    {item.judul}
                  </h3>
                  <p className="text-xs sm:text-sm leading-[1.8] text-slate-300">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================== *
         *  BAGIAN 03 — CARA KERJA: SPLIT EDITORIAL + SANDBOX INTERAKTIF       *
         * ================================================================== */}
        <section
          id="cara-kerja"
          className="relative z-20 bg-[#f6f7f9] dark:bg-[#090e1a] py-24 sm:py-36"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-10 space-y-16">
            <div className="grid gap-8 lg:grid-cols-12 items-end">
              <div className="lg:col-span-7 space-y-5">
                <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#2563eb] dark:text-blue-400">
                  03 — Cara Kerja Sistem
                </span>
                <h2
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-3xl sm:text-5xl font-normal leading-[1.22] text-slate-900 dark:text-white"
                >
                  Tenang bagi Peserta,
                  <br />
                  <span className="italic text-slate-500 dark:text-slate-400">
                    Jujur bagi Pengajar.
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-5 flex lg:justify-end">
                <div className="inline-flex rounded-full backdrop-blur-xl bg-slate-200/80 dark:bg-white/[0.07] p-1.5 border border-slate-300/60 dark:border-white/10 text-xs sm:text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => setTabSistem("peserta")}
                    className={`rounded-full px-5 py-2.5 transition-all cursor-pointer ${
                      tabSistem === "peserta"
                        ? "bg-white dark:bg-white text-slate-950 font-semibold shadow-sm"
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
                        ? "bg-white dark:bg-white text-slate-950 font-semibold shadow-sm"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    Sisi Pengajar
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-10 lg:grid-cols-12 items-center">
              {/* Kiri: Narasi Bersih & Lapang */}
              <div className="lg:col-span-5 space-y-8">
                <AnimatePresence mode="wait">
                  {tabSistem === "peserta" ? (
                    <motion.div
                      key="info-peserta"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <h3
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                        className="text-2xl sm:text-3xl font-normal leading-snug text-slate-900 dark:text-white"
                      >
                        Ruang Muroja&apos;ah yang Nyaman di Genggaman.
                      </h3>
                      <p className="text-sm sm:text-base leading-[1.85] text-slate-600 dark:text-slate-300">
                        Dirancang untuk ketenangan membaca di HP maupun laptop.
                        Setiap jawaban tersimpan otomatis dengan cadangan
                        offline agar koneksi lemah tidak pernah mengganggu fokus.
                      </p>
                      <div className="divide-y divide-slate-200/80 dark:divide-white/10 text-sm text-slate-700 dark:text-slate-200">
                        <p className="py-3.5">
                          Auto-save real-time &amp; cadangan offline di browser
                        </p>
                        <p className="py-3.5">
                          Pengatur ukuran huruf (A- / A / A+) &amp; teks Arab-Latin
                          jernih
                        </p>
                        <p className="py-3.5">
                          Screen Wake Lock menjaga layar tetap menyala
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="info-pengajar"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <h3
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                        className="text-2xl sm:text-3xl font-normal leading-snug text-slate-900 dark:text-white"
                      >
                        Kejujuran Terjaga Tanpa Aplikasi Tambahan.
                      </h3>
                      <p className="text-sm sm:text-base leading-[1.85] text-slate-600 dark:text-slate-300">
                        Sistem menjaga ketertiban evaluasi secara senyap dan
                        objektif agar skor benar-benar mencerminkan penguasaan
                        ilmu masing-masing peserta.
                      </p>
                      <div className="divide-y divide-slate-200/80 dark:divide-white/10 text-sm text-slate-700 dark:text-slate-200">
                        <p className="py-3.5">
                          Acak urutan soal &amp; opsi jawaban per peserta
                        </p>
                        <p className="py-3.5">
                          Deteksi pindah tab &amp; keluar layar penuh otomatis
                        </p>
                        <p className="py-3.5">
                          Audit log berstempel waktu, fitur Reset &amp; Anulir
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Kanan: Panel Kaca Interaktif (Coba Langsung) */}
              <div className="lg:col-span-7">
                <div className="rounded-3xl backdrop-blur-2xl bg-white/80 dark:bg-white/[0.04] border border-white dark:border-white/10 p-6 sm:p-10 shadow-[0_28px_70px_-24px_rgba(15,23,42,0.14)]">
                  <AnimatePresence mode="wait">
                    {tabSistem === "peserta" ? (
                      <motion.div
                        key="demo-peserta"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Simulasi Soal ·{" "}
                            <strong className="text-emerald-700 dark:text-emerald-400">
                              {tersimpan ? "Tersimpan barusan" : "Auto-save aktif"}
                            </strong>
                          </span>

                          <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/[0.07] p-1">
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
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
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

                        <div className="space-y-3">
                          <p
                            dir="rtl"
                            className={`font-serif text-slate-900 dark:text-white leading-loose ${
                              skalaFont === "kecil"
                                ? "text-lg"
                                : skalaFont === "besar"
                                ? "text-3xl"
                                : "text-2xl"
                            }`}
                          >
                            قَيِّدُوا الْعِلْمَ بِالْكِتَابِ
                          </p>
                          <p
                            className={`font-medium text-slate-800 dark:text-slate-100 leading-[1.7] ${
                              skalaFont === "kecil"
                                ? "text-xs sm:text-sm"
                                : skalaFont === "besar"
                                ? "text-base sm:text-lg"
                                : "text-sm sm:text-base"
                            }`}
                          >
                            Langkah terbaik agar faidah kajian rutin tidak mudah
                            menguap adalah...
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          {OPSI_DEMO.map((o) => {
                            const aktif = opsiAktif === o.label;
                            return (
                              <button
                                key={o.label}
                                type="button"
                                onClick={() => pilihOpsi(o.label)}
                                className={`w-full text-left flex items-center gap-3.5 rounded-2xl p-4 border transition-all cursor-pointer ${
                                  aktif
                                    ? "border-[#2563eb] bg-blue-50/70 dark:bg-blue-500/15"
                                    : "border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25"
                                }`}
                              >
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                    aktif
                                      ? "bg-[#2563eb] text-white"
                                      : "bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                                  }`}
                                >
                                  {aktif ? (
                                    <Check className="h-3.5 w-3.5" />
                                  ) : (
                                    o.label
                                  )}
                                </span>
                                <span className="text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                                  {o.teks}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="demo-pengajar"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-7"
                      >
                        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10">
                          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                            Pemantauan Sesi Live
                          </span>
                          <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                            42 Peserta Aktif
                          </span>
                        </div>

                        <div className="divide-y divide-slate-200/80 dark:divide-white/10 text-sm">
                          <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                Rizki Pratama
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Urutan soal diacak · 10 / 10 terjawab
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              Sesi Bersih
                            </span>
                          </div>
                          <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                Catatan Audit Otomatis
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Perpindahan tab tercatat (1/3 batas toleransi)
                              </p>
                            </div>
                            <span className="font-mono text-xs font-semibold text-[#ea580c] dark:text-orange-400">
                              20:14 WIB
                            </span>
                          </div>
                          <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                Kendali Pengajar Penuh
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Reset kendala teknis, anulir sesi, atau ekspor
                                Excel (.xlsx)
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-[#2563eb] dark:text-blue-400">
                              1 Klik
                            </span>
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
         *  DAFTAR UJIAN TERBUKA (JIKA ADA)                                    *
         * ================================================================== */}
        {ujianPublik.length > 0 && (
          <section className="relative z-20 bg-[#f6f7f9] dark:bg-[#090e1a] border-t border-slate-200/80 dark:border-white/10 py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-10 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-700 dark:text-emerald-400">
                    Sedang Dibuka
                  </span>
                  <h2
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-2xl sm:text-4xl font-normal text-slate-900 dark:text-white"
                  >
                    Ujian &amp; Muroja&apos;ah Aktif
                  </h2>
                </div>
                <Link
                  href={tujuanUtama}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563eb] dark:text-blue-400 hover:underline"
                >
                  <span>Masuk ke semua ujian</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {ujianPublik.map((u) => (
                  <Link
                    key={u.id}
                    href={`/ujian/${u.id}`}
                    className="group rounded-2xl backdrop-blur-xl bg-white/75 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-6 sm:p-7 flex flex-col justify-between space-y-6 hover:border-[#2563eb]/60 transition-all"
                  >
                    <div className="space-y-2.5">
                      <h3
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                        className="text-xl font-normal text-slate-900 dark:text-white group-hover:text-[#2563eb] dark:group-hover:text-blue-400 transition-colors"
                      >
                        {u.judul}
                      </h3>
                      {u.deskripsi && (
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                          {u.deskripsi}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <span>Intip Soal #1 &amp; Mulai</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================== *
         *  EPILOG — FULL-BLEED 100VW × 90DVH CINEMATIC PARALLAX OUTRO         *
         * ================================================================== */}
        <section
          id="mulai"
          ref={epilogRef}
          className="relative z-20 min-h-[85dvh] w-full overflow-hidden flex items-center justify-center px-5 sm:px-10 py-24 bg-[#070b14]"
        >
          {/* Latar Arsitektur Senja 100vw Penuh dengan Real Scroll Parallax */}
          <motion.div
            aria-hidden="true"
            style={{ y: epilogBgY }}
            className="pointer-events-none absolute -inset-y-32 inset-x-0 will-change-transform"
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
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b14]/90 via-[#070b14]/45 to-[#070b14]/70"
          />

          {/* Kartu Kaca Frosted Melayang di Tengah Pemandangan Parallax */}
          <div className="relative z-10 w-full max-w-3xl rounded-[2rem] backdrop-blur-2xl bg-white/[0.11] border border-white/25 p-8 sm:p-14 text-center text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_32px_90px_rgba(0,0,0,0.65)] space-y-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-blue-200">
              Siap Dipasang di HP (PWA) · Notifikasi Jadwal
            </p>

            <h2
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-3xl sm:text-5xl font-normal leading-[1.2] text-white"
            >
              Jadikan Setiap Majelis Ilmu Lebih Berbekas.
            </h2>

            <p className="mx-auto max-w-xl text-sm sm:text-base leading-[1.85] text-slate-200/90">
              Mulai evaluasi kajian berikutnya dengan sistem yang tenang bagi
              peserta, jujur dalam pengawasan, dan terang dalam pemetaan ilmu.
            </p>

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

      {/* Footer Bersih */}
      <footer className="relative z-20 bg-[#070b14] border-t border-white/10 py-8 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-5 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            &copy; {new Date().getFullYear()} {pengaturan.nama_situs}. Evaluasi
            &amp; Muroja&apos;ah Kajian Terukur.
          </p>
          <div className="flex items-center gap-6">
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
