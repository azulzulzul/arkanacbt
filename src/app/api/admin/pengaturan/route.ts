import { NextResponse, type NextRequest } from "next/server";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

/**
 * GET: Mengambil pengaturan situs saat ini.
 */
export async function GET() {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json(
        { error: "Akses ditolak. Hanya admin yang dapat melihat pengaturan." },
        { status: 403 }
      );
    }

    const pengaturan = await ambilPengaturanSitus();
    return NextResponse.json({ sukses: true, pengaturan });
  } catch (err: unknown) {
    const pesan = err instanceof Error ? err.message : "Terjadi kesalahan";
    return NextResponse.json({ error: pesan }, { status: 500 });
  }
}

/**
 * POST: Menyimpan pembaruan pengaturan situs.
 */
export async function POST(request: NextRequest) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json(
        { error: "Akses ditolak. Hanya admin yang dapat mengubah pengaturan." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const namaSitus = (body.nama_situs as string | undefined)?.trim();
    const deskripsiSitus = (body.deskripsi_situs as string | undefined)?.trim() ?? "";
    const modeBeranda = body.mode_beranda as "landing" | "login" | "ujian" | undefined;
    const sumberLanding = body.sumber_landing as "bawaan" | "folder_khusus" | undefined;
    const nilaiKelulusanDefault = typeof body.nilai_kelulusan_default === "number" ? body.nilai_kelulusan_default : 70;
    const batasPelanggaranDefault = typeof body.batas_pelanggaran_default === "number" ? body.batas_pelanggaran_default : 3;

    if (!namaSitus) {
      return NextResponse.json(
        { error: "Nama situs tidak boleh kosong." },
        { status: 400 }
      );
    }

    const adminDb = buatKlienSupabaseAdmin();
    const { data: pengaturanAda } = await adminDb
      .from("pengaturan_situs")
      .select("id")
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (pengaturanAda) {
      const { error: errUpdate } = await adminDb
        .from("pengaturan_situs")
        .update({
          nama_situs: namaSitus,
          deskripsi_situs: deskripsiSitus,
          mode_beranda: modeBeranda || "landing",
          sumber_landing: sumberLanding || "bawaan",
          nilai_kelulusan_default: nilaiKelulusanDefault,
          batas_pelanggaran_default: batasPelanggaranDefault,
          diperbarui_pada: new Date().toISOString(),
        })
        .eq("id", pengaturanAda.id);

      if (errUpdate) {
        return NextResponse.json({ error: errUpdate.message }, { status: 500 });
      }
    } else {
      const { error: errInsert } = await adminDb.from("pengaturan_situs").insert({
        nama_situs: namaSitus,
        deskripsi_situs: deskripsiSitus,
        mode_beranda: modeBeranda || "landing",
        sumber_landing: sumberLanding || "bawaan",
        nilai_kelulusan_default: nilaiKelulusanDefault,
        batas_pelanggaran_default: batasPelanggaranDefault,
      });

      if (errInsert) {
        return NextResponse.json({ error: errInsert.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      sukses: true,
      pesan: "Pengaturan situs berhasil diperbarui.",
    });
  } catch (err: unknown) {
    const pesan = err instanceof Error ? err.message : "Terjadi kesalahan internal";
    return NextResponse.json({ error: pesan }, { status: 500 });
  }
}
