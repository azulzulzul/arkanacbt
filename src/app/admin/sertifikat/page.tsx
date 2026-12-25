import Link from "next/link";
import { Award } from "lucide-react";
import DesainerSertifikat from "@/components/DesainerSertifikat";
import HeaderHalamanAdmin from "@/components/HeaderHalamanAdmin";
import { wajibLogin } from "@/lib/auth";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { ambilPengaturanSitusSegar } from "@/lib/pengaturan";
import {
  ELEMEN_DEFAULT_SERTIFIKAT,
  ELEMEN_DEFAULT_SERTIFIKAT_KELAS,
  LATAR_DEFAULT_SERTIFIKAT,
} from "@/lib/sertifikat";
import { ambilTemplateAktif } from "@/lib/sertifikat-server";
import type { TemplateSertifikat } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSertifikatPage({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string }>;
}) {
  await wajibLogin({
    peranDiizinkan: ["admin", "editor_soal"],
    wajibProfilLengkap: true,
  });

  const jenis = (await searchParams).jenis === "kelas" ? "kelas" : "ujian";
  const adminDb = buatKlienSupabaseAdmin();

  // 1. Ambil template aktif untuk jenis yang dipilih, plus template ujian untuk disalin
  const [templateData, templateUjian] = await Promise.all([
    ambilTemplateAktif(adminDb, jenis),
    ambilTemplateAktif(adminDb, "ujian"),
  ]);
  const elemenBawaan =
    jenis === "kelas" ? ELEMEN_DEFAULT_SERTIFIKAT_KELAS : ELEMEN_DEFAULT_SERTIFIKAT;

  const templateMentah = templateData;
  const latarEfektif =
    !templateMentah?.latar_path ||
    templateMentah.latar_path === "/sertifikat-dummy.png"
      ? LATAR_DEFAULT_SERTIFIKAT
      : templateMentah.latar_path;

  const template: TemplateSertifikat = templateMentah
    ? {
        ...templateMentah,
        latar_path: latarEfektif,
      }
    : {
        id: "default-template",
        nama: jenis === "kelas" ? "Template Sertifikat Kelas" : "Template Sertifikat Standar",
        jenis,
        adalah_bawaan: true,
        aktif: true,
        latar_path: LATAR_DEFAULT_SERTIFIKAT,
        lebar_asli: 1754,
        tinggi_asli: 1240,
        elemen_json: elemenBawaan,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

  // 2. Ambil contoh peserta lulus & logo situs untuk pratinjau
  const [{ data: pesertaLulusRaw }, pengaturanSitus] = await Promise.all([
    adminDb
      .from("percobaan_ujian")
      .select(
        "id, nilai, waktu_selesai, profil:peserta_id(nama_lengkap, email), ujian:ujian_id(judul)"
      )
      .eq("status", "selesai")
      .eq("lulus", true)
      .order("waktu_selesai", { ascending: false })
      .limit(15),
    ambilPengaturanSitusSegar(),
  ]);

  // Peserta lulus ujian tidak relevan untuk pratinjau sertifikat kelas.
  const daftarContohLulus = (jenis === "kelas" ? [] : pesertaLulusRaw || []).map((p: any) => ({
    id: p.id,
    nama_peserta: p.profil?.nama_lengkap || "Peserta Contoh",
    email_peserta: p.profil?.email || "peserta@arkana.id",
    judul_ujian: p.ujian?.judul || "Ujian Pembelajaran",
    nilai: Number(p.nilai) || 100,
    tanggal_lulus: p.waktu_selesai || new Date().toISOString(),
  }));

  return (
    <div className="space-y-6">
      <HeaderHalamanAdmin
        badge="Sertifikat"
        ikon={<Award className="h-3 w-3" />}
        judul="Ubah Tampilan Sertifikat"
        deskripsi="Atur latar, tata letak teks, font, dan QR verifikasi sertifikat."
      />

      <nav aria-label="Jenis sertifikat" className="inline-flex gap-1 rounded-2xl border border-slate-200 dark:border-slate-800 p-1">
        {(["ujian", "kelas"] as const).map((j) => (
          <Link
            key={j}
            href={`/admin/sertifikat?jenis=${j}`}
            aria-current={jenis === j ? "page" : undefined}
            className={`rounded-xl px-5 py-2 text-xs font-bold capitalize ${
              jenis === j
                ? "bg-blue-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {j}
          </Link>
        ))}
      </nav>

      <DesainerSertifikat
        key={jenis}
        jenis={jenis}
        templateUjian={templateUjian}
        templateAwal={template}
        daftarContohLulus={daftarContohLulus}
        logoUrl={pengaturanSitus.logo_url}
        namaSitus={pengaturanSitus.nama_situs}
      />
    </div>
  );
}
