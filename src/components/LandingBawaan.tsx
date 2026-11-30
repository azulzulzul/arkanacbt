import Link from "next/link";
import Image from "next/image";
import { BookOpen, CheckCircle2, ShieldCheck, Trophy } from "lucide-react";
import type { LandingSection, PengaturanSitus } from "@/types/database";

interface Props {
  pengaturan: PengaturanSitus;
  sections: LandingSection[];
  ujianPublik: Array<{ id: string; judul: string; deskripsi: string | null }>;
  sudahLogin: boolean;
}

export default function LandingBawaan({
  pengaturan,
  sections,
  ujianPublik,
  sudahLogin,
}: Props) {
  const tujuanUtama = sudahLogin ? "/ujian" : "/login";

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f7fb] text-[#0f172a]">
      {/* Header Utama */}
      <header className="sticky top-0 z-20 border-b border-blue-900/10 bg-[#1e3a8a] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            {pengaturan.logo_url ? (
              <Image
                src={pengaturan.logo_url}
                alt={pengaturan.nama_situs}
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-contain bg-white p-0.5"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-bold">
                A
              </span>
            )}
            <span className="text-lg font-bold tracking-tight">
              {pengaturan.nama_situs}
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            {pengaturan.leaderboard_publik && (
              <Link
                href="/leaderboard"
                className="rounded-lg px-3 py-2 text-sm font-medium text-blue-100 hover:bg-white/10"
              >
                Peringkat
              </Link>
            )}
            <Link
              href={tujuanUtama}
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#1e3a8a] hover:bg-blue-50"
            >
              {sudahLogin ? "Dasbor" : "Masuk"}
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-8 pb-6 sm:pt-12 sm:pb-10">
          <div className="kartu-putih p-6 sm:p-10">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7 space-y-4">
                <span className="inline-block rounded-full bg-[#eff6ff] px-3 py-1 text-sm font-semibold text-[#1d4ed8]">
                  {pengaturan.nama_situs}
                </span>
                <h1 className="text-2xl font-bold leading-snug text-[#0f172a] sm:text-4xl">
                  {pengaturan.hero_judul}
                </h1>
                <p className="text-base leading-relaxed text-[#334155]">
                  {pengaturan.hero_deskripsi}
                </p>
                {pengaturan.teks_sambutan && (
                  <p className="text-sm text-[#475569]">
                    {pengaturan.teks_sambutan}
                  </p>
                )}
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link href={tujuanUtama} className="tombol-utama w-full sm:w-auto">
                    {pengaturan.hero_teks_tombol}
                  </Link>
                  {pengaturan.leaderboard_publik && (
                    <Link
                      href="/leaderboard"
                      className="tombol-sekunder w-full sm:w-auto"
                    >
                      <Trophy className="h-4 w-4 text-[#2563eb]" />
                      Papan Peringkat
                    </Link>
                  )}
                </div>
              </div>

              <div className="md:col-span-5">
                {pengaturan.hero_gambar_url ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#e2e8f0]">
                    <Image
                      src={pengaturan.hero_gambar_url}
                      alt={pengaturan.hero_judul || pengaturan.nama_situs}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-blue-100 bg-[#eff6ff] p-6 space-y-3">
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-5 w-5 text-[#2563eb]" />
                      <span className="font-semibold text-[#0f172a]">
                        Nyaman di Handphone
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-[#2563eb]" />
                      <span className="font-semibold text-[#0f172a]">
                        Pengawasan Anti-Curang
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-[#15803d]" />
                      <span className="font-semibold text-[#0f172a]">
                        Sertifikat PDF & PNG Otomatis
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Bagian Dinamis dari Database */}
        <div className="mx-auto max-w-5xl space-y-6 px-4 pb-12">
          {sections.map((sec) => {
            if (sec.kode === "footer") return null;

            const items = Array.isArray(sec.konten_json?.items)
              ? (sec.konten_json.items as Array<Record<string, string>>)
              : [];

            if (sec.kode === "daftar_ujian") {
              return (
                <section key={sec.id} className="kartu-putih p-6 sm:p-8">
                  <h2 className="text-xl font-bold text-[#0f172a]">
                    {sec.judul}
                  </h2>
                  {sec.deskripsi && (
                    <p className="mt-1 text-base text-[#334155]">
                      {sec.deskripsi}
                    </p>
                  )}
                  {ujianPublik.length === 0 ? (
                    <p className="mt-4 text-sm text-[#475569]">
                      Belum ada ujian yang dibuka saat ini. Silakan masuk untuk
                      melihat jadwal terbaru.
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      {ujianPublik.map((u) => (
                        <div
                          key={u.id}
                          className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4"
                        >
                          <h3 className="font-semibold text-[#0f172a]">
                            {u.judul}
                          </h3>
                          {u.deskripsi && (
                            <p className="mt-1 text-sm text-[#475569]">
                              {u.deskripsi}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            }

            if (sec.kode === "leaderboard" && !pengaturan.leaderboard_publik) {
              return null;
            }

            return (
              <section key={sec.id} className="kartu-putih p-6 sm:p-8">
                <h2 className="text-xl font-bold text-[#0f172a]">{sec.judul}</h2>
                {sec.deskripsi && (
                  <p className="mt-1 text-base text-[#334155]">{sec.deskripsi}</p>
                )}

                {items.length > 0 && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4"
                      >
                        {item.langkah && (
                          <span className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#2563eb] text-sm font-bold text-white">
                            {item.langkah}
                          </span>
                        )}
                        <h3 className="font-semibold text-[#0f172a]">
                          {item.judul || item.tanya}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#334155]">
                          {item.deskripsi || item.jawab}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-[#e2e8f0] bg-white py-6 text-center text-sm text-[#475569]">
        <div className="mx-auto max-w-5xl px-4">
          &copy; {new Date().getFullYear()} {pengaturan.nama_situs}. Seluruh hak
          cipta dilindungi.
        </div>
      </footer>
    </div>
  );
}
