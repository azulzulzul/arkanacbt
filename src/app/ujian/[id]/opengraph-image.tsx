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

async function muatGoogleFontTtf(family: string): Promise<ArrayBuffer | null> {
  try {
    const cssRes = await fetch(
      `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@700&display=swap`,
      {
        headers: { "User-Agent": "Mozilla/4.0" },
        cache: "force-cache",
      }
    );
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/url\((https:\/\/[^)]+\.ttf)\)/i);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1], { cache: "force-cache" });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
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
    cacheFontLatin = await muatGoogleFontTtf("Inter");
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
      cacheFontArab = await muatGoogleFontTtf("Cairo");
    }
    if (cacheFontArab) {
      daftar.push({
        name: "Cairo",
        data: cacheFontArab,
        style: "normal",
        weight: 700,
      });
    }
  }

  return daftar;
}

function formatTeksArabSatori(teks: string): string {
  if (!teks) return "";
  // Satori merender urutan kata per segmen dari kiri ke kanan,
  // sehingga run kata Arab perlu dibalik urutannya & harakat dibersihkan agar rapi.
  const tanpaHarakat = teks.replace(/[\u064B-\u065F\u0670]/g, "");
  return tanpaHarakat.replace(
    /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+)*)/g,
    (seg) => seg.split(/\s+/).reverse().join(" ")
  );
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
    .replace(/&#(\d+);/g, (_, dec) => {
      const n = Number(dec);
      return Number.isFinite(n) && n >= 32 && n < 0x10000 ? String.fromCharCode(n) : " ";
    })
    // Hapus zero-width chars & emoji non-BMP yang bisa memicu error Satori
    .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  const terpotong =
    polos.length <= maks ? polos : `${polos.slice(0, maks - 1).trim()}...`;
  return formatTeksArabSatori(terpotong);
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

  const judulUjian = bersihkanHtml(ujian?.judul || "Ujian Online", 80) || "Ujian Online";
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
    ? '"Inter", "Cairo", sans-serif'
    : '"Inter", sans-serif';

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "1200px",
          height: "630px",
          display: "flex",
          backgroundImage:
            "linear-gradient(135deg, #1e1b4b 0%, #1e3a8a 48%, #0f172a 100%)",
          color: "#ffffff",
          fontFamily,
        }}
      >
        {/* Konten Utama dengan Padding */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            padding: "40px 52px",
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
              flex: 1,
              marginTop: "22px",
              padding: "28px 34px",
              borderRadius: "28px",
              backgroundColor: "rgba(255, 255, 255, 0.98)",
              color: "#0f172a",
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
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "20px",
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
                      opacity: idx >= 2 ? 0.28 : 0.96,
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
              </div>
            )}
          </div>
        </div>

        {/* Gradual Blur/Fade Penuh Se-lebar Gambar (1200px) Meluruhkan Tepi Card Putih */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "1200px",
            height: "310px",
            backgroundImage:
              "linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.55) 42%, rgba(15,23,42,0.92) 78%, #0f172a 100%)",
            display: "flex",
          }}
        />

        {/* Teks Ajakan & Tombol Kerjakan Sekarang di Atas Gradual Blur */}
        <div
          style={{
            position: "absolute",
            left: 52,
            bottom: 34,
            width: "1096px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "19px",
              fontWeight: 700,
              color: "#e2e8f0",
            }}
          >
            Buka tautan untuk menjawab soal ini dan lihat hasil langsung
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: "14px",
              backgroundImage: "linear-gradient(90deg, #2563eb, #4f46e5)",
              color: "#ffffff",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            Kerjakan Sekarang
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
