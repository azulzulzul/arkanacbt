"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Download,
  ExternalLink,
  BookOpen,
  Check,
  Copy,
  Calendar,
  Share2,
  X,
  Loader2,
  MessageCircle,
  Send,
  ImageDown,
} from "lucide-react";
import { dapatkanInfoGrade } from "@/lib/grade";

export interface ItemSertifikat {
  id: string;
  kode_verifikasi: string;
  percobaan_id: string;
  ujian_id: string;
  judul_ujian: string;
  nilai: number;
  grade: string | null;
  terbit_pada: string;
}

function formatTanggalIndo(isoString: string | null): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buatTeksUcapan(cert: ItemSertifikat, origin: string): string {
  const infoGrade = dapatkanInfoGrade(cert.grade);
  const nilaiBulat = Math.round(Number(cert.nilai || 0));
  const predikat = infoGrade.label ? ` (${infoGrade.label})` : "";
  const urlUjian = `${origin}/ujian/${cert.ujian_id}`;

  return `Alhamdulillah, saya telah menyelesaikan ujian "${cert.judul_ujian}" dengan nilai ${nilaiBulat}${predikat}. Semoga Allah mudahkan untuk mengamalkan ilmunya.\n\nUji pemahamanmu juga di sini:\n${urlUjian}`;
}

