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
  Sparkles,
  Calendar,
  ShieldCheck,
  FileCheck2,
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
    month: "long",
    year: "numeric",
  });
}

export default function DaftarSertifikatPeserta({
  daftarSertifikat,
}: {
  daftarSertifikat: ItemSertifikat[];
}) {
  const [kodeTersalin, setKodeTersalin] = useState<string | null>(null);

  const salinKode = (kode: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(kode);
      setKodeTersalin(kode);
      setTimeout(() => setKodeTersalin(null), 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Seksi */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Koleksi Sertifikat Resmi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sertifikat kelulusan sah dengan nomor registrasi unik dan QR verifikasi publik
          </p>
        </div>
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700/80 w-fit">
          {daftarSertifikat.length} Sertifikat Dimiliki
        </span>
      </div>

      {daftarSertifikat.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-xl border border-slate-200/80 dark:border-slate-800">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30">
            <Award className="h-8 w-8" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Belum Ada Sertifikat yang Diraih
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Sertifikat kelulusan ber-QR resmi akan otomatis terbit begitu Anda berhasil mengerjakan ujian dan melampaui nilai KKM yang ditentukan.
            </p>
          </div>
          <div className="pt-2">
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
        <div className="grid gap-6 sm:grid-cols-2">
          {daftarSertifikat.map((cert, index) => {
            const infoGrade = dapatkanInfoGrade(cert.grade);
            const adalahTersalin = kodeTersalin === cert.kode_verifikasi;

            return (
              <div
                key={cert.id}
                style={{ animationDelay: `${index * 60}ms` }}
                className="animate-stagger glass-card hover:-translate-y-1.5 group relative flex flex-col justify-between rounded-3xl p-6 transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-500 shadow-md border border-slate-200/80 dark:border-slate-800"
              >
                <div className="space-y-4">
                  {/* Baris Badge Atas */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-blue-500" />
                      {formatTanggalIndo(cert.terbit_pada)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-black text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 shadow-xs tabular-nums">
                        Nilai: {cert.nilai}
                      </span>
                    </div>
                  </div>

                  {/* Judul & Grade */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                      {cert.judul_ujian}
                    </h3>

                    {infoGrade.grade && (
                      <div className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-blue-50/80 dark:bg-blue-950/50 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50">
                        <span className="font-arabic-amiri font-bold text-base">
                          {infoGrade.arab}
                        </span>
                        <span>• {infoGrade.label}</span>
                      </div>
                    )}
                  </div>

                  {/* Nomor Seri Sertifikat & Salin */}
                  <div className="rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 p-3.5 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                        Nomor Registrasi Verifikasi
                      </p>
                      <p className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                        {cert.kode_verifikasi}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => salinKode(cert.kode_verifikasi)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors shadow-xs shrink-0 cursor-pointer"
                      title="Salin Nomor Sertifikat"
                    >
                      {adalahTersalin ? (
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Tombol Unduh & Verifikasi Publik */}
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
                  <a
                    href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition-all active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Unduh PDF</span>
                  </a>

                  <a
                    href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=png`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Unduh PNG</span>
                  </a>

                  <Link
                    href={`/verify/${cert.kode_verifikasi}`}
                    prefetch={true}
                    className="min-h-[44px] w-11 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shrink-0 active:scale-[0.98]"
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
    </div>
  );
}
