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
      {/* Header Area Member */}
      <div className="kartu-putih p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#1d4ed8] mb-2">
              Area Member Peserta
            </span>
            <h1 className="text-2xl font-bold text-[#0f172a]">
              {profil.nama_lengkap || "Peserta Arkana-LMS"}
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              {profil.email} • WhatsApp: {profil.nomor_whatsapp || "Belum diisi"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2 text-xs font-semibold text-[#334155]">
              Sertifikat: <strong className="text-[#2563eb]">{daftarSertifikat.length}</strong>
            </span>
            <span className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2 text-xs font-semibold text-[#334155]">
              Ujian Selesai: <strong className="text-[#16a34a]">{daftarRiwayat.filter((r) => r.status === "selesai").length}</strong>
            </span>
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="mt-6 flex border-b border-[#e2e8f0] gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTabAktif("sertifikat")}
            className={`min-h-[48px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              tabAktif === "sertifikat"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Sertifikat Saya ({daftarSertifikat.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif("riwayat")}
            className={`min-h-[48px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              tabAktif === "riwayat"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
          >
            <History className="h-4 w-4" />
            <span>Riwayat Ujian ({daftarRiwayat.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif("profil")}
            className={`min-h-[48px] px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              tabAktif === "profil"
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#0f172a]"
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
            <div className="kartu-putih p-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-[#0f172a]">
                Belum Ada Sertifikat
              </h3>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                Belum ada sertifikat. Selesaikan ujian dengan nilai lulus untuk mendapatkan sertifikat resmi.
              </p>
              <div className="pt-2">
                <Link href="/ujian" className="tombol-utama inline-flex items-center gap-2 text-sm">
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
                    className="kartu-putih p-5 flex flex-col justify-between border-t-4 border-[#2563eb] space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[#64748b]">
                          {formatTanggalIndo(cert.terbit_pada)}
                        </span>
                        <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                          Nilai: {cert.nilai}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-[#0f172a] mt-2">
                        {cert.judul_ujian}
                      </h3>

                      {infoGrade.grade && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#f1f5f9] px-2.5 py-1 text-xs font-semibold text-[#1e3a8a]">
                          <span className="font-arabic-amiri font-bold text-sm">{infoGrade.arab}</span>
                          <span>• {infoGrade.label}</span>
                        </div>
                      )}

                      <p className="text-xs text-[#64748b] mt-3">
                        No. Sertifikat: <span className="font-mono text-[#0f172a] font-semibold">{cert.kode_verifikasi}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#e2e8f0] flex flex-wrap items-center gap-2">
                      <a
                        href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563eb] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                      >
                        <Download className="h-4 w-4" />
                        <span>Unduh PDF</span>
                      </a>
                      <a
                        href={`/api/sertifikat/unduh?percobaan_id=${cert.percobaan_id}&format=png`}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc]"
                      >
                        <Download className="h-4 w-4" />
                        <span>Unduh PNG</span>
                      </a>
                      <Link
                        href={`/verify/${cert.kode_verifikasi}`}
                        className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#cbd5e1] p-2 text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc]"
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
            <div className="kartu-putih p-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
                <History className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-[#0f172a]">
                Belum Ada Riwayat Ujian
              </h3>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                Belum ada riwayat ujian. Pilih ujian di katalog untuk mulai mengerjakan.
              </p>
              <div className="pt-2">
                <Link href="/ujian" className="tombol-utama inline-flex items-center gap-2 text-sm">
                  <span>Mulai Mengerjakan Ujian</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="kartu-putih overflow-hidden divide-y divide-[#e2e8f0]">
              {daftarRiwayat.map((item) => {
                const infoGrade = dapatkanInfoGrade(item.grade);
                const adalahSelesai = item.status === "selesai";
                const adalahDianulir = item.status === "dianulir";

                return (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f8fafc] transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-[#0f172a]">
                          {item.judul_ujian}
                        </h4>
                        {adalahDianulir ? (
                          <span className="rounded-full bg-[#fef2f2] px-2.5 py-0.5 text-xs font-bold text-[#dc2626] flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Dianulir
                          </span>
                        ) : item.lulus ? (
                          <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-xs font-bold text-[#15803d] flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Lulus
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#fef2f2] px-2.5 py-0.5 text-xs font-bold text-[#dc2626] flex items-center gap-1">
                            <XCircle className="h-3 w-3" />
                            Tidak Lulus
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748b]">
                        <span>Tanggal: {formatTanggalIndo(item.waktu_selesai || item.waktu_mulai)}</span>
                        <span>Durasi: {formatDurasi(item.durasi_detik)}</span>
                        <span>Benar: {item.jumlah_benar}/{item.total_soal}</span>
                        {item.lulus && infoGrade.grade && (
                          <span className="font-semibold text-[#1d4ed8]">
                            Grade: {infoGrade.label} ({infoGrade.arab})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <div className="text-right sm:mr-2">
                        <span className="text-lg font-bold text-[#0f172a]">
                          Nilai: {item.nilai}
                        </span>
                      </div>

                      {adalahSelesai && (
                        <Link
                          href={`/ujian/${item.ujian_id}/hasil`}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:bg-[#f1f5f9]"
                        >
                          <FileText className="h-4 w-4 text-[#64748b]" />
                          <span>Hasil</span>
                        </Link>
                      )}

                      {item.lulus && item.sertifikat_id && (
                        <a
                          href={`/api/sertifikat/unduh?percobaan_id=${item.id}&format=pdf`}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                          title="Unduh Sertifikat"
                        >
                          <Download className="h-4 w-4" />
                          <span>Sertifikat</span>
                        </a>
                      )}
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
        <div className="max-w-2xl mx-auto">
          <ProfilForm profil={profil} wajibLengkapi={wajibLengkapi} />
        </div>
      )}

      {/* BAGIAN REKAMAN MATERI NONAKTIF (DISIAPKAN TAPI NONAKTIF) */}
      <div className="pt-2">
        <RekamanMateriNonaktif tipe="kartu" />
      </div>
    </div>
  );
}