export default function DaftarSertifikatPeserta({
  daftarSertifikat,
}: {
  daftarSertifikat: ItemSertifikat[];
}) {
  const [kodeTersalin, setKodeTersalin] = useState<string | null>(null);
  const [certDibagikan, setCertDibagikan] = useState<ItemSertifikat | null>(null);
  const [sedangMemprosesShare, setSedangMemprosesShare] = useState(false);
  const [statusShare, setStatusShare] = useState<string | null>(null);

  const salinKode = (kode: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(kode);
      setKodeTersalin(kode);
      setTimeout(() => setKodeTersalin(null), 2500);
    }
  };

  const dapatkanOrigin = () => {
    if (typeof window !== "undefined") return window.location.origin;
    return process.env.NEXT_PUBLIC_SITE_URL || "";
  };

  const unduhGambarSertifikat = async (cert: ItemSertifikat): Promise<Blob | null> => {
    try {
      const res = await fetch(
        `/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=png`
      );
      if (!res.ok) return null;
      return await res.blob();
    } catch {
      return null;
    }
  };

  const picuDownloadBlob = (blob: Blob, namaFile: string) => {
    const urlObj = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = urlObj;
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(urlObj);
  };

  const bagikanNativeDenganGambar = async (cert: ItemSertifikat) => {
    setSedangMemprosesShare(true);
    setStatusShare(null);
    const origin = dapatkanOrigin();
    const teks = buatTeksUcapan(cert, origin);
    const urlUjian = `${origin}/ujian/${cert.ujian_id}`;

    try {
      const blob = await unduhGambarSertifikat(cert);
      if (blob) {
        const file = new File([blob], `sertifikat-${cert.kode_verifikasi}.png`, {
          type: "image/png",
        });

        if (
          typeof navigator !== "undefined" &&
          navigator.share &&
          navigator.canShare?.({ files: [file] })
        ) {
          await navigator.share({
            title: `Sertifikat ${cert.judul_ujian}`,
            text: teks,
            files: [file],
          });
          setStatusShare("Berhasil membuka menu bagikan dengan gambar sertifikat.");
          setSedangMemprosesShare(false);
          return;
        }

        // Cadangan desktop: unduh PNG + salin teks ucapan
        picuDownloadBlob(blob, `sertifikat-${cert.kode_verifikasi}.png`);
      }

      if (navigator?.clipboard) {
        await navigator.clipboard.writeText(teks);
      }

      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `Sertifikat ${cert.judul_ujian}`,
          text: teks,
          url: urlUjian,
        });
        setStatusShare("Tautan & ucapan dibagikan.");
      } else {
        setStatusShare(
          "Gambar sertifikat diunduh & teks ucapan disalin. Silakan tempel ke media sosial Anda."
        );
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setStatusShare("Gagal memproses bagikan otomatis. Gunakan tombol medsos di bawah.");
      }
    } finally {
      setSedangMemprosesShare(false);
    }
  };

  const siapkanUntukInstagram = async (cert: ItemSertifikat) => {
    setSedangMemprosesShare(true);
    setStatusShare(null);
    const teks = buatTeksUcapan(cert, dapatkanOrigin());

    const blob = await unduhGambarSertifikat(cert);
    if (blob) {
      picuDownloadBlob(blob, `sertifikat-${cert.kode_verifikasi}.png`);
    }
    if (navigator?.clipboard) {
      await navigator.clipboard.writeText(teks);
    }
    setStatusShare(
      "Gambar sertifikat telah diunduh & caption ucapan disalin. Siap diunggah ke Instagram Story / Feed!"
    );
    setSedangMemprosesShare(false);
  };

  const salinTeksSaja = async (cert: ItemSertifikat) => {
    const teks = buatTeksUcapan(cert, dapatkanOrigin());
    if (navigator?.clipboard) {
      await navigator.clipboard.writeText(teks);
      setStatusShare("Teks ucapan syukur & tautan ujian berhasil disalin.");
    }
  };

  return (
    <div className="space-y-4">
      {daftarSertifikat.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-xl border border-slate-200/80 dark:border-slate-800">
          <div className="mx-auto flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30">
            <Award className="h-7 w-7 sm:h-8 sm:w-8" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Belum Ada Sertifikat yang Diraih
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Sertifikat kelulusan ber-QR resmi akan otomatis terbit begitu Anda berhasil mengerjakan ujian dan melampaui nilai KKM yang ditentukan.
            </p>
          </div>
          <div className="pt-1">
            <Link
              href="/ujian"
              prefetch={true}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-600/30 hover:from-blue-500 hover:to-indigo-500 transition-all active:scale-[0.98]"
            >
              <BookOpen className="h-4 w-4" />
              <span>Jelajahi Paket Ulangan</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:gap-5 sm:grid-cols-2">
          {daftarSertifikat.map((cert, index) => {
            const infoGrade = dapatkanInfoGrade(cert.grade);
            const adalahTersalin = kodeTersalin === cert.kode_verifikasi;

            return (
              <div
                key={cert.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className="animate-stagger glass-card hover:-translate-y-1 group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl p-4 sm:p-5 transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-500 shadow-md border border-slate-200/80 dark:border-slate-800"
              >
                <div className="space-y-3">
                  {/* Baris Atas: Tanggal, Nilai, & Grade sejajar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-blue-500" />
                      {formatTanggalIndo(cert.terbit_pada)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {infoGrade.grade && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50/80 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50">
                          <span className="font-arabic-amiri text-xs">
                            {infoGrade.arab}
                          </span>
                          <span>• {infoGrade.label}</span>
                        </span>
                      )}
                      <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] sm:text-xs font-black text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 tabular-nums">
                        Nilai: {Math.round(Number(cert.nilai || 0))}
                      </span>
                    </div>
                  </div>

                  {/* Judul Ujian */}
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug truncate">
                    {cert.judul_ujian}
                  </h3>

                  {/* Nomor Registrasi Verifikasi Ringkas (1 Baris) */}
                  <div className="rounded-xl bg-slate-100/70 dark:bg-slate-800/60 px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider shrink-0">
                        Kode:
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {cert.kode_verifikasi}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => salinKode(cert.kode_verifikasi)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors shadow-xs shrink-0 cursor-pointer"
                      title="Salin Nomor Sertifikat"
                    >
                      {adalahTersalin ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Tombol Aksi Kompak: PDF, PNG, Verifikasi, Bagikan */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2">
                  <a
                    href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 transition-all active:scale-[0.98]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </a>

                  <a
                    href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=png`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PNG</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setStatusShare(null);
                      setCertDibagikan(cert);
                    }}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all active:scale-[0.98] cursor-pointer"
                    title="Bagikan ke Media Sosial"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Bagikan</span>
                  </button>

                  <Link
                    href={`/verify/${cert.kode_verifikasi}`}
                    prefetch={true}
                    className="min-h-[40px] w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shrink-0 active:scale-[0.98]"
                    title="Verifikasi Keaslian Sertifikat"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL BAGIKAN SERTIFIKAT & UCAPAN SYUKUR KE MEDSOS                   */}
      {/* ==================================================================== */}
      {certDibagikan && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Share2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  Bagikan Capaian
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {certDibagikan.judul_ujian}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCertDibagikan(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Pratinjau Teks Ucapan Syukur */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 p-3.5 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {buatTeksUcapan(certDibagikan, dapatkanOrigin())}
            </div>

            {statusShare && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {statusShare}
              </div>
            )}

            {/* Tombol Utama: Bagikan Gambar Sertifikat + Teks */}
            <button
              type="button"
              disabled={sedangMemprosesShare}
              onClick={() => bagikanNativeDenganGambar(certDibagikan)}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer disabled:opacity-60"
            >
              {sedangMemprosesShare ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menyiapkan Gambar Sertifikat...</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  <span>Bagikan Gambar + Ucapan (HP / Medsos)</span>
                </>
              )}
            </button>

            {/* Pilihan Platform Langsung */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  buatTeksUcapan(certDibagikan, dapatkanOrigin())
                )}`}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  `${dapatkanOrigin()}/ujian/${certDibagikan.ujian_id}`
                )}&quote=${encodeURIComponent(
                  buatTeksUcapan(certDibagikan, dapatkanOrigin())
                )}`}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1877F2] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Facebook</span>
              </a>

              <button
                type="button"
                disabled={sedangMemprosesShare}
                onClick={() => siapkanUntukInstagram(certDibagikan)}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                <ImageDown className="h-4 w-4" />
                <span>Instagram (PNG + Teks)</span>
              </button>

              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(
                  `${dapatkanOrigin()}/ujian/${certDibagikan.ujian_id}`
                )}&text=${encodeURIComponent(
                  buatTeksUcapan(certDibagikan, dapatkanOrigin())
                )}`}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#229ED9] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity"
              >
                <Send className="h-4 w-4" />
                <span>Telegram</span>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  buatTeksUcapan(certDibagikan, dapatkanOrigin())
                )}`}
                target="_blank"
                rel="noreferrer"
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <span>X / Twitter</span>
              </a>

              <button
                type="button"
                onClick={() => salinTeksSaja(certDibagikan)}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Salin Teks</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
