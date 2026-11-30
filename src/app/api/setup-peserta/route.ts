import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Rute setup peserta coba SEKALI PAKAI.
 *
 * Tujuan: membuat akun Supabase Auth peserta uji coba (coba@arkana.test)
 * yang TIDAK BISA dibuat lewat formulir pendaftaran — Supabase signUp
 * menolak alamat email domain .test ("Email address is invalid").
 * Jalur Admin API tidak menolak domain itu, jadi akun dibuat lewat sini.
 *
 * Cara pakai: POST JSON { email, password, token } ke /api/setup-peserta.
 * - email HARUS "coba@arkana.test", selain itu ditolak.
 * - token HARUS cocok dengan hash SHA-256 di bawah (token aslinya TIDAK
 *   disimpan di repo ini).
 * - Kata sandi TIDAK pernah ditulis di repo/kode ini — dikirim lewat body
 *   request saja, lalu dipakai sekali untuk membuat akun.
 * - Profil peserta langsung ditulis lengkap (nama "Coba", WA
 *   6281234567890, peran peserta) supaya tidak ada langkah lengkapi profil.
 *
 * PENTING: HAPUS berkas ini (dan deploy ulang) segera setelah akun coba
 * berhasil dibuat dan login pertama berhasil. Jangan biarkan rute ini
 * hidup di production. Ini akun uji coba saja — hapus akunnya bila sudah
 * tidak dipakai.
 */
const TOKEN_HASH =
  "68fb836821595a6a7464ac76f820fa16e68fa3817dff90a0f28e81a2c16958c3";

const EMAIL_DIIZINKAN = "coba@arkana.test";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      token?: string;
    };

    const token = (body.token ?? "").trim();
    if (
      !token ||
      createHash("sha256").update(token).digest("hex") !== TOKEN_HASH
    ) {
      return NextResponse.json(
        { error: "Token setup tidak valid." },
        { status: 401 }
      );
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    if (email !== EMAIL_DIIZINKAN || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak valid untuk setup ini." },
        { status: 400 }
      );
    }

    const adminDb = buatKlienSupabaseAdmin();

    async function pastikanProfilPeserta(userId: string) {
      const { error } = await adminDb.from("profil").upsert(
        {
          id: userId,
          email,
          nama_lengkap: "Coba",
          nomor_whatsapp: "6281234567890",
          peran: "peserta",
          profil_lengkap: true,
        },
        { onConflict: "id" }
      );
      if (error) {
        throw new Error(`Gagal menulis profil peserta: ${error.message}`);
      }
    }

    // Buat akun Auth (email langsung terkonfirmasi, tanpa email verifikasi).
    const { data: dibuat, error: errBuat } =
      await adminDb.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: "Coba" },
      });

    if (!errBuat && dibuat?.user) {
      await pastikanProfilPeserta(dibuat.user.id);
      return NextResponse.json({
        ok: true,
        message: "Akun peserta coba berhasil dibuat. Silakan login.",
        email,
      });
    }

    // Jika akun sudah ada, perbarui kata sandinya dan pastikan profilnya.
    const pesan = (errBuat?.message ?? "").toLowerCase();
    if (
      pesan.includes("already registered") ||
      pesan.includes("already exists") ||
      pesan.includes("user already")
    ) {
      const { data: daftar } = await adminDb.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      const target = daftar?.users?.find(
        (u) => (u.email ?? "").toLowerCase() === email
      );
      if (!target) {
        return NextResponse.json(
          { error: "Akun sudah terdaftar tetapi tidak ditemukan." },
          { status: 409 }
        );
      }
      const { error: errUbah } = await adminDb.auth.admin.updateUserById(
        target.id,
        { password, email_confirm: true }
      );
      if (errUbah) {
        return NextResponse.json(
          { error: `Gagal memperbarui kata sandi: ${errUbah.message}` },
          { status: 500 }
        );
      }
      await pastikanProfilPeserta(target.id);
      return NextResponse.json({
        ok: true,
        message: "Akun peserta coba sudah ada; kata sandinya diperbarui.",
        email,
      });
    }

    return NextResponse.json(
      {
        error: `Gagal membuat akun peserta: ${errBuat?.message ?? "tidak diketahui"}`,
      },
      { status: 500 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: `Gagal memproses setup peserta: ${
          err instanceof Error ? err.message : "tidak diketahui"
        }`,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Rute ini hanya menerima POST dan hanya untuk setup sekali pakai." },
    { status: 405 }
  );
}
