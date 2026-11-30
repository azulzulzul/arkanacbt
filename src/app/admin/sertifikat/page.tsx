import Link from "next/link";
import { ArrowLeft, Award } from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import DesainerSertifikat from "@/components/DesainerSertifikat";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { ELEMEN_DEFAULT_SERTIFIKAT } from "@/lib/sertifikat";
import type { TemplateSertifikat } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSertifikatPage() {
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin", "editor_soal"],
    wajibProfilLengkap: true,
  });

  const pengaturan = await ambilPengaturanSitus();
  const adminDb = buatKlienSupabaseAdmin();

  // 1. Ambil template sertifikat aktif
  let { data: templateData } = await adminDb
    .from("template_sertifikat")
    .select("*")
    .eq("aktif", true)
    .maybeSingle();

  if (!templateData) {
    const { data: firstTemplate } = await adminDb
      .from("template_sertifikat")
      .select("*")
      .limit(1)
      .maybeSingle();
    templateData = firstTemplate;
  }

  const template: TemplateSertifikat = (templateData as TemplateSertifikat) || {
    id: "default-template",
    nama: "Template Sertifikat Standar",
    adalah_bawaan: true,
    aktif: true,
    latar_path: "/sertifikat-dummy.png",
    lebar_asli: 1754,
    tinggi_asli: 1240,
    elemen_json: ELEMEN_DEFAULT_SERTIFIKAT,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // 2. Ambil contoh peserta lulus untuk pratinjau
  const { data: pesertaLulusRaw } = await adminDb
    .from("percobaan_ujian")
    .select(
      "id, nilai, waktu_selesai, profil:peserta_id(nama_lengkap, email), ujian:ujian_id(judul)"
    )
    .eq("status", "selesai")
    .eq("lulus", true)
    .order("waktu_selesai", { ascending: false })
    .limit(15);

  const daftarContohLulus = (pesertaLulusRaw || []).map((p: any) => ({
    id: p.id,
    nama_peserta: p.profil?.nama_lengkap || "Peserta Contoh",
    email_peserta: p.profil?.email || "peserta@arkana.id",
    judul_ujian: p.ujian?.judul || "Ujian Pembelajaran",
    nilai: Number(p.nilai) || 100,
    tanggal_lulus: p.waktu_selesai || new Date().toISOString(),
  }));

  return (
    <div className="min-h-dvh bg-[#f4f7fb]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Dasbor Admin</span>
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
            Desainer Template Sertifikat Canvas
          </h1>
          <p className="mt-1 text-base text-[#475569]">
            Atur tata letak elemen sertifikat, seret langsung koordinat X/Y di canvas, sesuaikan tipografi 15 Google Fonts, dan uji pratinjau cetak PDF secara real-time.
          </p>
        </div>

        <DesainerSertifikat
          templateAwal={template}
          daftarContohLulus={daftarContohLulus}
        />
      </main>
    </div>
  );
}
