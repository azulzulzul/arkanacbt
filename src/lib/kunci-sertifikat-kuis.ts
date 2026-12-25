import type { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Kuis materi (gerbang) tidak punya sertifikat sendiri. Matikan saklarnya bila ujian
 * ini menjadi gerbang. Mengembalikan true bila ujiannya memang kuis materi.
 */
export async function kunciSertifikatKuis(
  adminDb: ReturnType<typeof buatKlienSupabaseAdmin>,
  ujianId: string
): Promise<boolean> {
  const { count } = await adminDb
    .from("ujian_materi")
    .select("ujian_id", { count: "exact", head: true })
    .eq("ujian_id", ujianId)
    .eq("gerbang", true);
  if (!count) return false;
  await adminDb.from("ujian").update({ aktif_sertifikat: false }).eq("id", ujianId);
  return true;
}
