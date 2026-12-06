"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Share,
  Smartphone,
  X,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

type ModeBannerPwa = "chromium" | "android_manual" | "inapp" | "ios" | null;

declare global {
  interface Window {
    __arkanaDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

interface BannerInstallPwaProps {
  namaSitus: string;
  varian?: "melayang" | "inline";
}

const KUNCI_TUTUP_PWA = "arkana_tutup_install_pwa";
const DURASI_TUTUP_MS = 3 * 24 * 60 * 60 * 1000; // 3 hari

function apakahSudahStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    nav.standalone === true
  );
}

function deteksiLingkungan(ua: string): {
  adalahAndroid: boolean;
  adalahIos: boolean;
  namaInApp: string | null;
} {
  const adalahAndroid = /Android/i.test(ua);
  const adalahIos =
    /iPad|iPhone|iPod/i.test(ua) ||
    (typeof navigator !== "undefined" &&
      navigator.platform === "MacIntel" &&
      navigator.maxTouchPoints > 1);

  if (/Instagram/i.test(ua)) {
    return { adalahAndroid, adalahIos, namaInApp: "Instagram" };
  }
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) {
    return { adalahAndroid, adalahIos, namaInApp: "Facebook" };
  }
  if (/TikTok|Musical_ly|BytedanceWebview/i.test(ua)) {
    return { adalahAndroid, adalahIos, namaInApp: "TikTok" };
  }
  if (/Line\//i.test(ua)) {
    return { adalahAndroid, adalahIos, namaInApp: "LINE" };
  }

  return { adalahAndroid, adalahIos, namaInApp: null };
}

