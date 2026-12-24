import { NextResponse, type NextRequest } from "next/server";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** GET: isi kelas yang akan terdampak bila kelas dihapus (khusus Admin penuh). */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const { id } = await context.params;
    const adminDb = buatKlienSupabaseAdmin();
    const [resMateri, resUjian] = await Promise.all([
      adminDb.from("materi").select("id, judul").eq("kelas_id", id).order("urutan"),
      adminDb
        .from("ujian")
        .select("id, judul, status")
        .eq("kelas_id", id)
        .order("created_at"),
    ]);
    const errIsi = resMateri.error || resUjian.error;
    if (errIsi) {
      return NextResponse.json({ error: errIsi.message }, { status: 500 });
    }

    const ujian = await Promise.all(
      (resUjian.data || []).map(async (u) => {
        const { count, error } = await adminDb
          .from("percobaan_ujian")
          .select("id", { count: "exact", head: true })
          .eq("ujian_id", u.id);
        if (error) throw new Error(error.message);
        return { ...u, jumlah_percobaan: count ?? 0 };
      })
    );

    return NextResponse.json({ sukses: true, materi: resMateri.data || [], ujian });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}
