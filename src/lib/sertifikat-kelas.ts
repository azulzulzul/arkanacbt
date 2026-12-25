/**
 * Penerbitan & pembatalan Sertifikat Kelas di server (PRD 2E).
 * Semua pembacaan memakai `select("*")` agar aman saat migrasi 0017 belum dijalankan:
 * kolom yang belum ada berarti fiturnya mati.
 */
import type { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { cekAksesKelas } from "@/lib/akses-kelas";
import { rapikanNamaPeserta } from "@/lib/nama";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import {
  buatKodeSertifikat,
  ambilTemplateAktif,
} from "@/lib/sertifikat-server";
import {
  hitungSyaratKelas,
  lulusSah,
  type HasilSyaratKelas,
  type PercobaanSyarat,
  type SyaratSertifikatKelas,
} from "@/lib/syarat-sertifikat";
import type { Kelas, Sertifikat } from "@/types/database";

type Admin = ReturnType<typeof buatKlienSupabaseAdmin>;

export interface StatusSertifikatKelas {
  syarat: SyaratSertifikatKelas;
  siap: boolean;
  /** Null bila sertifikat sudah terbit, karena syarat tidak perlu dihitung lagi. */
  hasil: HasilSyaratKelas | null;
  /** Sertifikat sah milik peserta untuk kelas ini, bila ada. */
  sertifikat: Sertifikat | null;
  baruTerbit: boolean;
}

async function ambilSertifikatSah(adminDb: Admin, kelasId: string, pesertaId: string) {
  const { data } = await adminDb
    .from("sertifikat")
    .select("*")
    .eq("kelas_id", kelasId)
    .eq("peserta_id", pesertaId)
    .eq("status", "valid")
    .maybeSingle();
  return (data as Sertifikat | null) ?? null;
}

async function hitungUntukPeserta(adminDb: Admin, kelas: Kelas, pesertaId: string) {
  const { data: materi, error: errMateri } = await adminDb
    .from("materi")
    .select("id")
    .eq("kelas_id", kelas.id)
    .eq("status", "terbit");
  if (errMateri) throw new Error(errMateri.message);
  const materiIds = (materi || []).map((m) => m.id as string);

  const [resProgres, resRelasi] = materiIds.length
    ? await Promise.all([
        adminDb
          .from("progres_materi")
          .select("materi_id")
          .eq("peserta_id", pesertaId)
          .eq("selesai", true)
          .in("materi_id", materiIds),
        adminDb
          .from("ujian_materi")
          .select("ujian_id, ujian!inner(status)")
          .eq("gerbang", true)
          .in("materi_id", materiIds),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];
  const errBaca = resProgres.error || resRelasi.error;
  if (errBaca) throw new Error(errBaca.message);

  const kuisIds = (resRelasi.data || [])
    .filter((r) => {
      const u = (Array.isArray(r.ujian) ? r.ujian[0] : r.ujian) as { status?: string } | null;
      return u?.status === "terbit" || u?.status === "ditutup";
    })
    .map((r) => r.ujian_id as string);

  // Ujian akhir hanya sah bila masih milik kelas ini dan bukan kuis materi.
  let ujianAkhirId: string | null = null;
  if (kelas.sertifikat_syarat === "ujian_akhir" && kelas.sertifikat_ujian_akhir_id) {
    const id = kelas.sertifikat_ujian_akhir_id;
    const [{ data: ujian }, { count }] = await Promise.all([
      adminDb.from("ujian").select("kelas_id").eq("id", id).maybeSingle(),
      adminDb
        .from("ujian_materi")
        .select("ujian_id", { count: "exact", head: true })
        .eq("ujian_id", id)
        .eq("gerbang", true),
    ]);
    if (ujian?.kelas_id === kelas.id && !count) ujianAkhirId = id;
  }

  const ujianIds = [...kuisIds, ...(ujianAkhirId ? [ujianAkhirId] : [])];
  let percobaan: PercobaanSyarat[] = [];
  if (ujianIds.length) {
    const { data, error } = await adminDb
      .from("percobaan_ujian")
      .select("ujian_id, status, lulus, nilai")
      .eq("peserta_id", pesertaId)
      .in("ujian_id", ujianIds);
    if (error) throw new Error(error.message);
    percobaan = (data || []) as PercobaanSyarat[];
  }

  const hasil = hitungSyaratKelas({
    syarat: kelas.sertifikat_syarat ?? "simak_kuis",
    materiIds,
    materiSelesai: new Set((resProgres.data || []).map((p) => p.materi_id as string)),
    kuisIds,
    ujianAkhirId,
    percobaan,
  });
  return { hasil, materiIds };
}

/**
 * Menghitung status sertifikat kelas seorang peserta dan menerbitkannya bila syarat terpenuhi.
 * Mengembalikan null bila kelas tidak memakai sertifikat atau pengguna bukan peserta.
 */
export async function periksaSertifikatKelas(
  adminDb: Admin,
  kelasId: string,
  pesertaId: string
): Promise<StatusSertifikatKelas | null> {
  const { data: kelasRaw } = await adminDb
    .from("kelas")
    .select("*")
    .eq("id", kelasId)
    .maybeSingle();
  const kelas = kelasRaw as Kelas | null;
  if (!kelas?.sertifikat_aktif) return null;

  const { data: profil } = await adminDb
    .from("profil")
    .select("nama_lengkap, email, peran")
    .eq("id", pesertaId)
    .maybeSingle();
  if (!profil || profil.peran !== "peserta") return null;

  const ada = await ambilSertifikatSah(adminDb, kelasId, pesertaId);
  const status: StatusSertifikatKelas = {
    syarat: kelas.sertifikat_syarat ?? "simak_kuis",
    siap: Boolean(kelas.sertifikat_siap),
    hasil: null,
    sertifikat: ada,
    baruTerbit: false,
  };
  if (ada) return status;

  const { hasil, materiIds } = await hitungUntukPeserta(adminDb, kelas, pesertaId);
  status.hasil = hasil;
  if (!status.siap || !hasil.terpenuhi) return status;

  const akses = await cekAksesKelas(adminDb, kelasId, pesertaId, profil.peran);
  if (!akses.diizinkan) return status;

  const [pengaturan, template] = await Promise.all([
    ambilPengaturanSitus(),
    ambilTemplateAktif(adminDb, "kelas"),
  ]);
  const penyelenggara = pengaturan.nama_situs || "ArkanaCBT";
  const kode = buatKodeSertifikat(penyelenggara);
  const sekarang = new Date().toISOString();

  const { data: baru, error } = await adminDb
    .from("sertifikat")
    .insert({
      jenis: "kelas",
      kelas_id: kelasId,
      peserta_id: pesertaId,
      kode_verifikasi: kode,
      template_id: template?.id || null,
      snapshot_data_json: {
        nama_peserta: rapikanNamaPeserta(profil.nama_lengkap || profil.email) || "Peserta",
        judul_kelas: kelas.judul,
        // Dipakai juga untuk nama berkas dan desain yang disalin dari sertifikat ujian.
        judul_ujian: kelas.judul,
        jumlah_materi: hasil.totalMateri,
        nilai: hasil.nilaiRataRata ?? 0,
        nilai_rata_rata: hasil.nilaiRataRata,
        tanggal_lulus: sekarang,
        kode_verifikasi: kode,
        penyelenggara,
        materi_ids: materiIds,
        ujian_ids: hasil.ujianDipakai,
      },
      snapshot_template_json: template || {},
      status: "valid",
    })
    .select("*")
    .single();

  if (error) {
    // 23505: pemeriksaan lain sudah lebih dulu menerbitkannya.
    if (error.code !== "23505") throw new Error(error.message);
    status.sertifikat = await ambilSertifikatSah(adminDb, kelasId, pesertaId);
    return status;
  }
  status.sertifikat = baru as Sertifikat;
  status.baruTerbit = true;
  return status;
}

/** Varian yang tidak pernah menggagalkan alur pemanggil. */
export async function periksaSertifikatKelasAman(
  adminDb: Admin,
  kelasId: string,
  pesertaId: string
): Promise<StatusSertifikatKelas | null> {
  try {
    return await periksaSertifikatKelas(adminDb, kelasId, pesertaId);
  } catch (err) {
    console.error("[sertifikat-kelas] gagal memeriksa", err);
    return null;
  }
}

/**
 * Dipanggil setelah hasil ujian dianulir atau direset. Sertifikat kelas dibatalkan bila
 * ujian itu dipakai untuk meluluskan dan peserta tidak lagi punya percobaan lulus.
 * Materi yang ditambahkan belakangan tidak ikut diperhitungkan.
 */
export async function tinjauSertifikatKelasSetelahHasilHilang(
  adminDb: Admin,
  pesertaId: string,
  ujianId: string
): Promise<boolean> {
  const { data: milik, error } = await adminDb
    .from("sertifikat")
    .select("*")
    .eq("peserta_id", pesertaId)
    .eq("status", "valid")
    .is("percobaan_id", null);
  if (error) throw new Error(error.message);

  const terdampak = ((milik || []) as Sertifikat[]).filter((s) =>
    s.snapshot_data_json.ujian_ids?.includes(ujianId)
  );
  if (!terdampak.length) return false;

  const { data: percobaan, error: errCoba } = await adminDb
    .from("percobaan_ujian")
    .select("status, lulus")
    .eq("peserta_id", pesertaId)
    .eq("ujian_id", ujianId);
  if (errCoba) throw new Error(errCoba.message);
  if ((percobaan || []).some(lulusSah)) return false;

  const { error: errBatal } = await adminDb
    .from("sertifikat")
    .update({ status: "dibatalkan" })
    .in("id", terdampak.map((s) => s.id));
  if (errBatal) throw new Error(errBatal.message);
  return true;
}
