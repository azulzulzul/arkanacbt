/**
 * Fungsi murni penentu kelulusan kelas untuk Sertifikat Kelas (PRD 2E.D).
 * Sengaja tanpa impor agar bisa diuji langsung dengan `node --test`.
 */

export type SyaratSertifikatKelas = "simak" | "simak_kuis" | "ujian_akhir";

export interface PercobaanSyarat {
  ujian_id: string;
  status: string;
  lulus: boolean;
  nilai: number | null;
}

export interface InputSyaratKelas {
  syarat: SyaratSertifikatKelas;
  /** Hanya materi berstatus terbit. */
  materiIds: string[];
  materiSelesai: Set<string>;
  /** Kuis materi (gerbang) yang sedang terbit atau ditutup. */
  kuisIds: string[];
  /** Ujian akhir yang sah: ada, milik kelas ini, dan bukan kuis materi. */
  ujianAkhirId: string | null;
  percobaan: PercobaanSyarat[];
}

export interface HasilSyaratKelas {
  terpenuhi: boolean;
  totalMateri: number;
  materiSelesai: number;
  totalKuis: number;
  kuisLulus: number;
  ujianAkhirLulus: boolean;
  /** Rata-rata nilai lulus tertinggi tiap kuis; null bila belum ada. */
  nilaiRataRata: number | null;
  /** Ujian yang dipakai untuk meluluskan, dicatat agar anulir bisa ditelusuri. */
  ujianDipakai: string[];
}

export function lulusSah(p: Pick<PercobaanSyarat, "status" | "lulus">): boolean {
  return p.lulus && (p.status === "selesai" || p.status === "auto_submit_waktu");
}

export function hitungSyaratKelas(input: InputSyaratKelas): HasilSyaratKelas {
  const nilaiTerbaik = new Map<string, number>();
  for (const p of input.percobaan) {
    if (!lulusSah(p)) continue;
    nilaiTerbaik.set(
      p.ujian_id,
      Math.max(nilaiTerbaik.get(p.ujian_id) ?? 0, Number(p.nilai) || 0)
    );
  }

  const materiSelesai = input.materiIds.filter((id) => input.materiSelesai.has(id)).length;
  const kuisLulus = input.kuisIds.filter((id) => nilaiTerbaik.has(id));
  const ujianAkhirLulus = Boolean(
    input.ujianAkhirId && nilaiTerbaik.has(input.ujianAkhirId)
  );

  const pakaiKuis = input.syarat !== "simak";
  const terpenuhi =
    input.materiIds.length > 0 &&
    materiSelesai === input.materiIds.length &&
    (!pakaiKuis || kuisLulus.length === input.kuisIds.length) &&
    (input.syarat !== "ujian_akhir" || ujianAkhirLulus);

  const nilaiKuis = kuisLulus.map((id) => nilaiTerbaik.get(id) as number);

  return {
    terpenuhi,
    totalMateri: input.materiIds.length,
    materiSelesai,
    totalKuis: pakaiKuis ? input.kuisIds.length : 0,
    kuisLulus: pakaiKuis ? kuisLulus.length : 0,
    ujianAkhirLulus,
    nilaiRataRata: nilaiKuis.length
      ? Math.round((nilaiKuis.reduce((a, b) => a + b, 0) / nilaiKuis.length) * 100) / 100
      : null,
    ujianDipakai: [
      ...(pakaiKuis ? input.kuisIds : []),
      ...(input.syarat === "ujian_akhir" && input.ujianAkhirId ? [input.ujianAkhirId] : []),
    ],
  };
}

/** Kalimat sisa syarat untuk peserta, atau null bila sudah terpenuhi. */
export function teksSisaSyarat(
  hasil: HasilSyaratKelas,
  syarat: SyaratSertifikatKelas
): string | null {
  if (hasil.terpenuhi) return null;
  const sisa: string[] = [];
  const materi = hasil.totalMateri - hasil.materiSelesai;
  if (materi > 0) sisa.push(`selesaikan ${materi} materi lagi`);
  const kuis = hasil.totalKuis - hasil.kuisLulus;
  if (kuis > 0) sisa.push(`lulus ${kuis} kuis lagi`);
  if (syarat === "ujian_akhir" && !hasil.ujianAkhirLulus) sisa.push("lulus ujian akhir");
  return sisa.join(", ");
}
