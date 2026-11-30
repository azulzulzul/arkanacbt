"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  X,
  Copy,
  Check,
  Download,
  Share2,
  Send,
  MessageCircle,
  ExternalLink,
} from "lucide-react";

export interface ModalShareUjianProps {
  ujian: {
    id: string;
    judul: string;
  } | null;
  onTutup: () => void;
}

export default function ModalShareUjian({
  ujian,
  onTutup,
}: ModalShareUjianProps) {
  const [urlShare, setUrlShare] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [tersalin, setTersalin] = useState(false);

  useEffect(() => {
    if (!ujian) return;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || "";
    const link = `${origin}/ujian/${ujian.id}`;
    setUrlShare(link);
    setTersalin(false);

    let aktif = true;
    QRCode.toDataURL(link, {
      width: 320,
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((dataUrl) => {
        if (aktif) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (aktif) setQrDataUrl(null);
      });

    return () => {
      aktif = false;
    };
  }, [ujian]);

  if (!ujian) return null;

  const teksAjakan = `Yuk coba kerjakan ujian "${ujian.judul}"! Klik tautan berikut untuk langsung lihat soal #1:`;

  async function salinTautan() {
    try {
      await navigator.clipboard.writeText(urlShare);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2500);
    } catch {
      // Fallback
    }
  }

  function unduhQr() {
    if (!qrDataUrl || !ujian) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    const slug = ujian.judul
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    a.download = `qr-ujian-${slug || ujian.id}.png`;
    a.click();
  }

  async function bagikanNative() {
    if (typeof navigator !== "undefined" && navigator.share && ujian) {
      try {
        await navigator.share({
          title: ujian.judul,
          text: teksAjakan,
          url: urlShare,
        });
      } catch {
        // Pengguna membatalkan dialog share
      }
    }
  }

  const linkWa = `https://wa.me/?text=${encodeURIComponent(
    `${teksAjakan}\n${urlShare}`
  )}`;
  const linkTelegram = `https://t.me/share/url?url=${encodeURIComponent(
    urlShare
  )}&text=${encodeURIComponent(teksAjakan)}`;
  const linkX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    teksAjakan
  )}&url=${encodeURIComponent(urlShare)}`;
  const linkFb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    urlShare
  )}`;

  const bisaWebShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onTutup}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60">
              <Share2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                Bagikan Ujian
              </h3>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {ujian.judul}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup modal bagikan"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-4 gap-3">
          {qrDataUrl ? (
            <div className="rounded-2xl bg-white p-2.5 shadow-sm border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`QR Code untuk ujian ${ujian.judul}`}
                className="h-44 w-44 rounded-lg"
              />
            </div>
          ) : (
            <div className="h-44 w-44 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={unduhQr}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Unduh QR (PNG)</span>
            </button>
            <a
              href={urlShare}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              <span>Buka Link</span>
            </a>
          </div>
        </div>

        {/* Salin Link */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tautan Langsung ke Soal
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={urlShare}
              onFocus={(e) => e.currentTarget.select()}
              className="h-10 flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={salinTautan}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white shadow-sm transition-all cursor-pointer ${
                tersalin
                  ? "bg-emerald-600 hover:bg-emerald-500"
                  : "bg-blue-600 hover:bg-blue-500"
              }`}
            >
              {tersalin ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tombol Media Sosial */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bagikan ke Media Sosial
          </p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={linkWa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-xs transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={linkTelegram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-white shadow-xs transition-colors"
            >
              <Send className="h-4 w-4" />
              <span>Telegram</span>
            </a>
            <a
              href={linkX}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-white shadow-xs transition-colors border border-slate-700"
            >
              <span>X (Twitter)</span>
            </a>
            <a
              href={linkFb}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-xs font-bold text-white shadow-xs transition-colors"
            >
              <span>Facebook</span>
            </a>
          </div>

          {bisaWebShare && (
            <button
              type="button"
              onClick={bagikanNative}
              className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>Bagikan Lewat Aplikasi Lainnya</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
