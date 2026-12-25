import { NextResponse, type NextRequest } from "next/server";
import {
  bolehBacaStaf,
  dapatkanPenggunaSaatIni,
} from "@/lib/auth";
import { buatKodeGabungAcak } from "@/lib/akses-kelas";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import type { ModeAksesKelas, ModeAlurKelas, StatusKelas } from "@/types/database";

export const dynamic = "force-dynamic";

const STATUS_VALID: StatusKelas[] = ["draf", "terbit", "arsip"];
const AKSES_VALID: ModeAksesKelas[] = ["publik", "tertutup"];
const ALUR_VALID: ModeAlurKelas[] = ["bebas", "bertingkat"];

function ringkasJudul(daftar: Array<{ judul: string }>): string {
  const nama = daftar.slice(0, 3).map((d) => d.judul).join(", ");
  return daftar.length > 3 ? `${nama}, dan ${daftar.length - 3} lainnya` : nama;
}

function bacaPengaturanSertifikat(body: Record<string, unknown>) {
  const syarat = body.sertifikat_syarat;
  const ujianAkhir = body.sertifikat_ujian_akhir_id;
  return {
    sertifikat_aktif: body.sertifikat_aktif === true,
    sertifikat_syarat:
      syarat === "simak" || syarat === "ujian_akhir" ? syarat : "simak_kuis",
    sertifikat_ujian_akhir_id:
      syarat === "ujian_akhir" && typeof ujianAkhir === "string" && ujianAkhir
        ? ujianAkhir
        : null,
    sertifikat_siap: body.sertifikat_siap === true,
  };
}

