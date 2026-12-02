import { ImageResponse } from "next/og";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { ambilPengaturanSitus } from "@/lib/pengaturan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Pratinjau Soal Ujian";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

let cacheFontLatin: ArrayBuffer | null = null;
let cacheFontArab: ArrayBuffer | null = null;

async function muatFont(url: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

async function dapatkanDaftarFont(adaArab: boolean) {
  const daftar: Array<{
    name: string;
    data: ArrayBuffer;
    style: "normal";
    weight: 400 | 700;
  }> = [];

  if (!cacheFontLatin) {
    cacheFontLatin = await muatFont(
      "https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-700-normal.woff"
    );
  }
  if (cacheFontLatin) {
    daftar.push({
      name: "Inter",
      data: cacheFontLatin,
      style: "normal",
      weight: 700,
    });
  }

  if (adaArab) {
    if (!cacheFontArab) {
      cacheFontArab = await muatFont(
        "https://cdn.jsdelivr.net/fontsource/fonts/noto-naskh-arabic@latest/arabic-700-normal.woff"
      );
    }
    if (cacheFontArab) {
      daftar.push({
        name: "Noto Naskh Arabic",
        data: cacheFontArab,
        style: "normal",
        weight: 700,
      });
    }
  }

  return daftar;
}

function bersihkanHtml(html: string | null | undefined, maks: number): string {
  if (!html) return "";
  const polos = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
  if (polos.length <= maks) return polos;
  return `${polos.slice(0, maks - 1).trim()}...`;
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const adminDb = buatKlienSupabaseAdmin();

  const [pengaturan, hasilUjian, hasilSoal] = await Promise.all([
    ambilPengaturanSitus(),
    adminDb
      .from("ujian")
      .select("id, judul, deskripsi, durasi_menit, timer_aktif, jumlah_soal_tampil")
      .eq("id", id)
      .maybeSingle(),
    adminDb
      .from("soal")
      .select(
        "pertanyaan_html, pilihan_a_html, pilihan_b_html, pilihan_c_html, pilihan_d_html"
      )
      .eq("ujian_id", id)
      .eq("dihapus", false)
      .eq("status", "aktif")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const ujian = hasilUjian.data;
  const soalPertama = hasilSoal.data;

  const judulUjian = ujian?.judul || "Ujian Online";
  const teksPertanyaan = soalPertama
    ? bersihkanHtml(soalPertama.pertanyaan_html, 170)
    : bersihkanHtml(
        ujian?.deskripsi || "Ikuti latihan & ujian online secara interaktif.",
        170
      );

  const daftarPilihan = soalPertama
    ? [
        { label: "A", teks: bersihkanHtml(soalPertama.pilihan_a_html, 58) },
        { label: "B", teks: bersihkanHtml(soalPertama.pilihan_b_html, 58) },
        { label: "C", teks: bersihkanHtml(soalPertama.pilihan_c_html, 58) },
        { label: "D", teks: bersihkanHtml(soalPertama.pilihan_d_html, 58) },
      ].filter((p) => p.teks.length > 0)
    : [];

  const gabunganTeks = [
    judulUjian,
    teksPertanyaan,
    ...daftarPilihan.map((p) => p.teks),
  ].join(" ");
  const mengandungArab = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(
    gabunganTeks
  );

  const fonts = await dapatkanDaftarFont(mengandungArab);
  const fontFamily = mengandungArab
    ? '"Inter", "Noto Naskh Arabic", sans-serif'
    : '"Inter", sans-serif';

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "42px 52px",
          backgroundImage:
            "linear-gradient(135deg, #1e1b4b 0%, #1e3a8a 48%, #0f172a 100%)",
          color: "#ffffff",
          fontFamily,
        }}
      >
        {/* Header: Brand & Judul Ujian */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              maxWidth: "880px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  display: "flex",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(96, 165, 250, 0.22)",
                  border: "1px solid rgba(147, 197, 253, 0.45)",
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#bfdbfe",
                  letterSpacing: "0.06em",
                }}
              >
                {pengaturan.nama_situs.toUpperCase()}
              </div>
              <div
                style={{
                  display: "flex",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(16, 185, 129, 0.22)",
                  border: "1px solid rgba(110, 231, 183, 0.45)",
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#a7f3d0",
                }}
              >
                SOAL #1
              </div>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "38px",
                fontWeight: 700,
                lineHeight: 1.15,
                color: "#ffffff",
              }}
            >
              {judulUjian.length > 52 ? `${judulUjian.slice(0, 51)}...` : judulUjian}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "4px",
              padding: "12px 18px",
              borderRadius: "18px",
              backgroundColor: "rgba(255, 255, 255, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "15px",
                color: "#cbd5e1",
                fontWeight: 700,
              }}
            >
              {ujian?.timer_aktif ? `${ujian.durasi_menit} Menit` : "Bebas Waktu"}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "15px",
                color: "#93c5fd",
                fontWeight: 700,
              }}
            >
              {`${ujian?.jumlah_soal_tampil ?? 10} Soal`}
            </div>
          </div>
        </div>

        {/* Kartu Cuplikan Soal #1 & Pilihan Jawaban */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            marginTop: "24px",
            padding: "28px 34px",
            borderRadius: "28px",
            backgroundColor: "rgba(255, 255, 255, 0.97)",
            color: "#0f172a",
            boxShadow: "0 24px 50px rgba(0, 0, 0, 0.35)",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "26px",
              fontWeight: 700,
              lineHeight: 1.4,
              color: "#0f172a",
            }}
          >
            {teksPertanyaan || "Kerjakan soal ujian ini sekarang."}
          </div>

          {daftarPilihan.length > 0 && (
            <div
              style={{
                position: "relative",
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "18px",
                overflow: "hidden",
              }}
            >
              {daftarPilihan.map((opsi, idx) => (
                <div
                  key={opsi.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    width: "49%",
                    padding: "12px 16px",
                    borderRadius: "16px",
                    backgroundColor: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    opacity: idx >= 2 ? 0.28 : 1,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "34px",
                      height: "34px",
                      borderRadius: "10px",
                      backgroundColor: "#2563eb",
                      color: "#ffffff",
                      fontSize: "18px",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {opsi.label}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      fontSize: "19px",
                      fontWeight: 700,
                      color: "#334155",
                      lineHeight: 1.25,
                    }}
                  >
                    {opsi.teks}
                  </div>
                </div>
              ))}

              {/* Gradual Fade Teaser di Paruh Bawah Opsi */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: "58%",
                  backgroundImage:
                    "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.68) 45%, rgba(255,255,255,0.97) 100%)",
                  display: "flex",
                }}
              />
            </div>
          )}

          {/* Footer Ajakan */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "18px",
              paddingTop: "14px",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 700,
                color: "#475569",
              }}
            >
              Buka tautan untuk menjawab soal ini dan lihat hasil langsung
            </div>
            <div
              style={{
                display: "flex",
                padding: "8px 18px",
                borderRadius: "12px",
                backgroundImage: "linear-gradient(90deg, #2563eb, #4f46e5)",
                color: "#ffffff",
                fontSize: "17px",
                fontWeight: 700,
              }}
            >
              Kerjakan Sekarang
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
