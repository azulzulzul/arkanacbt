import { redirect, notFound } from "next/navigation";
import LayarUjian from "@/components/LayarUjian";
import { wajibLogin } from "@/lib/auth";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import type {
  ArahTeks,
  PemetaanPilihan,
  PercobaanUjian,
  Soal,
  SoalSiswa,
  Ujian,
  UrutanSoalItem,
} from "@/types/database";

export const dynamic = "force-dynamic";

function acakArray<T>(arr: T[]): T[] {
  const salinan = [...arr];
  for (let i = salinan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return salinan;
}

function bentukSoalSiswa(
  soal: Soal,
  nomor: number,
  pemetaan: PemetaanPilihan[]
): SoalSiswa {
  const dataPilihanAsal = {
    A: {
      html: soal.pilihan_a_html,
      dir: soal.pilihan_a_dir as ArahTeks,
      gambar_url: soal.pilihan_a_gambar_url,
    },
    B: {
      html: soal.pilihan_b_html,
      dir: soal.pilihan_b_dir as ArahTeks,
      gambar_url: soal.pilihan_b_gambar_url,
    },
    C: {
      html: soal.pilihan_c_html,
      dir: soal.pilihan_c_dir as ArahTeks,
      gambar_url: soal.pilihan_c_gambar_url,
    },
    D: {
      html: soal.pilihan_d_html,
      dir: soal.pilihan_d_dir as ArahTeks,
      gambar_url: soal.pilihan_d_gambar_url,
    },
  };

  const pilihan = pemetaan.map((item) => {
    const dataAsal = dataPilihanAsal[item.asal];
    return {
      label: item.label,
      html: dataAsal.html,
      dir: dataAsal.dir || ("ltr" as ArahTeks),
      gambar_url: dataAsal.gambar_url,
    };
  });

  return {
    id: soal.id,
    nomor,
    pertanyaan_html: soal.pertanyaan_html,
    pertanyaan_dir: (soal.pertanyaan_dir as ArahTeks) || "ltr",
    gambar_soal_url: soal.gambar_soal_url,
    youtube_video_id: soal.youtube_video_id,
    pilihan,
  };
}

export default async function LayarUjianPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profil } = await wajibLogin({ wajibProfilLengkap: true });

  const adminDb = buatKlienSupabaseAdmin();

  // 1. Ambil data ujian
  const { data: ujianData, error: errUjian } = await adminDb
    .from("ujian")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (errUjian || !ujianData) {
    notFound();
  }
  const ujian = ujianData as Ujian;

  // 2. Ambil percobaan aktif
  let { data: percobaanAktif } = await adminDb
    .from("percobaan_ujian")
    .select("*")
    .eq("peserta_id", profil.id)
    .eq("ujian_id", ujian.id)
    .eq("status", "berlangsung")
    .order("waktu_mulai", { ascending: false })
    .maybeSingle();

  // Jika tidak ada percobaan aktif, arahkan ke halaman persiapan
  if (!percobaanAktif) {
    redirect(`/ujian/${ujian.id}/persiapan`);
  }

  const percobaan = percobaanAktif as PercobaanUjian;

  // Jika batas waktu sudah habis, arahkan ke hasil
  if (percobaan.batas_waktu && new Date() > new Date(percobaan.batas_waktu)) {
    redirect(`/ujian/${ujian.id}/hasil`);
  }

  // 3. Susun data soal siswa dari urutan_soal_json
  const urutan = percobaan.urutan_soal_json as UrutanSoalItem[];
  const daftarIdSoal = urutan.map((u) => u.soal_id);

  const { data: soalList } = await adminDb
    .from("soal")
    .select("*")
    .in("id", daftarIdSoal);

  const mapSoal: Record<string, Soal> = {};
  for (const s of soalList || []) {
    mapSoal[s.id] = s as Soal;
  }

  const daftarSoalSiswa: SoalSiswa[] = [];
  urutan.forEach((item, idx) => {
    const s = mapSoal[item.soal_id];
    if (s) {
      daftarSoalSiswa.push(bentukSoalSiswa(s, idx + 1, item.pemetaan_pilihan));
    }
  });

  // 4. Ambil jawaban peserta yang sudah tersimpan
  const { data: jawabanData } = await adminDb
    .from("jawaban_peserta")
    .select("soal_id, jawaban_dipilih, ragu_ragu")
    .eq("percobaan_id", percobaan.id);

  const mapJawaban: Record<
    string,
    { jawaban_dipilih: "A" | "B" | "C" | "D" | null; ragu_ragu: boolean }
  > = {};
  for (const j of jawabanData || []) {
    mapJawaban[j.soal_id] = {
      jawaban_dipilih: j.jawaban_dipilih,
      ragu_ragu: j.ragu_ragu,
    };
  }

  return (
    <LayarUjian
      ujian={ujian}
      percobaanAwal={percobaan}
      daftarSoal={daftarSoalSiswa}
      jawabanAwal={mapJawaban}
      namaPeserta={profil.nama_lengkap || "Peserta"}
      emailPeserta={profil.email}
    />
  );
}