export async function GET() {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || !bolehBacaStaf(sesi.profil.peran)) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const adalahAdminPenuh = sesi.profil.peran === "admin";
    const adminDb = buatKlienSupabaseAdmin();

    const [{ data: daftarKelas, error }, { data: materiRows }, { data: anggotaRows }] =
      await Promise.all([
        adminDb
          .from("kelas")
          .select("*")
          .order("urutan", { ascending: true })
          .order("created_at", { ascending: false }),
        adminDb.from("materi").select("id, kelas_id, status"),
        adminDb.from("anggota_kelas").select("kelas_id"),
      ]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const hitungMateri: Record<string, number> = {};
    for (const m of materiRows || []) {
      hitungMateri[m.kelas_id] = (hitungMateri[m.kelas_id] || 0) + 1;
    }

    const hitungAnggota: Record<string, number> = {};
    for (const a of anggotaRows || []) {
      hitungAnggota[a.kelas_id] = (hitungAnggota[a.kelas_id] || 0) + 1;
    }

    const kelasAman = (daftarKelas || []).map((k) => {
      const salinan = {
        ...k,
        jumlah_materi: hitungMateri[k.id] || 0,
        jumlah_anggota: hitungAnggota[k.id] || 0,
      };
      // JANGAN kirim kode_gabung ke demo_admin maupun editor_soal
      if (!adalahAdminPenuh) {
        delete salinan.kode_gabung;
      }
      return salinan;
    });

    return NextResponse.json({ sukses: true, kelas: kelasAman });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json(
        {
          error: "Hanya Admin penuh yang dapat membuat Kelas baru.",
        },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const judul = typeof body.judul === "string" ? body.judul.trim() : "";
    if (!judul || judul.length > 200) {
      return NextResponse.json(
        { error: "Judul kelas wajib diisi (maks 200 karakter)." },
        { status: 400 }
      );
    }

    const deskripsi =
      typeof body.deskripsi === "string" && body.deskripsi.trim()
        ? body.deskripsi.trim()
        : null;
    const modeAkses = (body.mode_akses as ModeAksesKelas) || "publik";
    const modeAlur = (body.mode_alur as ModeAlurKelas) || "bebas";
    const status = (body.status as StatusKelas) || "draf";
    const urutan = Math.max(0, Math.floor(Number(body.urutan) || 0));

    let cekHadirMenit: number | null = null;
    if (body.cek_hadir_menit !== null && body.cek_hadir_menit !== undefined && body.cek_hadir_menit !== "") {
      const m = Math.floor(Number(body.cek_hadir_menit));
      if (!Number.isFinite(m) || m < 3 || m > 60) {
        return NextResponse.json(
          { error: "Interval cek kehadiran harus antara 3 hingga 60 menit." },
          { status: 400 }
        );
      }
      cekHadirMenit = m;
    }

    if (
      !AKSES_VALID.includes(modeAkses) ||
      !ALUR_VALID.includes(modeAlur) ||
      !STATUS_VALID.includes(status)
    ) {
      return NextResponse.json({ error: "Parameter kelas tidak valid." }, { status: 400 });
    }

    const kodeGabung = modeAkses === "tertutup" ? buatKodeGabungAcak() : null;
    const adminDb = buatKlienSupabaseAdmin();

    const { data, error } = await adminDb
      .from("kelas")
      .insert({
        // Hanya dikirim bila dinyalakan, agar membuat kelas tetap jalan sebelum migrasi 0017.
        ...(body.sertifikat_aktif === true ? bacaPengaturanSertifikat(body) : {}),
        judul,
        deskripsi,
        urutan,
        mode_akses: modeAkses,
        kode_gabung: kodeGabung,
        mode_alur: modeAlur,
        cek_hadir_menit: cekHadirMenit,
        status,
        dibuat_oleh: sesi.user.id,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { sukses: true, pesan: "Kelas berhasil dibuat.", kelas: data },
      { status: 201 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json(
        {
          error: "Hanya Admin penuh yang dapat mengubah pengaturan Kelas.",
        },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json({ error: "ID kelas wajib diisi." }, { status: 400 });
    }

    const adminDb = buatKlienSupabaseAdmin();
    const { data: lama } = await adminDb
      .from("kelas")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!lama) {
      return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
    }

    // Jika hanya minta putar kode gabung baru
    if (body.putar_kode === true) {
      if (lama.mode_akses !== "tertutup") {
        return NextResponse.json(
          { error: "Kode gabung hanya berlaku untuk Kelas Privat." },
          { status: 400 }
        );
      }
      const kodeBaru = buatKodeGabungAcak();
      const { data, error } = await adminDb
        .from("kelas")
        .update({ kode_gabung: kodeBaru, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select("*")
        .single();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({
        sukses: true,
        pesan: "Kode gabung kelas berhasil diperbarui.",
        kelas: data,
      });
    }

    const judul = typeof body.judul === "string" ? body.judul.trim() : lama.judul;
    if (!judul || judul.length > 200) {
      return NextResponse.json(
        { error: "Judul kelas wajib diisi (maks 200 karakter)." },
        { status: 400 }
      );
    }

    const deskripsi =
      body.deskripsi !== undefined
        ? typeof body.deskripsi === "string" && body.deskripsi.trim()
          ? body.deskripsi.trim()
          : null
        : lama.deskripsi;
    const modeAkses = (body.mode_akses as ModeAksesKelas) || lama.mode_akses;
    const modeAlur = (body.mode_alur as ModeAlurKelas) || lama.mode_alur;
    const status = (body.status as StatusKelas) || lama.status;
    const urutan =
      body.urutan !== undefined
        ? Math.max(0, Math.floor(Number(body.urutan) || 0))
        : lama.urutan;

    let cekHadirMenit: number | null = lama.cek_hadir_menit;
    if (body.cek_hadir_menit !== undefined) {
      if (body.cek_hadir_menit === null || body.cek_hadir_menit === "") {
        cekHadirMenit = null;
      } else {
        const m = Math.floor(Number(body.cek_hadir_menit));
        if (!Number.isFinite(m) || m < 3 || m > 60) {
          return NextResponse.json(
            { error: "Interval cek kehadiran harus antara 3 hingga 60 menit." },
            { status: 400 }
          );
        }
        cekHadirMenit = m;
      }
    }

    const kodeGabung =
      modeAkses === "tertutup"
        ? lama.kode_gabung || buatKodeGabungAcak()
        : null;

    const sudahMigrasi = "sertifikat_aktif" in lama;
    if (!sudahMigrasi && body.sertifikat_aktif === true) {
      return NextResponse.json(
        { error: "Jalankan migrasi database 0017 dulu untuk memakai Sertifikat Kelas." },
        { status: 400 }
      );
    }
    const sertifikat =
      sudahMigrasi && typeof body.sertifikat_aktif === "boolean"
        ? bacaPengaturanSertifikat(body)
        : {};
    if (
      "sertifikat_ujian_akhir_id" in sertifikat &&
      sertifikat.sertifikat_ujian_akhir_id
    ) {
      const idUjian = sertifikat.sertifikat_ujian_akhir_id;
      const [{ data: ujian }, { count }] = await Promise.all([
        adminDb.from("ujian").select("kelas_id").eq("id", idUjian).maybeSingle(),
        adminDb
          .from("ujian_materi")
          .select("ujian_id", { count: "exact", head: true })
          .eq("ujian_id", idUjian)
          .eq("gerbang", true),
      ]);
      if (ujian?.kelas_id !== id || count) {
        return NextResponse.json(
          { error: "Ujian akhir harus ujian di kelas ini yang bukan kuis materi." },
          { status: 400 }
        );
      }
    }

    const { data, error } = await adminDb
      .from("kelas")
      .update({
        ...sertifikat,
        judul,
        deskripsi,
        urutan,
        mode_akses: modeAkses,
        kode_gabung: kodeGabung,
        mode_alur: modeAlur,
        cek_hadir_menit: cekHadirMenit,
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      sukses: true,
      pesan: "Pengaturan kelas berhasil diperbarui.",
      kelas: data,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi || sesi.profil.peran !== "admin") {
      return NextResponse.json(
        {
          error: "Hanya Admin penuh yang dapat menghapus Kelas.",
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "ID kelas wajib diisi." }, { status: 400 });
    }

    const adminDb = buatKlienSupabaseAdmin();
    const body = (await request.json().catch(() => ({}))) as {
      hapus_isi?: boolean;
      konfirmasi?: string;
    };

    const [resKelas, resMateri, resUjian] = await Promise.all([
      adminDb.from("kelas").select("id, judul").eq("id", id).maybeSingle(),
      adminDb
        .from("materi")
        .select("id, judul, lampiran_pdf_path, audio_path")
        .eq("kelas_id", id),
      adminDb.from("ujian").select("id, judul").eq("kelas_id", id),
    ]);
    const errBaca = resKelas.error || resMateri.error || resUjian.error;
    if (errBaca) {
      return NextResponse.json({ error: errBaca.message }, { status: 500 });
    }
    if (!resKelas.data) {
      return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
    }
    const materi = resMateri.data || [];
    const ujian = resUjian.data || [];

    if (materi.length > 0 || ujian.length > 0) {
      if (body.hapus_isi !== true) {
        const sisa = [
          materi.length > 0 && `${materi.length} materi (${ringkasJudul(materi)})`,
          ujian.length > 0 && `${ujian.length} ujian (${ringkasJudul(ujian)})`,
        ].filter(Boolean);
        return NextResponse.json(
          {
            error: `Kelas belum bisa dihapus. Masih ada ${sisa.join(
              " dan "
            )}. Hapus satu per satu, atau centang pilihan hapus beserta isinya.`,
          },
          { status: 400 }
        );
      }
      if ((body.konfirmasi || "").trim() !== resKelas.data.judul.trim()) {
        return NextResponse.json(
          { error: "Nama kelas untuk konfirmasi tidak cocok." },
          { status: 400 }
        );
      }

      // Ujian lebih dulu: tautan ujian_materi menahan penghapusan materi.
      // Bila terhenti di tengah, permintaan yang sama aman diulang.
      const { error: errUjian } = await adminDb
        .from("ujian")
        .delete()
        .eq("kelas_id", id);
      if (errUjian) {
        return NextResponse.json({ error: errUjian.message }, { status: 500 });
      }
      const { error: errMateri } = await adminDb
        .from("materi")
        .delete()
        .eq("kelas_id", id);
      if (errMateri) {
        return NextResponse.json({ error: errMateri.message }, { status: 500 });
      }
      const berkas = materi
        .flatMap((m) => [m.lampiran_pdf_path, m.audio_path])
        .filter((x): x is string => Boolean(x));
      if (berkas.length > 0) {
        await adminDb.storage.from("materi-aset").remove(berkas).catch(() => {});
      }
    }

    const { error } = await adminDb.from("kelas").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      sukses: true,
      pesan:
        materi.length > 0 || ujian.length > 0
          ? `Kelas dihapus beserta ${materi.length} materi dan ${ujian.length} ujian.`
          : "Kelas berhasil dihapus.",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}
