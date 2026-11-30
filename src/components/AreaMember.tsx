"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  Award,
  History,
  Download,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  Calendar,
  Sparkles,
} from "lucide-react";
import ProfilForm from "@/components/ProfilForm";
import RekamanMateriNonaktif from "@/components/RekamanMateriNonaktif";
import { dapatkanInfoGrade } from "@/lib/grade";
import type { Profil } from "@/types/database";

export interface ItemSertifikatMember {
  id: string;
  kode_verifikasi: string;
  percobaan_id: string;
  ujian_id: string;
  judul_ujian: string;
  nilai: number;
  grade: string | null;
  terbit_pada: string;
}

export interface ItemRiwayatMember {
  id: string;
  ujian_id: string;
  judul_ujian: string;
  status: string;
  nilai: number;
  grade: string | null;
  lulus: boolean;
  jumlah_benar: number;
  total_soal: number;
  durasi_detik: number | null;
  waktu_mulai: string;
  waktu_selesai: string | null;
  sertifikat_id?: string | null;
}

interface AreaMemberProps {
  profil: Profil;
  wajibLengkapi: boolean;
  daftarSertifikat: ItemSertifikatMember[];
  daftarRiwayat: ItemRiwayatMember[];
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

function formatDurasi(detik: number | null): string {
  if (!detik || detik <= 0) return "—";
  const mnt = Math.floor(detik / 60);
  const dtk = detik % 60;
  return `${mnt}m ${dtk}d`;
}

export default function AreaMember({
  profil,
  wajibLengkapi,
  daftarSertifikat,
  daftarRiwayat,
}: AreaMemberProps) {
  const [tabAktif, setTabAktif] = useState<"profil" | "sertifikat" | "riwayat">(
    wajibLengkapi ? "profil" : "sertifikat"
  );

  return (
    <div className="space-y-6">
      {/* Header Area Member dengan Glassmorphism Modern */}
      <div className="glass-card rounded-2xl p-6 transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50 mb-2">
              <Sparkles className="h-3 w-3 text-blue-500" />
              Area Member Peserta
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {profil.nama_lengkap || "Peserta Arkana-LMS"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {profil.email} • WhatsApp: {profil.nomor_whatsapp || "Belum diisi"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-xs backdrop-blur-sm">
              Sertifikat: <strong className="text-blue-600 dark:text-blue-400">{daftarSertifikat.length}</strong>
            </span>
            <span className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-xs backdrop-blur-sm">
              Ujian Selesai: <strong className="text-emerald-600 dark:text-emerald-400">{daftarRiwayat.filter((r) => r.status === "selesai").length}</strong>
            </span>
          </div>
        </div>

        {/* Tab Navigasi Modern */}
        <div className="mt-6 flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTabAktif("sertifikat")}
            className={`min-h-[48px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabAktif === "sertifikat"
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Sertifikat Saya ({daftarSertifikat.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif("riwayat")}
            className={`min-h-[48px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabAktif === "riwayat"
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <History className="h-4 w-4" />
            <span>Riwayat Ujian ({daftarRiwayat.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif("profil")}
            className={`min-h-[48px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabAktif === "profil"
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profil Saya</span>
          </button>
        </div>
      </div>

      {/* KONTEN TAB 1: SERTIFIKAT SAYA */}
      {tabAktif === "sertifikat" && (
        <div className="space-y-4">
          {daftarSertifikat.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Belum Ada Sertifikat
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Belum ada sertifikat yang diraih. Selesaikan ujian dengan nilai lulus untuk memperoleh sertifikat resmi ber-QR code.
              </p>
              <div className="pt-2">
                <Link href="/ujian" className="tombol-utama inline-flex items-center gap-2 text-sm hover-lift">
                  <span>Lihat Katalog Ujian</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {daftarSertifikat.map((cert) => {
                const infoGrade = dapatkanInfoGrade(cert.grade);
                return (
                  <div
                    key={cert.id}
                    className="glass-card hover-lift rounded-2xl p-5 flex flex-col justify-between border-t-4 border-t-blue-600 dark:border-t-blue-500 space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {formatTanggalIndo(cert.terbit_pada)}
                        </span>
                        <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/50">
                          Nilai: {cert.nilai}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                        {cert.judul_ujian}
                      </h3>

                      {infoGrade.grade && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
                          <span className="font-arabic-amiri font-bold text-sm">{infoGrade.arab}</span>
                          <span>• {infoGrade.label}</span>
                        </div>
                      )}

                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                        No. Sertifikat: <span className="font-mono text-slate-900 dark:text-slate-200 font-semibold">{cert.kode_verifikasi}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <a
                        href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm transition-all"
                      >
                        <Download className="h-4 w-4" />
                        <span>Unduh PDF</span>
                      </a>
                      <a
                        href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=png`}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                      >
                        <Download className="h-4 w-4" />
                        <span>Unduh PNG</span>
                      </a>
                      <Link
                        href={`/verify/${cert.kode_verifikasi}`}
                        className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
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
      )}

      {/* KONTEN TAB 2: RIWAYAT UJIAN */}
      {tabAktif === "riwayat" && (
        <div className="space-y-4">
          {daftarRiwayat.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <History className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Belum Ada Riwayat Ujian
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Belum ada rekapan pengerjaan. Pilih paket ujian di katalog untuk mulai berlatih.
              </p>
              <div className="pt-2">
                <Link href="/ujian" className="tombol-utama inline-flex items-center gap-2 text-sm hover-lift">
                  <span>Mulai Mengerjakan Ujian</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden divide-y divide-slate-200/80 dark:divide-slate-800">
              {daftarRiwayat.map((item) => {
                const infoGrade = dapatkanInfoGrade(item.grade);
                const adalahSelesai = item.status === "selesai";
                const adalahDianulir = item.status === "dianulir";

                return (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">
                          {item.judul_ujian}
                        </h4>
                        {adalahDianulir ? (
                          <span className="rounded-full bg-rose-50 dark:bg-rose-950/50 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/50">
                            Dianulir
                          </span>
                        ) : item.lulus ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/50">
                            <CheckCircle2 className="h-3 w-3" /> Lulus
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/50">
                            <XCircle className="h-3 w-3" /> Tidak Lulus
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatTanggalIndo(item.waktu_selesai || item.waktu_mulai)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Durasi: {formatDurasi(item.durasi_detik)}
                        </span>
                        <span>•</span>
                        <span>
                          Benar: {item.jumlah_benar}/{item.total_soal} soal
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                          {item.nilai}
                        </div>
                        {infoGrade.grade && (
                          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {infoGrade.arab} ({infoGrade.label})
                          </div>
                        )}
                      </div>

                      <Link
                        href={`/ujian/${item.ujian_id}/hasil?percobaan_id=${item.id}`}
                        className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        Detail Hasil
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* KONTEN TAB 3: PROFIL SAYA */}
      {tabAktif === "profil" && (
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            Pengaturan Profil Peserta
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Pastikan nama lengkap sesuai kartu identitas resmi untuk pencetakan sertifikat.
          </p>
          <ProfilForm profil={profil} wajibLengkapi={wajibLengkapi} />
        </div>
      )}

      {/* MODUL MATERI REKAMAN NONAKTIF */}
      <RekamanMateriNonaktif />
    </div>
  );
}
