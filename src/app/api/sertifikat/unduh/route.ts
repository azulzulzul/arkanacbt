import { type NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import QRCode from "qrcode";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { dapatkanPenggunaSaatIni } from "@/lib/auth";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { dapatkanInfoGrade } from "@/lib/grade";
import { ELEMEN_DEFAULT_SERTIFIKAT } from "@/lib/sertifikat";
import type {
  ElemenTemplateSertifikat,
  PercobaanUjian,
  Sertifikat,
  TemplateSertifikat,
  Ujian,
} from "@/types/database";

export const dynamic = "force-dynamic";

function bersihkanTeksWinAnsi(teks: string): string {
  if (!teks) return "";
  // Hapus karakter Arab atau karakter non-WinAnsi agar StandardFonts (Helvetica / Times) tidak crash
  return teks
    .replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, "")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hexToRgb(hex: string) {
  const bersih = hex.replace("#", "");
  const bigint = parseInt(bersih, 16);
  if (Number.isNaN(bigint)) return rgb(0, 0, 0);
  const r = ((bigint >> 16) & 255) / 255;
  const g = ((bigint >> 8) & 255) / 255;
  const b = (bigint & 255) / 255;
  return rgb(r, g, b);
}

function formatTanggalIndo(isoString: string): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function buatKodeSertifikat(): string {
  const acak = Math.random().toString(36).substring(2, 7).toUpperCase();
  const waktu = Date.now().toString(36).slice(-4).toUpperCase();
  return `ARK-${waktu}-${acak}`;
}

export async function GET(request: NextRequest) {
  try {
    const sesi = await dapatkanPenggunaSaatIni();
    if (!sesi) {
      return new Response("Silakan masuk terlebih dahulu.", { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const percobaanId = searchParams.get("percobaan_id")?.trim();
    const format = (searchParams.get("format") || "pdf").toLowerCase();

    if (!percobaanId) {
      return new Response("Parameter percobaan_id wajib disertakan.", {
        status: 400,
      });
    }

    const adminDb = buatKlienSupabaseAdmin();

    // 1. Ambil percobaan dan ujian
    const { data: percobaanData, error: errPercobaan } = await adminDb
      .from("percobaan_ujian")
      .select("*, ujian:ujian_id(*), profil:peserta_id(*)")
      .eq("id", percobaanId)
      .maybeSingle();

    if (errPercobaan || !percobaanData) {
      return new Response("Data percobaan ujian tidak ditemukan.", {
        status: 404,
      });
    }

    const percobaan = percobaanData as PercobaanUjian & {
      ujian: Ujian;
      profil: { id: string; nama_lengkap: string; email: string };
    };

    // Validasi izin akses (hanya pemilik atau staf)
    const adalahStaf =
      sesi.profil.peran === "admin" || sesi.profil.peran === "editor_soal";
    const adalahPemilik = percobaan.peserta_id === sesi.user.id;

    if (!adalahStaf && !adalahPemilik) {
      return new Response("Akses ditolak.", { status: 403 });
    }

    // Validasi status kelulusan
    if (percobaan.status !== "selesai" || !percobaan.lulus) {
      return new Response(
        "Sertifikat hanya dapat diunduh untuk percobaan ujian yang berstatus selesai dan lulus.",
        { status: 403 }
      );
    }

    // 2. Ambil atau buat baris sertifikat di public.sertifikat
    let { data: sertifikatAda } = await adminDb
      .from("sertifikat")
      .select("*")
      .eq("percobaan_id", percobaanId)
      .maybeSingle();

    let sertifikat = sertifikatAda as Sertifikat | null;

    if (!sertifikat) {
      // Ambil template aktif
      let { data: templateAktif } = await adminDb
        .from("template_sertifikat")
        .select("*")
        .eq("aktif", true)
        .maybeSingle();

      if (!templateAktif) {
        const { data: firstTemplate } = await adminDb
          .from("template_sertifikat")
          .select("*")
          .limit(1)
          .maybeSingle();
        templateAktif = firstTemplate;
      }

      const kodeVerifikasi = buatKodeSertifikat();
      const infoGrade = dapatkanInfoGrade(percobaan.grade);
      const gradeLabelLatin = infoGrade.grade
        ? `${infoGrade.label} (${infoGrade.arti})`
        : "";
      const snapshotData = {
        nama_peserta: percobaan.profil.nama_lengkap || "Peserta Ujian",
        judul_ujian: percobaan.ujian.judul || "Ujian Pembelajaran",
        nilai: Number(percobaan.nilai) || 0,
        grade: infoGrade.grade,
        grade_label: gradeLabelLatin,
        tanggal_lulus: percobaan.waktu_selesai || new Date().toISOString(),
        kode_verifikasi: kodeVerifikasi,
        penyelenggara: "Arkana-LMS",
      };

      const { data: sertifikatBaru, error: errSertifikatBaru } = await adminDb
        .from("sertifikat")
        .insert({
          kode_verifikasi: kodeVerifikasi,
          percobaan_id: percobaan.id,
          peserta_id: percobaan.peserta_id,
          ujian_id: percobaan.ujian_id,
          template_id: templateAktif?.id || null,
          snapshot_data_json: snapshotData,
          snapshot_template_json: templateAktif || {},
          status: "valid",
        })
        .select("*")
        .single();

      if (errSertifikatBaru || !sertifikatBaru) {
        return new Response("Gagal membuat sertifikat kelulusan.", {
          status: 500,
        });
      }
      sertifikat = sertifikatBaru as Sertifikat;
    }

    const dataSertifikat = sertifikat.snapshot_data_json;
    const rawElemen =
      sertifikat.snapshot_template_json &&
      Array.isArray(sertifikat.snapshot_template_json.elemen_json) &&
      sertifikat.snapshot_template_json.elemen_json.length > 0
        ? sertifikat.snapshot_template_json.elemen_json
        : ELEMEN_DEFAULT_SERTIFIKAT;

    const template: TemplateSertifikat = {
      id: sertifikat.snapshot_template_json?.id || "default",
      nama: sertifikat.snapshot_template_json?.nama || "Template Sertifikat Standar",
      adalah_bawaan: true,
      aktif: true,
      latar_path: sertifikat.snapshot_template_json?.latar_path || "/sertifikat-dummy.png",
      lebar_asli: sertifikat.snapshot_template_json?.lebar_asli || 1754,
      tinggi_asli: sertifikat.snapshot_template_json?.tinggi_asli || 1240,
      elemen_json: rawElemen,
      created_at: "",
      updated_at: "",
    };

    // 3. Buat QR Code Verifikasi
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || "https://arkana-lms.vercel.app";
    const urlVerifikasi = `${baseUrl}/verify/${sertifikat.kode_verifikasi}`;
    const qrBuffer = await QRCode.toBuffer(urlVerifikasi, {
      margin: 1,
      width: 256,
      color: { dark: "#000000", light: "#ffffff" },
    });

    // 4. Generator PDF (A4 Landscape: 842 x 595 point)
    const pdfDoc = await PDFDocument.create();
    const PAGE_WIDTH = 842;
    const PAGE_HEIGHT = 595;
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

    // Latar Belakang Dasar (Ivory / Elegant Certificate Base)
    page.drawRectangle({
      x: 0,
      y: 0,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
      color: rgb(0.99, 0.99, 0.995),
    });

    // Bingkai Luar Sertifikat (Double Frame Formal Biru Arkana)
    page.drawRectangle({
      x: 20,
      y: 20,
      width: PAGE_WIDTH - 40,
      height: PAGE_HEIGHT - 40,
      borderColor: rgb(0.12, 0.23, 0.54), // Deep Navy
      borderWidth: 2.5,
      color: rgb(1, 1, 1),
    });

    // Bingkai Dalam Tipis
    page.drawRectangle({
      x: 26,
      y: 26,
      width: PAGE_WIDTH - 52,
      height: PAGE_HEIGHT - 52,
      borderColor: rgb(0.2, 0.45, 0.85), // Biru Aksen
      borderWidth: 0.8,
    });

    // Ornamen 4 Sudut (Corner Accents)
    const sudutUkuran = 14;
    const offsetLuar = 23;
    // Kiri Bawah
    page.drawRectangle({ x: offsetLuar, y: offsetLuar, width: sudutUkuran, height: sudutUkuran, color: rgb(0.12, 0.23, 0.54) });
    // Kanan Bawah
    page.drawRectangle({ x: PAGE_WIDTH - offsetLuar - sudutUkuran, y: offsetLuar, width: sudutUkuran, height: sudutUkuran, color: rgb(0.12, 0.23, 0.54) });
    // Kiri Atas
    page.drawRectangle({ x: offsetLuar, y: PAGE_HEIGHT - offsetLuar - sudutUkuran, width: sudutUkuran, height: sudutUkuran, color: rgb(0.12, 0.23, 0.54) });
    // Kanan Atas
    page.drawRectangle({ x: PAGE_WIDTH - offsetLuar - sudutUkuran, y: PAGE_HEIGHT - offsetLuar - sudutUkuran, width: sudutUkuran, height: sudutUkuran, color: rgb(0.12, 0.23, 0.54) });

    // Latar Gambar Kustom (jika tersedia dan bukan file kosong)
    try {
      const latarRelatif = template.latar_path || "/sertifikat-dummy.png";
      const latarFile = path.join(
        process.cwd(),
        "public",
        latarRelatif.startsWith("/") ? latarRelatif.slice(1) : latarRelatif
      );

      if (fs.existsSync(latarFile) && !latarRelatif.includes("dummy")) {
        const bytesLatar = fs.readFileSync(latarFile);
        let imgLatar;
        if (latarFile.toLowerCase().endsWith(".png")) {
          imgLatar = await pdfDoc.embedPng(bytesLatar);
        } else {
          imgLatar = await pdfDoc.embedJpg(bytesLatar);
        }
        page.drawImage(imgLatar, {
          x: 0,
          y: 0,
          width: PAGE_WIDTH,
          height: PAGE_HEIGHT,
        });
      }
    } catch {
      // Abaikan error render gambar kustom
    }

    // Embed Standard Fonts untuk PDF
    const fontHelvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontHelveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontTimes = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const fontTimesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    // Embed QR Code
    const imgQr = await pdfDoc.embedPng(qrBuffer);

    // Render Elemen-elemen template
    for (const el of template.elemen_json || []) {
      if (el.jenis === "qr_code") {
        const qrSize = Math.max(36, ((el.lebar_persen || 12) / 100) * PAGE_WIDTH);
        const qrX = (el.x_persen / 100) * PAGE_WIDTH - qrSize / 2;
        const qrY = ((100 - el.y_persen) / 100) * PAGE_HEIGHT - qrSize / 2;

        page.drawImage(imgQr, {
          x: Math.max(0, qrX),
          y: Math.max(0, qrY),
          width: qrSize,
          height: qrSize,
        });
      } else {
        // Teks Elemen
        let teks = el.teks_kustom || el.placeholder || "";
        teks = teks
          .replace(/\{\{nama\}\}/gi, dataSertifikat.nama_peserta)
          .replace(/\{\{judul_ujian\}\}/gi, dataSertifikat.judul_ujian)
          .replace(/\{\{nilai\}\}/gi, String(dataSertifikat.nilai))
          .replace(
            /\{\{grade\}\}/gi,
            (dataSertifikat as any).grade_label || ""
          )
          .replace(
            /\{\{tanggal\}\}/gi,
            formatTanggalIndo(dataSertifikat.tanggal_lulus)
          )
          .replace(/\{\{kode\}\}/gi, dataSertifikat.kode_verifikasi)
          .replace(/\{\{penyelenggara\}\}/gi, dataSertifikat.penyelenggara);

        teks = bersihkanTeksWinAnsi(teks);
        if (!teks) continue;

        // Pilih font
        const adalahBold =
          el.font_weight === "bold" ||
          el.font_weight === "700" ||
          el.font_weight === "800";

        const fontPakai =
          el.font_family.toLowerCase().includes("playfair") ||
          el.font_family.toLowerCase().includes("cinzel") ||
          el.font_family.toLowerCase().includes("garamond") ||
          el.font_family.toLowerCase().includes("merriweather")
            ? adalahBold
              ? fontTimesBold
              : fontTimes
            : adalahBold
            ? fontHelveticaBold
            : fontHelvetica;

        // Skala font size dari pt di canvas (tinggi 1240) ke PDF (tinggi 595)
        const skalaUkuran = PAGE_HEIGHT / (template.tinggi_asli || 1240);
        const ukuranFont = Math.max(8, Math.round(el.font_size_pt * skalaUkuran * 1.3));

        const lebarTeks = fontPakai.widthOfTextAtSize(teks, ukuranFont);

        // Hitung koordinat X berdasarkan text-align
        const titikTengahX = (el.x_persen / 100) * PAGE_WIDTH;
        let drawX = titikTengahX;
        if (el.text_align === "center") {
          drawX = titikTengahX - lebarTeks / 2;
        } else if (el.text_align === "right") {
          drawX = titikTengahX - lebarTeks;
        }

        // Koordinat Y (PDF 0 di bawah)
        const drawY = ((100 - el.y_persen) / 100) * PAGE_HEIGHT - ukuranFont / 3;

        page.drawText(teks, {
          x: Math.max(10, drawX),
          y: Math.max(10, drawY),
          size: ukuranFont,
          font: fontPakai,
          color: hexToRgb(el.warna || "#0f172a"),
        });
      }
    }

    const pdfBytes = await pdfDoc.save();

    if (format === "png") {
      // Mengembalikan response PNG menggunakan preview SVG canvas
      const svgWidth = template.lebar_asli || 1754;
      const svgHeight = template.tinggi_asli || 1240;
      const qrDataUrl = `data:image/png;base64,${qrBuffer.toString("base64")}`;

      const elemenSvg = (template.elemen_json || [])
        .map((el) => {
          if (el.jenis === "qr_code") {
            const qrSize = ((el.lebar_persen || 12) / 100) * svgWidth;
            const x = (el.x_persen / 100) * svgWidth - qrSize / 2;
            const y = (el.y_persen / 100) * svgHeight - qrSize / 2;
            return `<image href="${qrDataUrl}" x="${x}" y="${y}" width="${qrSize}" height="${qrSize}" />`;
          }

          let teks = el.teks_kustom || el.placeholder || "";
          teks = teks
            .replace(/\{\{nama\}\}/gi, dataSertifikat.nama_peserta)
            .replace(/\{\{judul_ujian\}\}/gi, dataSertifikat.judul_ujian)
            .replace(/\{\{nilai\}\}/gi, String(dataSertifikat.nilai))
            .replace(
              /\{\{grade\}\}/gi,
              (dataSertifikat as any).grade_label || ""
            )
            .replace(
              /\{\{tanggal\}\}/gi,
              formatTanggalIndo(dataSertifikat.tanggal_lulus)
            )
            .replace(/\{\{kode\}\}/gi, dataSertifikat.kode_verifikasi)
            .replace(/\{\{penyelenggara\}\}/gi, dataSertifikat.penyelenggara);

          const x = (el.x_persen / 100) * svgWidth;
          const y = (el.y_persen / 100) * svgHeight;
          const anchor =
            el.text_align === "center"
              ? "middle"
              : el.text_align === "right"
              ? "end"
              : "start";

          return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${el.font_family}, sans-serif" font-size="${el.font_size_pt * 1.8}px" font-weight="${el.font_weight}" fill="${el.warna || "#0f172a"}">${teks}</text>`;
        })
        .join("\n");

      const svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
          <rect width="${svgWidth}" height="${svgHeight}" fill="#ffffff" />
          ${elemenSvg}
        </svg>
      `;

      return new Response(svgContent, {
        headers: {
          "Content-Type": "image/svg+xml",
          "Content-Disposition": `inline; filename="sertifikat-${sertifikat.kode_verifikasi}.svg"`,
        },
      });
    }

    return new Response(pdfBytes as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="sertifikat-${sertifikat.kode_verifikasi}.pdf"`,
      },
    });
  } catch (err: unknown) {
    const pesan =
      err instanceof Error ? err.message : "Terjadi kesalahan internal.";
    return new Response(pesan, { status: 500 });
  }
}