export default function BannerInstallPwa({
  namaSitus,
  varian = "inline",
}: BannerInstallPwaProps) {
  const [mode, setMode] = useState<ModeBannerPwa>(null);
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [adalahAndroid, setAdalahAndroid] = useState(false);
  const [namaInApp, setNamaInApp] = useState<string | null>(null);
  const [sedangInstall, setSedangInstall] = useState(false);
  const [tersalin, setTersalin] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (apakahSudahStandalone()) return;

    try {
      const ditutupPada = localStorage.getItem(KUNCI_TUTUP_PWA);
      if (ditutupPada && Date.now() - Number(ditutupPada) < DURASI_TUTUP_MS) {
        return;
      }
    } catch {
      // Abaikan jika storage diblokir
    }

    // Pastikan Service Worker terdaftar agar Chrome dapat memicu beforeinstallprompt
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const ua = window.navigator.userAgent || "";
    const env = deteksiLingkungan(ua);
    setAdalahAndroid(env.adalahAndroid);
    setNamaInApp(env.namaInApp);

    if (env.namaInApp) {
      setMode("inapp");
      return;
    }

    if (env.adalahIos) {
      setMode("ios");
      return;
    }

    const tanganiBeforeInstall = (e: Event) => {
      e.preventDefault();
      const ev = e as BeforeInstallPromptEvent;
      window.__arkanaDeferredPrompt = ev;
      setPromptEvent(ev);
      setMode("chromium");
    };

    const tanganiInstalled = () => {
      window.__arkanaDeferredPrompt = null;
      setMode(null);
      setPromptEvent(null);
    };

    window.addEventListener("beforeinstallprompt", tanganiBeforeInstall);
    window.addEventListener("appinstalled", tanganiInstalled);

    // Tangkap prompt yang sudah ditembakkan Chrome sebelum React hydrate
    let timerFallback: number | undefined;
    if (window.__arkanaDeferredPrompt) {
      setPromptEvent(window.__arkanaDeferredPrompt);
      setMode("chromium");
    } else if (env.adalahAndroid) {
      // Fallback di Android Chrome jika event ditunda (mis. dibuka dari WA Custom Tab / baru visit)
      timerFallback = window.setTimeout(() => {
        if (!window.__arkanaDeferredPrompt) {
          setMode((prev) => prev ?? "android_manual");
        }
      }, 1200);
    }

    return () => {
      if (timerFallback) window.clearTimeout(timerFallback);
      window.removeEventListener("beforeinstallprompt", tanganiBeforeInstall);
      window.removeEventListener("appinstalled", tanganiInstalled);
    };
  }, []);

  if (!mode) return null;

  const tanganiTutup = () => {
    setMode(null);
    try {
      localStorage.setItem(KUNCI_TUTUP_PWA, String(Date.now()));
    } catch {
      // Abaikan
    }
  };

  const tanganiInstallChromium = async () => {
    if (!promptEvent || sedangInstall) return;
    setSedangInstall(true);
    try {
      await promptEvent.prompt();
      const pilihan = await promptEvent.userChoice;
      if (pilihan.outcome === "accepted") {
        window.__arkanaDeferredPrompt = null;
        setMode(null);
      } else {
        window.__arkanaDeferredPrompt = null;
        tanganiTutup();
      }
    } catch {
      // Biarkan tetap aman
    } finally {
      setPromptEvent(null);
      setSedangInstall(false);
    }
  };

  const tanganiBukaDiChrome = () => {
    if (typeof window === "undefined") return;
    const { host, pathname, search, hash } = window.location;
    const intentUrl = `intent://${host}${pathname}${search}${hash}#Intent;scheme=https;package=com.android.chrome;end`;
    window.location.href = intentUrl;
  };

  const tanganiSalinLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setTersalin(true);
      window.setTimeout(() => setTersalin(false), 2500);
    } catch {
      // Fallback sederhana jika clipboard API tidak tersedia
      setTersalin(false);
    }
  };

  const isiKartu = (
    <div
      role="region"
      aria-label="Install Aplikasi"
      className={`relative w-full rounded-2xl border border-blue-200/90 dark:border-blue-500/40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-3.5 shadow-lg shadow-blue-900/10 dark:shadow-black/40 ${
        varian === "melayang" ? "max-w-sm" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/30">
          {mode === "ios" ? (
            <Smartphone className="h-5 w-5" />
          ) : (
            <Download className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
            {mode === "inapp"
              ? `Buka di Chrome untuk Install Aplikasi`
              : `Install Aplikasi ${namaSitus}`}
          </p>

          {mode === "chromium" && (
            <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug">
              Akses ujian lebih cepat dari layar utama HP &amp; terima notifikasi langsung.
            </p>
          )}

          {mode === "android_manual" && (
            <p className="mt-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Ketuk menu{" "}
              <span className="inline-flex items-center rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-extrabold text-slate-800 dark:text-slate-100">
                ⋮
              </span>{" "}
              di pojok kanan atas Chrome, lalu pilih{" "}
              <strong className="text-slate-800 dark:text-white">
                Install aplikasi
              </strong>{" "}
              atau{" "}
              <strong className="text-slate-800 dark:text-white">
                Tambahkan ke layar utama
              </strong>
              .
            </p>
          )}

          {mode === "inapp" && (
            <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug">
              Browser bawaan {namaInApp} tidak mendukung install aplikasi. Buka di Chrome agar bisa di-install.
            </p>
          )}

          {mode === "ios" && (
            <p className="mt-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Ketuk ikon{" "}
              <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-bold text-slate-800 dark:text-slate-100">
                <Share className="h-3 w-3" /> Bagikan
              </span>{" "}
              di Safari, lalu pilih{" "}
              <strong className="text-slate-800 dark:text-white">
                Tambah ke Layar Utama
              </strong>
              .
            </p>
          )}

          {/* Tombol Aksi */}
          {mode === "chromium" && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={tanganiInstallChromium}
                disabled={sedangInstall}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {sedangInstall ? "Membuka..." : "Install Aplikasi"}
                </span>
              </button>
            </div>
          )}

          {mode === "inapp" && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {adalahAndroid && (
                <button
                  type="button"
                  onClick={tanganiBukaDiChrome}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Buka di Chrome</span>
                </button>
              )}

              <button
                type="button"
                onClick={tanganiSalinLink}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {tersalin ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Link</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={tanganiTutup}
          aria-label="Tutup banner install aplikasi"
          className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  if (varian === "melayang") {
    return (
      <div className="fixed bottom-3 inset-x-3 md:bottom-5 md:right-5 md:left-auto z-50 pointer-events-none flex justify-center md:justify-end">
        <div className="pointer-events-auto w-full max-w-sm">{isiKartu}</div>
      </div>
    );
  }

  return <div className="mb-4">{isiKartu}</div>;
}
