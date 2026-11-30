import AppShellPeserta from "@/components/AppShellPeserta";
import AreaMember, {
  type ItemSertifikatMember,
  type ItemRiwayatMember,
} from "@/components/AreaMember";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function ProfilPage({
  searchParams,
}: {
  searchParams: Promise<{ lengkapi?: string; tab?: string }>;
}) {
  const { profil } = await wajibLogin();
  const pengaturan = await ambilPengaturanSitus();
  const params = await searchParams;
  const tabAwal =
    params.tab === "profil"
      ? "profil"
      : params.tab === "riwayat"
      ? "riwayat"
      : undefined;

  const adminDb = buatKlienSupabaseAdmin();

  // 1. Ambil sertifikat peserta yang berstatus 'valid'
  const { data: certsRaw } = await adminDb
    .from("sertifikat")
    .select(
      "id, kode_verifikasi, percobaan_id, ujian_id, terbit_pada, status, ujian:ujian_id(judul), percobaan:percobaan_id(nilai, grade)"
    )
    .eq("peserta_id", profil.id)
    .eq("status", "valid")
    .order("terbit_pada", { ascending: false });

  const daftarSertifikat: ItemSertifikatMember[] = (certsRaw || []).map((c: any) => ({
    id: c.id,
    kode_verifikasi: c.kode_verifikasi,
    percobaan_id: c.percobaan_id,
    ujian_id: c.ujian_id,
    judul_ujian: c.ujian?.judul || "Ujian",
    nilai: Number(c.percobaan?.nilai || 0),
    grade: c.percobaan?.grade || null,
    terbit_pada: c.terbit_pada,
  }));

  // 2. Ambil seluruh riwayat percobaan ujian peserta
  const { data: riwayatRaw } = await adminDb
    .from("percobaan_ujian")
    .select(
      "id, ujian_id, status, nilai, grade, lulus, jumlah_benar, total_soal, durasi_detik, waktu_mulai, waktu_selesai, ujian:ujian_id(judul), sertifikat:sertifikat(id, status)"
    )
    .eq("peserta_id", profil.id)
    .order("created_at", { ascending: false });

  const daftarRiwayat: ItemRiwayatMember[] = (riwayatRaw || []).map((r: any) => {
    const cert = Array.isArray(r.sertifikat) ? r.sertifikat[0] : r.sertifikat;
    return {
      id: r.id,
      ujian_id: r.ujian_id,
      judul_ujian: r.ujian?.judul || "Ujian",
      status: r.status,
      nilai: Number(r.nilai || 0),
      grade: r.grade || null,
      lulus: Boolean(r.lulus),
      jumlah_benar: r.jumlah_benar || 0,
      total_soal: r.total_soal || 0,
      durasi_detik: r.durasi_detik || null,
      waktu_mulai: r.waktu_mulai,
      waktu_selesai: r.waktu_selesai,
      sertifikat_id: cert?.status === "valid" ? cert.id : null,
    };
  });

  return (
    <AppShellPeserta
      namaSitus={pengaturan.nama_situs}
      namaPengguna={profil.nama_lengkap}
      peran={profil.peran}
    >
      <div className="w-full">
        <AreaMember
          profil={profil}
          wajibLengkapi={params.lengkapi === "1"}
          daftarSertifikat={daftarSertifikat}
          daftarRiwayat={daftarRiwayat}
          tabAwal={tabAwal}
        />
      </div>
    </AppShellPeserta>
  );
}
