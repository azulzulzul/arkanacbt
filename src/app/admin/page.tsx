import Link from "next/link";
import {
  BookOpen,
  Award,
  Users,
  Settings,
  BarChart3,
  Trophy,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  FileCheck2,
  AlertTriangle,
  GraduationCap,
} from "lucide-react";
import NavbarAplikasi from "@/components/NavbarAplikasi";
import { wajibLogin } from "@/lib/auth";
import { ambilPengaturanSitus } from "@/lib/pengaturan";
import { buatKlienSupabaseServer } from "@/lib/supabase/server";
import { dapatkanInfoGrade } from "@/lib/grade";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { profil } = await wajibLogin({
    peranDiizinkan: ["admin", "editor_soal"],
    wajibProfilLengkap: true,
  });
  const pengaturan = await ambilPengaturanSitus();
  const adalahAdmin = profil.peran === "admin";

  const supabase = await buatKlienSupabaseServer();

  // 1. Statistik Ujian
  const { count: hitungUjianTotal } = await supabase
    .from("ujian")
    .select("*", { count: "exact", head: true });

  const { count: hitungUjianTerbit } = await supabase
    .from("ujian")
    .select("*", { count: "exact", head: true })
    .eq("status", "terbit");

  // 2. Statistik Peserta
  const { count: hitungPeserta } = await supabase
    .from("profil")
    .select("*", { count: "exact", head: true })
    .eq("peran", "peserta");

  // 3. Statistik Percobaan & Kelulusan
  const { count: hitungPercobaanSelesai } = await supabase
    .from("percobaan_ujian")
    .select("*", { count: "exact", head: true })
    .in("status", ["selesai", "auto_submit_waktu", "auto_submit_pelanggaran"]);

  const { count: hitungLulus } = await supabase
    .from("percobaan_ujian")
    .select("*", { count: "exact", head: true })
    .eq("lulus", true);

  // 4. Statistik Pelanggaran
  const { count: hitungPelanggaran } = await supabase
    .from("pelanggaran_ujian")
    .select("*", { count: "exact", head: true });

  // 5. Riwayat Pengerjaan Terkini (Maksimal 5)
  const { data: riwayatTerkini } = await supabase
    .from("percobaan_ujian")
    .select(`
      id,
      nilai,
      lulus,
      grade,
      status,
      waktu_selesai,
      profil:peserta_id (nama_lengkap, email),
      ujian:ujian_id (judul)
    `)
    .in("status", ["selesai", "auto_submit_waktu", "auto_submit_pelanggaran"])
    .order("waktu_selesai", { ascending: false })
    .limit(5);

  const totalUjian = hitungUjianTotal || 0;
  const totalTerbit = hitungUjianTerbit || 0;
  const totalPeserta = hitungPeserta || 0;
  const totalSelesai = hitungPercobaanSelesai || 0;
  const totalLulusCount = hitungLulus || 0;
  const rasioKelulusan =
    totalSelesai > 0 ? Math.round((totalLulusCount / totalSelesai) * 100) : 0;
  const totalPelanggaranCount = hitungPelanggaran || 0;

  // Sambutan waktu dinamis (WIB)
  const jamSekarang = new Date().getUTCHours() + 7; // offset WIB
  let sapaanWaktu = "Selamat Datang";
  if (jamSekarang >= 4 && jamSekarang < 11) sapaanWaktu = "Selamat Pagi";
  else if (jamSekarang >= 11 && jamSekarang < 15) sapaanWaktu = "Selamat Siang";
  else if (jamSekarang >= 15 && jamSekarang < 18) sapaanWaktu = "Selamat Sore";
  else sapaanWaktu = "Selamat Malam";

  // Menu Navigasi Modul
  const kartuMenu = [
    {
      href: "/admin/ujian",
      judul: "Ujian & Bank Soal",
      deskripsi:
        "Kelola pembuatan paket ujian, pengaturan jadwal, passing grade, dan impor soal Excel.",
      ikon: BookOpen,
      kategori: "Manajemen Ujian",
      warnaAksen: "bg-blue-50 text-blue-600 border-blue-200",
      tampil: true,
    },
    {
      href: "/admin/hasil",
      judul: "Hasil & Percobaan",
      deskripsi:
        "Monitoring rekapan nilai, audit log kecurangan, anulir percobaan, dan ekspor CSV.",
      ikon: BarChart3,
      kategori: "Monitoring",
      warnaAksen: "bg-indigo-50 text-indigo-600 border-indigo-200",
      tampil: adalahAdmin,
    },
    {
      href: "/admin/leaderboard",
      judul: "Papan Peringkat",
      deskripsi:
        "Pantau capaian peringkat prestasi peserta periode mingguan dan bulanan.",
      ikon: Trophy,
      kategori: "Prestasi",
      warnaAksen: "bg-amber-50 text-amber-600 border-amber-200",
      tampil: adalahAdmin,
    },
    {
      href: "/admin/sertifikat",
      judul: "Template Sertifikat",
      deskripsi:
        "Desain kanvas sertifikat, latar custom, font Arab, dan penataan nomor seri QR.",
      ikon: Award,
      kategori: "Kredensial",
      warnaAksen: "bg-emerald-50 text-emerald-600 border-emerald-200",
      tampil: adalahAdmin,
    },
    {
      href: "/admin/pengguna",
      judul: "Pengguna & Peran",
      deskripsi:
        "Kelola hak akses Admin, Editor Soal, serta verifikasi kelengkapan profil peserta.",
      ikon: Users,
      kategori: "Akses & Akun",
      warnaAksen: "bg-purple-50 text-purple-600 border-purple-200",
      tampil: adalahAdmin,
    },
    {
      href: "/admin/pengaturan",
      judul: "Pengaturan Situs",
      deskripsi:
        "Sesuaikan nama institusi, landing page, ambang grade Arab, dan batas percobaan.",
      ikon: Settings,
      kategori: "Konfigurasi",
      warnaAksen: "bg-slate-100 text-slate-700 border-slate-300",
      tampil: adalahAdmin,
    },
  ].filter((m) => m.tampil);

  return (
    <div className="min-h-dvh bg-[#f8fafc] text-[#0f172a]">
      <NavbarAplikasi
        namaSitus={pengaturan.nama_situs}
        namaPengguna={profil.nama_lengkap}
        peran={profil.peran}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-8">
        {/* ============================================================== */}
        {/* 1. HERO BANNER MODERN DENGAN IDENTITAS & AKSI CEPAT            */}
        {/* ============================================================== */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#1e3a8a] p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10 border border-slate-800">
          {/* Aksen Latar Belakang Halus */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 backdrop-blur-md border border-blue-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
                  Panel Kendali {adalahAdmin ? "Administrator" : "Editor Soal"}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-300">
                  {pengaturan.nama_situs}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl text-white">
                {sapaanWaktu},{" "}
                <span className="text-blue-300">
                  {profil.nama_lengkap || profil.email?.split("@")[0] || "Admin"}
                </span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                Kelola paket ujian, monitor kepatuhan peserta secara langsung, dan terbitkan sertifikat resmi secara otomatis.
              </p>
            </div>

            {/* Tombol Aksi Cepat */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/admin/ujian"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 hover:shadow-blue-500/40 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Buat Ujian Baru</span>
              </Link>
              {adalahAdmin && (
                <Link
                  href="/admin/hasil"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md border border-white/15 transition-all hover:bg-white/20 active:scale-[0.98]"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>Pantau Hasil</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. KARTU METRIK KPI RINGKAS (4 KARTU MODERN)                   */}
        {/* ============================================================== */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Metrik 1: Total Ujian */}
          <div className="group relative overflow-hidden rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm transition-all hover:shadow-md hover:border-blue-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Ujian
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 transition-transform group-hover:scale-105">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {totalUjian}
              </span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                {totalTerbit} Aktif
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {totalUjian - totalTerbit} ujian masih dalam draf
            </p>
          </div>

          {/* Metrik 2: Total Peserta */}
          <div className="group relative overflow-hidden rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm transition-all hover:shadow-md hover:border-emerald-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Peserta Terdaftar
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 transition-transform group-hover:scale-105">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {totalPeserta}
              </span>
              <span className="text-xs font-medium text-slate-500">
                Akun Terdaftar
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Siap mengikuti ujian daring
            </p>
          </div>

          {/* Metrik 3: Sesi Pengerjaan Selesai */}
          <div className="group relative overflow-hidden rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm transition-all hover:shadow-md hover:border-indigo-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Sesi Selesai
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 transition-transform group-hover:scale-105">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {totalSelesai}
              </span>
              <span className="text-xs font-medium text-slate-500">
                Terkumpul
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {totalLulusCount} sesi berhasil lulus
            </p>
          </div>

          {/* Metrik 4: Rasio Kelulusan */}
          <div className="group relative overflow-hidden rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm transition-all hover:shadow-md hover:border-amber-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tingkat Kelulusan
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100 transition-transform group-hover:scale-105">
                <GraduationCap className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {totalSelesai > 0 ? `${rasioKelulusan}%` : "—"}
              </span>
              {totalSelesai > 0 && (
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  {totalLulusCount}/{totalSelesai} Lulus
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {totalPelanggaranCount > 0
                ? `${totalPelanggaranCount} insiden terpantau`
                : "Sistem anti-curang aktif normal"}
            </p>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. GRID UTAMA: MODUL ADMINISTRASI & AKTIVITAS TERBARU         */}
        {/* ============================================================== */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* KOLOM KIRI (2 Kolom): PUSAT MODUL ADMINISTRASI */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Modul Manajemen
                </h2>
                <p className="text-xs text-slate-500">
                  Pusat operasional ujian, pengguna, dan konfigurasi situs
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {kartuMenu.length} Modul Tersedia
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {kartuMenu.map((item) => {
                const Ikon = item.ikon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group relative flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-900/5"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {item.kategori}
                        </span>
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.warnaAksen} transition-transform group-hover:scale-110`}
                        >
                          <Ikon className="h-5 w-5" />
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {item.judul}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                        {item.deskripsi}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 pt-3 border-t border-slate-100 text-xs font-bold text-blue-600 group-hover:text-blue-700">
                      <span>Buka Modul</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* KOLOM KANAN (1 Kolom): AKTIVITAS PENGERJAAN & STATUS SISTEM */}
          <div className="space-y-6">
            {/* Widget Aktivitas Pengerjaan Terbaru */}
            <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Pengerjaan Terkini
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      5 sesi ujian terakhir
                    </p>
                  </div>
                </div>
                {adalahAdmin && (
                  <Link
                    href="/admin/hasil"
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    Semua
                  </Link>
                )}
              </div>

              {riwayatTerkini && riwayatTerkini.length > 0 ? (
                <div className="space-y-3">
                  {riwayatTerkini.map((sesi: any) => {
                    const infoGrade = sesi.grade
                      ? dapatkanInfoGrade(sesi.grade)
                      : null;
                    const nama =
                      sesi.profil?.nama_lengkap ||
                      sesi.profil?.email ||
                      "Peserta";
                    const judulUjian = sesi.ujian?.judul || "Ujian";

                    return (
                      <div
                        key={sesi.id}
                        className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs border border-slate-100"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-slate-900 truncate">
                            {nama}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {judulUjian}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-xs ${
                              sesi.lulus
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {Math.round(Number(sesi.nilai || 0))}
                          </span>
                          {infoGrade && (
                            <span className="font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded text-[11px]">
                              {infoGrade.arab}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-2">
                    <FileCheck2 className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    Belum ada pengerjaan ujian
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Hasil pengerjaan peserta akan muncul di sini secara otomatis.
                  </p>
                </div>
              )}
            </div>

            {/* Widget Status Integritas & Fitur */}
            <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Status Sistem & Keamanan
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Integritas ujian & validitas
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Deteksi Tab & Layar Penuh
                  </span>
                  <span className="font-semibold text-emerald-700">Aktif</span>
                </div>

                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Sertifikat PDF & Verifikasi QR
                  </span>
                  <span className="font-semibold text-emerald-700">Siap</span>
                </div>

                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Penilaian Grade Berbahasa Arab
                  </span>
                  <span className="font-semibold text-emerald-700">Terkonfigurasi</span>
                </div>

                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Papan Peringkat (WIB)
                  </span>
                  <span className="font-semibold text-emerald-700">Aktif</span>
                </div>
              </div>

              {adalahAdmin && (
                <div className="pt-2">
                  <Link
                    href="/admin/pengaturan"
                    className="block text-center rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Kelola Pengaturan Sistem
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
