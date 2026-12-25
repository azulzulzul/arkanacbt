"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Award } from "lucide-react";
import type { SyaratSertifikatKelas } from "@/lib/syarat-sertifikat";

export interface NilaiSertifikatKelas {
  sertifikat_aktif: boolean;
  sertifikat_syarat: SyaratSertifikatKelas;
  sertifikat_ujian_akhir_id: string;
  sertifikat_siap: boolean;
}

interface UjianAkhir {
  id: string;
  judul: string;
  aktif_sertifikat?: boolean;
}

const PILIHAN: Array<{ id: SyaratSertifikatKelas; label: string }> = [
  { id: "simak", label: "Selesai menyimak semua materi" },
  { id: "simak_kuis", label: "Selesai menyimak dan lulus semua kuis materi" },
  { id: "ujian_akhir", label: "Ditambah lulus ujian akhir" },
];

export default function PengaturanSertifikatKelas({
  kelasId,
  nilai,
  onUbah,
}: {
  /** Null saat membuat kelas baru. */
  kelasId: string | null;
  nilai: NilaiSertifikatKelas;
  onUbah: (nilai: NilaiSertifikatKelas) => void;
}) {
  const [ujianAkhir, setUjianAkhir] = useState<UjianAkhir[] | null>(null);
  const [jumlahKuis, setJumlahKuis] = useState<number | null>(null);

  useEffect(() => {
    if (!nilai.sertifikat_aktif || !kelasId) return;
    let batal = false;
    fetch("/api/admin/ujian", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (batal || !Array.isArray(data?.ujian)) return;
        const sekelas = data.ujian.filter(
          (u: { kelas_id?: string | null }) => u.kelas_id === kelasId
        );
        const kuis = (u: { ujian_materi?: Array<{ gerbang: boolean }> }) =>
          (u.ujian_materi || []).some((r) => r.gerbang);
        setJumlahKuis(sekelas.filter(kuis).length);
        setUjianAkhir(sekelas.filter((u: Parameters<typeof kuis>[0]) => !kuis(u)));
      })
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, [kelasId, nilai.sertifikat_aktif]);

  const terpilih = ujianAkhir?.find((u) => u.id === nilai.sertifikat_ujian_akhir_id);
  const peringatan =
    nilai.sertifikat_syarat === "simak_kuis" && jumlahKuis === 0
      ? "Kelas ini belum punya kuis materi, jadi cukup menyimak untuk lulus."
      : nilai.sertifikat_syarat === "ujian_akhir" && ujianAkhir && !terpilih
      ? "Ujian akhir belum dipilih atau sudah tidak ada. Sertifikat tidak akan terbit."
      : null;

  return (
    <fieldset className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold">
          <Award className="h-4 w-4 text-amber-500" />
          Sertifikat Kelas
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={nilai.sertifikat_aktif}
          onChange={(e) => onUbah({ ...nilai, sertifikat_aktif: e.target.checked })}
          className="h-4 w-4 accent-blue-600"
        />
      </label>

      {nilai.sertifikat_aktif && (
        <>
          <div className="space-y-1.5">
            {PILIHAN.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-start gap-2 text-xs">
                <input
                  type="radio"
                  name="sertifikat_syarat"
                  disabled={p.id === "ujian_akhir" && !kelasId}
                  checked={nilai.sertifikat_syarat === p.id}
                  onChange={() => onUbah({ ...nilai, sertifikat_syarat: p.id })}
                  className="mt-0.5 accent-blue-600"
                />
                <span>
                  {p.label}
                  {p.id === "ujian_akhir" && !kelasId && " (setelah kelas dibuat)"}
                </span>
              </label>
            ))}
          </div>

          {nilai.sertifikat_syarat === "ujian_akhir" && (
            <label className="block space-y-1 text-xs font-bold">
              <span>Ujian akhir</span>
              <select
                value={terpilih ? nilai.sertifikat_ujian_akhir_id : ""}
                onChange={(e) =>
                  onUbah({ ...nilai, sertifikat_ujian_akhir_id: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-normal"
              >
                <option value="">Pilih ujian di kelas ini</option>
                {(ujianAkhir || []).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.judul}
                  </option>
                ))}
              </select>
            </label>
          )}

          {terpilih?.aktif_sertifikat && nilai.sertifikat_syarat === "ujian_akhir" && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Peserta akan menerima 2 sertifikat: ujian akhir dan kelas.
            </p>
          )}

          {peringatan && (
            <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{peringatan}</span>
            </p>
          )}

          <label className="flex cursor-pointer items-start gap-2 text-xs">
            <input
              type="checkbox"
              checked={nilai.sertifikat_siap}
              onChange={(e) => onUbah({ ...nilai, sertifikat_siap: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-blue-600"
            />
            <span>
              <strong>Kelas sudah lengkap.</strong> Sertifikat baru terbit setelah ini
              dicentang.
            </span>
          </label>

          <Link
            href="/admin/sertifikat?jenis=kelas"
            className="inline-block text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Atur desain sertifikat kelas
          </Link>
        </>
      )}
    </fieldset>
  );
}
