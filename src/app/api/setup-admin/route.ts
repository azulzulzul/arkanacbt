import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Rute setup admin SEKALI PAKAI.
 *
 * Tujuan: membuat akun Supabase Auth pertama untuk email admin yang ada di
 * ADMIN_EMAILS (mis. akun dummy admin@arkana.test), karena ADMIN_EMAILS
 * HANYA memberi peran admin SETELAH akun Auth-nya ada dan berhasil login —
 * kode ini tidak pernah membuat akun Auth itu sendiri.
 *
 * Cara pakai: POST JSON { email, password, token } ke /api/setup-admin.
 * - email HARUS admin@arkana.test (email admin yang diminta pemilik) atau
 *   ada di ADMIN_EMAILS, selain itu ditolak. ADMIN_EMAILS di Vercel ternyata
 *   tidak berisi email ini, jadi rute ini juga langsung menulis profil
 *   dengan peran admin — tanpa itu akunnya akan jadi peserta biasa.
 * - token HARUS cocok dengan hash SHA-256 di bawah (token aslinya TIDAK
 *   disimpan di repo ini).
 * - Ditolak jika sudah ada profil dengan peran admin (setup sudah selesai).
 * - Kata sandi TIDAK pernah ditulis di repo/kode ini — dikirim lewat body
 *   request saja, lalu dipakai sekali untuk membuat akun.
 *
 * PENTING: HAPUS berkas ini (dan deploy ulang) segera setelah akun admin
 * pertama berhasil dibuat dan login pertama berhasil. Jangan biarkan rute
 * ini hidup di production. Setelah login pertama, segera ganti kata sandi
 * admin ke kata sandi yang kuat dari halaman profil/pengaturan.
 */
const TOKEN_HASH =
  "51865c36d4a392297c1b271287e89ffbbbbdec4020fa0ba73b7f6dba810060b8";

function ambilDaftarAdminBootstrap(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  const dariEnv = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  // Email admin yang diminta pemilik, diizinkan meski ADMIN_EMAILS di
  // Vercel tidak berisi email ini.
  return Array.from(new Set([...dariEnv, "admin@arkana.test"]));
}

async function pastikanProfilAdmin(
  adminDb: ReturnType<typeof buatKlienSupabaseAdmin>,
  userId: string,
  email: string
) {
  const { error } = await adminDb.from("profil").upsert(
    {
      id: userId,
      email,
      nama_lengkap: "Admin Arkana",
      nomor_whatsapp: null,
      peran: "admin",
      profil_lengkap: true,
    },
    { onConflict: "id" }
  );
  if (error) throw new Error(`Gagal menulis profil admin: ${error.message}`);
}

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
    if (!email || !password || password.length < 8) {
      return NextResponse.json(
        { error: "Email dan kata sandi (minimal 8 karakter) wajib diisi." },
        { status: 400 }
      );
    }

    if (!ambilDaftarAdminBootstrap().includes(email)) {
      return NextResponse.json(
        { error: "Email ini tidak ada di daftar ADMIN_EMAILS." },
        { status: 403 }
      );
    }

    const adminDb = buatKlienSupabaseAdmin();

    // Tolak jika sudah ada admin — setup hanya boleh sekali.
    const { data: adminAda } = await adminDb
      .from("profil")
      .select("id")
      .eq("peran", "admin")
      .limit(1)
      .maybeSingle();
    if (adminAda) {
      return NextResponse.json(
        { error: "Setup sudah selesai: akun admin sudah ada." },
        { status: 403 }
      );
    }

    // Buat akun Auth (email langsung terkonfirmasi, tanpa email verifikasi).
    const { data: dibuat, error: errBuat } =
      await adminDb.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: "Admin Arkana" },
      });

    if (!errBuat && dibuat?.user) {
      await pastikanProfilAdmin(adminDb, dibuat.user.id, email);
      return NextResponse.json({
        ok: true,
        message:
          "Akun admin berhasil dibuat. Silakan login, lalu segera ganti kata sandi dan hapus rute /api/setup-admin ini.",
        email,
      });
    }

    // Jika akun sudah ada (mis. pernah dibuat tapi kata sandi salah),
    // perbarui kata sandinya ke yang dikirim, lalu konfirmasi emailnya.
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
      await pastikanProfilAdmin(adminDb, target.id, email);
      return NextResponse.json({
        ok: true,
        message:
          "Akun admin sudah ada; kata sandinya diperbarui. Silakan login, lalu segera ganti kata sandi dan hapus rute /api/setup-admin ini.",
        email,
      });
    }

    return NextResponse.json(
      { error: `Gagal membuat akun admin: ${errBuat?.message ?? "tidak diketahui"}` },
      { status: 500 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: `Gagal memproses setup admin: ${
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
