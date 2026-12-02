"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  X,
  Copy,
  Check,
  Download,
  Share2,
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
  const [blobThumbnail, setBlobThumbnail] = useState<Blob | null>(null);
  const [tersalin, setTersalin] = useState(false);
  const [teksTersalin, setTeksTersalin] = useState(false);

  useEffect(() => {
    if (!ujian) return;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || "";
    const link = `${origin}/ujian/${ujian.id}`;
    setUrlShare(link);
    setTersalin(false);
    setTeksTersalin(false);
    setBlobThumbnail(null);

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

    // Pra-muat thumbnail OG soal #1 untuk lampiran Web Share API di HP
    fetch(`/ujian/${ujian.id}/opengraph-image`)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (aktif && blob && blob.type.startsWith("image/")) {
          setBlobThumbnail(blob);
        }
      })
      .catch(() => {});

    return () => {
      aktif = false;
    };
  }, [ujian]);

  if (!ujian) return null;

  const teksAjakan = `Ikut Kerjakan Soal Latihan 📝 "${ujian.judul}" di sini`;
  const teksLengkap = `${teksAjakan} ${urlShare}`;

  async function salinTautan() {
    try {
      await navigator.clipboard.writeText(urlShare);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2500);
    } catch {
      // Fallback
    }
  }

  async function salinTeksDanLink() {
    try {
      await navigator.clipboard.writeText(teksLengkap);
      setTeksTersalin(true);
      setTimeout(() => setTeksTersalin(false), 2500);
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
    if (typeof navigator === "undefined" || !navigator.share || !ujian) return;
    try {
      if (blobThumbnail) {
        const slug = ujian.judul
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const file = new File([blobThumbnail], `pratinjau-${slug || ujian.id}.png`, {
          type: "image/png",
        });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: ujian.judul,
            text: teksLengkap,
            files: [file],
          });
          return;
        }
      }

      await navigator.share({
        title: ujian.judul,
        text: teksAjakan,
        url: urlShare,
      });
    } catch {
      // Pengguna membatalkan dialog share
    }
  }

  const linkWa = `https://wa.me/?text=${encodeURIComponent(teksLengkap)}`;
  const linkTelegram = `https://t.me/share/url?url=${encodeURIComponent(
    urlShare
  )}&text=${encodeURIComponent(teksAjakan)}`;
  const linkX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    teksAjakan
  )}&url=${encodeURIComponent(urlShare)}`;
  const linkFb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    urlShare
  )}&quote=${encodeURIComponent(teksAjakan)}`;

  const bisaWebShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onTutup}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto"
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
        <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-3.5 gap-2.5">
          {qrDataUrl ? (
            <div className="rounded-2xl bg-white p-2 shadow-sm border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`QR Code untuk ujian ${ujian.judul}`}
                className="h-40 w-40 rounded-lg"
              />
            </div>
          ) : (
            <div className="h-40 w-40 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={unduhQr}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Unduh QR</span>
            </button>
            <a
              href={urlShare}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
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

        {/* Bagikan ke Media Sosial (Ikon Compact Serupa Share Sertifikat) */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bagikan ke Media Sosial
          </p>

          <div className="flex items-center justify-between gap-2">
            {/* WhatsApp */}
            <a
              href={linkWa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bagikan ke WhatsApp"
              title="WhatsApp"
              className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.625.172.297.766 1.266 1.656 2.047 1.141 1.016 2.094 1.328 2.406 1.484.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.25.688-.156.281.094 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
              </svg>
            </a>

            {/* Telegram */}
            <a
              href={linkTelegram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bagikan ke Telegram"
              title="Telegram"
              className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-[#229ED9] text-white shadow-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 0 0-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
              </svg>
            </a>

            {/* Facebook */}
            <a
              href={linkFb}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bagikan ke Facebook"
              title="Facebook"
              className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-[#1877F2] text-white shadow-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
            </a>

            {/* X / Twitter */}
            <a
              href={linkX}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bagikan ke X"
              title="X"
              className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-slate-900 dark:bg-slate-700 text-white shadow-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>

            {/* Native Share (Aplikasi Lainnya) */}
            {bisaWebShare && (
              <button
                type="button"
                onClick={bagikanNative}
                aria-label="Bagikan lewat aplikasi lainnya"
                title="Aplikasi lainnya"
                className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
              </button>
            )}

            {/* Salin Teks Ajakan + Link */}
            <button
              type="button"
              onClick={salinTeksDanLink}
              aria-label="Salin teks ajakan dan tautan"
              title={teksTersalin ? "Teks tersalin!" : "Salin teks ajakan"}
              className={`flex h-11 flex-1 items-center justify-center rounded-2xl border active:scale-95 transition-all cursor-pointer ${
                teksTersalin
                  ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
                  : "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {teksTersalin ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
