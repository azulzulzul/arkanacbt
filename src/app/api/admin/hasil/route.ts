import { NextResponse, type NextRequest } from "next/server";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json(
        { error: "Akses ditolak. Hanya admin yang dapat mengakses data ini." },
        { status: 403 }
      );
    }

    const adminDb = buatKlienSupabaseAdmin();
    const { searchParams } = new URL(request.url);

    const ujianId = searchParams.get("ujian_id")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const tanggalMulai = searchParams.get("tanggal_mulai")?.trim() || "";
    const tanggalSelesai = searchParams.get("tanggal_selesai")?.trim() || "";
    const cari = searchParams.get("cari")?.trim() || "";
    const halaman = Math.max(1, parseInt(searchParams.get("halaman") || "1", 10));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get("limit") || "25", 10)));
    const offset = (halaman - 1) * limit;

    // 1. Ambil daftar semua ujian untuk opsi dropdown filter
    const { data: daftarUjian } = await adminDb
      .from("ujian")
      .select("id, judul, nilai_kelulusan, durasi_menit")
      .order("created_at", { ascending: false });

    // 2. Siapkan pencarian jika parameter cari diisi
    let matchedPesertaIds: string[] | null = null;
    let matchedUjianIds: string[] | null = null;

    if (cari) {
      const { data: matchedProfil } = await adminDb
        .from("profil")
        .select("id")
        .or(`nama_lengkap.ilike.%${cari}%,email.ilike.%${cari}%,nomor_whatsapp.ilike.%${cari}%`);

      matchedPesertaIds = (matchedProfil || []).map((p) => p.id);

      const { data: matchedUjian } = await adminDb
        .from("ujian")
        .select("id")
        .ilike("judul", `%${cari}%`);

      matchedUjianIds = (matchedUjian || []).map((u) => u.id);
    }

    // 3. Bangun query dasar percobaan_ujian
    let query = adminDb
      .from("percobaan_ujian")
      .select(
        `
        id,
        ujian_id,
        peserta_id,
        status,
        waktu_mulai,
        batas_waktu,
        waktu_selesai,
        durasi_detik,
        jumlah_benar,
        total_soal,
        nilai,
        lulus,
        grade,
        jumlah_pelanggaran,
        alasan_anulir,
        dianulir_oleh,
        dianulir_pada,
        created_at,
        peserta:profil!peserta_id(id, nama_lengkap, email, nomor_whatsapp),
        ujian:ujian!ujian_id(id, judul, nilai_kelulusan, durasi_menit),
        admin_anulir:profil!dianulir_oleh(id, nama_lengkap, email),
        sertifikat(id, kode_verifikasi, status)
      `,
        { count: "exact" }
      );

    if (ujianId && ujianId !== "semua") {
      query = query.eq("ujian_id", ujianId);
    }

    if (status && status !== "semua") {
      query = query.eq("status", status);
    }

    if (tanggalMulai) {
      query = query.gte("created_at", `${tanggalMulai}T00:00:00.000Z`);
    }

    if (tanggalSelesai) {
      query = query.lte("created_at", `${tanggalSelesai}T23:59:59.999Z`);
    }

    if (cari) {
      const allFilterIds = [...(matchedPesertaIds || [])];
      if (allFilterIds.length > 0 && (matchedUjianIds || []).length > 0) {
        query = query.or(
          `peserta_id.in.(${allFilterIds.join(",")}),ujian_id.in.(${(matchedUjianIds || []).join(",")})`
        );
      } else if (allFilterIds.length > 0) {
        query = query.in("peserta_id", allFilterIds);
      } else if ((matchedUjianIds || []).length > 0) {
        query = query.in("ujian_id", matchedUjianIds!);
      } else {
        // Cari tidak cocok dengan siapa pun
        return NextResponse.json({
          percobaan: [],
          pagination: {
            total: 0,
            halaman,
            total_halaman: 0,
            limit,
          },
          statistik: {
            total_percobaan: 0,
            total_lulus: 0,
            rata_rata_nilai: 0,
            total_pelanggaran: 0,
            total_dianulir: 0,
          },
          daftar_ujian: daftarUjian || [],
        });
      }
    }

    const { data: percobaan, error, count } = await query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 4. Hitung statistik keseluruhan berdasarkan filter ujian/tanggal yang aktif
    let statQuery = adminDb
      .from("percobaan_ujian")
      .select("id, nilai, lulus, status, jumlah_pelanggaran");

    if (ujianId && ujianId !== "semua") {
      statQuery = statQuery.eq("ujian_id", ujianId);
    }
    if (tanggalMulai) {
      statQuery = statQuery.gte("created_at", `${tanggalMulai}T00:00:00.000Z`);
    }
    if (tanggalSelesai) {
      statQuery = statQuery.lte("created_at", `${tanggalSelesai}T23:59:59.999Z`);
    }

    const { data: allStatsData } = await statQuery;

    const totalPercobaan = allStatsData?.length || 0;
    let totalLulus = 0;
    let totalNilai = 0;
    let totalPelanggaran = 0;
    let totalDianulir = 0;

    if (allStatsData && allStatsData.length > 0) {
      for (const item of allStatsData) {
        if (item.lulus && item.status !== "dianulir") totalLulus++;
        if (item.status === "dianulir") totalDianulir++;
        totalNilai += Number(item.nilai || 0);
        totalPelanggaran += Number(item.jumlah_pelanggaran || 0);
      }
    }

    const rataRataNilai =
      totalPercobaan > 0 ? Math.round((totalNilai / totalPercobaan) * 10) / 10 : 0;

    const totalRecords = count || 0;
    const totalHalaman = Math.ceil(totalRecords / limit);

    return NextResponse.json({
      percobaan: percobaan || [],
      pagination: {
        total: totalRecords,
        halaman,
        total_halaman: totalHalaman,
        limit,
      },
      statistik: {
        total_percobaan: totalPercobaan,
        total_lulus: totalLulus,
        rata_rata_nilai: rataRataNilai,
        total_pelanggaran: totalPelanggaran,
        total_dianulir: totalDianulir,
      },
      daftar_ujian: daftarUjian || [],
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat hasil ujian.",
      },
      { status: 500 }
    );
  }
}
