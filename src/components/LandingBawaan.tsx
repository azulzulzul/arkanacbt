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
    <div className="min-h-dvh flex flex-col bg-[#f8fafc] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Header Utama */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0f172a]/95 backdrop-blur-md text-white shadow-md shadow-slate-950/20">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            {pengaturan.logo_url ? (
              <Image
                src={pengaturan.logo_url}
                alt={pengaturan.nama_situs}
                width={36}
                height={36}
                className="h-9 w-9 rounded-xl object-contain bg-white p-0.5 shadow-sm"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 text-white font-black text-base shadow-md shadow-blue-500/25 ring-1 ring-white/20 transition-transform group-hover:scale-105">
                A
              </div>
            )}
            <span className="text-lg font-black tracking-tight text-white group-hover:text-blue-300 transition-colors">
              {pengaturan.nama_situs}
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            {pengaturan.leaderboard_publik && (
              <Link
                href="/leaderboard"
                className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Papan Peringkat
              </Link>
            )}
            <Link
              href={tujuanUtama}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all"
            >
              {sudahLogin ? "Dasbor" : "Masuk"}
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-8 pb-6 sm:pt-14 sm:pb-10">
          <div className="glass-card rounded-3xl p-6 sm:p-12 shadow-2xl border border-slate-200/80 dark:border-slate-800">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7 space-y-4">
                <span className="inline-block rounded-full bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60">
                  {pengaturan.nama_situs}
                </span>
                <h1 className="text-3xl font-black leading-tight text-slate-900 dark:text-white sm:text-5xl tracking-tight">
                  {pengaturan.hero_judul}
                </h1>
                <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  {pengaturan.hero_deskripsi}
                </p>
                {pengaturan.teks_sambutan && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {pengaturan.teks_sambutan}
                  </p>
                )}
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link href={tujuanUtama} className="tombol-utama w-full sm:w-auto !min-h-[48px] shadow-lg shadow-blue-500/25">
                    {pengaturan.hero_teks_tombol}
                  </Link>
                  {pengaturan.leaderboard_publik && (
                    <Link
                      href="/leaderboard"
                      className="tombol-sekunder w-full sm:w-auto !min-h-[48px]"
                    >
                      <Trophy className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span>Papan Peringkat</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="md:col-span-5">
                {pengaturan.hero_gambar_url ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl">
                    <Image
                      src={pengaturan.hero_gambar_url}
                      alt={pengaturan.hero_judul || pengaturan.nama_situs}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40 p-6 space-y-4 shadow-inner">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        Nyaman di Handphone & PC
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        Pengawasan Anti-Curang Ketat
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white">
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
                <section key={sec.id} className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 dark:border-slate-800">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {sec.judul}
                  </h2>
                  {sec.deskripsi && (
                    <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                      {sec.deskripsi}
                    </p>
                  )}
                  {ujianPublik.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                      Belum ada ujian yang dibuka saat ini. Silakan masuk untuk
                      melihat jadwal terbaru.
                    </p>
                  ) : (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {ujianPublik.map((u) => (
                        <div
                          key={u.id}
                          className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/60 p-5 hover:border-blue-500/50 transition-all shadow-sm"
                        >
                          <h3 className="font-bold text-slate-900 dark:text-white text-base">
                            {u.judul}
                          </h3>
                          {u.deskripsi && (
                            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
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
              <section key={sec.id} className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 dark:border-slate-800">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{sec.judul}</h2>
                {sec.deskripsi && (
                  <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-300">{sec.deskripsi}</p>
                )}

                {items.length > 0 && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/60 p-5 shadow-sm"
                      >
                        {item.langkah && (
                          <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-xs font-black text-white shadow-md shadow-blue-500/20">
                            {item.langkah}
                          </span>
                        )}
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                          {item.judul || item.tanya}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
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

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md py-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        <div className="mx-auto max-w-5xl px-4">
          &copy; {new Date().getFullYear()} {pengaturan.nama_situs}. Seluruh hak
          cipta dilindungi.
        </div>
      </footer>
    </div>
  );
}
