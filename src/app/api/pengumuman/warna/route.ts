import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";

/**
 * GET /api/pengumuman/warna?url=<supabase-public-image-url>
 * Mengekstrak warna tepi kiri & kanan poster pengumuman di sisi server (bebas CORS browser)
 * untuk latar gradien harmonis pada PopupPengumumanCarousel.
 */
export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url")?.trim() || "";
  if (!rawUrl) {
    return NextResponse.json({ error: "Parameter url wajib diisi." }, { status: 400 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "URL tidak valid." }, { status: 400 });
  }

  // Batasi hanya ke host Supabase aplikasi ini agar aman dari SSRF
  const supabaseEnv = process.env.NEXT_PUBLIC_SUPABASE_URL;
  let hostDiizinkan = false;
  if (supabaseEnv) {
    try {
      const hostSupabase = new URL(supabaseEnv).hostname;
      if (parsedUrl.protocol === "https:" && parsedUrl.hostname === hostSupabase) {
        hostDiizinkan = true;
      }
    } catch {
      hostDiizinkan = false;
    }
  }

  if (!hostDiizinkan) {
    return NextResponse.json({ error: "Host gambar tidak diizinkan." }, { status: 403 });
  }

  try {
    const res = await fetch(parsedUrl.toString(), {
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      return NextResponse.json({ kiri: null, kanan: null }, { status: 200 });
    }

    const arrayBuf = await res.arrayBuffer();
    const { default: sharp } = await import("sharp");
    const raw = await sharp(Buffer.from(arrayBuf))
      .resize(8, 8, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer();

    const rataKolom = (x: number) => {
      let r = 0;
      let g = 0;
      let b = 0;
      let hitung = 0;
      for (let y = 1; y <= 6; y++) {
        const idx = (y * 8 + x) * 3;
        r += raw[idx];
        g += raw[idx + 1];
        b += raw[idx + 2];
        hitung++;
      }
      return `rgb(${Math.round(r / hitung)}, ${Math.round(g / hitung)}, ${Math.round(b / hitung)})`;
    };

    return NextResponse.json(
      {
        kiri: rataKolom(0),
        kanan: rataKolom(7),
      },
      {
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=604800",
        },
      }
    );
  } catch {
    return NextResponse.json({ kiri: null, kanan: null }, { status: 200 });
  }
}
