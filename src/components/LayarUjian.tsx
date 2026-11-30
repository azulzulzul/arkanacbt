"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Send,
  ShieldAlert,
  Maximize2,
  Grid,
  X,
  Volume2,
} from "lucide-react";
import type {
  PercobaanUjian,
  SoalSiswa,
  Ujian,
} from "@/types/database";

interface JawabanState {
  jawaban_dipilih: "A" | "B" | "C" | "D" | null;
  ragu_ragu: boolean;
}

export default function LayarUjian({
  ujian,
  percobaanAwal,
  daftarSoal,
  jawabanAwal,
  namaPeserta,
  emailPeserta,
}: {
  ujian: Ujian;
  percobaanAwal: PercobaanUjian;
  daftarSoal: SoalSiswa[];
  jawabanAwal: Record<string, JawabanState>;
  namaPeserta: string;
  emailPeserta: string;
}) {
  const router = useRouter();

  // State Ujian
  const [percobaan, setPercobaan] = useState<PercobaanUjian>(percobaanAwal);
  const [indeksAktif, setIndeksAktif] = useState(0);
  const [jawabanSemua, setJawabanSemua] = useState<Record<string, JawabanState>>(
    jawabanAwal
  );

  // State Timer
  const [detikTersisa, setDetikTersisa] = useState<number>(() => {
    if (!percobaanAwal.batas_waktu) return 999999;
    const sisa = Math.floor(
      (new Date(percobaanAwal.batas_waktu).getTime() - Date.now()) / 1000
    );
    return Math.max(0, sisa);
  });

  // State Anti-Curang & Pelanggaran
  const [jumlahPelanggaran, setJumlahPelanggaran] = useState(
    percobaanAwal.jumlah_pelanggaran || 0
  );
  const [modalPelanggaran, setModalPelanggaran] = useState<{
    tampil: boolean;
    judul: string;
    pesan: string;
    terkunci: boolean;
  }>({
    tampil: false,
    judul: "",
    pesan: "",
    terkunci: false,
  });

  // State UI
  const [drawerNavigasi, setDrawerNavigasi] = useState(false);
  const [modalKumpul, setModalKumpul] = useState(false);
  const [sedangKumpul, setSedangKumpul] = useState(false);
  const [pesanSimpan, setPesanSimpan] = useState<string | null>(null);

  // Refs untuk debounce pelanggaran agar tidak spamming ganda dalam 1 detik
  const waktuPelanggaranTerakhir = useRef<number>(0);
  const sedangProsesKumpul = useRef(false);

  const soalAktif = daftarSoal[indeksAktif] || null;
  const jawabanAktif = soalAktif ? jawabanSemua[soalAktif.id] : undefined;

  /* ======================================================================== *
   *  FUNGSI PENGUMPULAN & PENILAIAN UJIAN                                    *
   * ======================================================================== */
  const tanganiKumpulUjian = useCallback(
    async (
      alasan: "selesai" | "auto_submit_waktu" | "auto_submit_pelanggaran" = "selesai"
    ) => {
      if (sedangProsesKumpul.current) return;
      sedangProsesKumpul.current = true;
      setSedangKumpul(true);

      try {
        // Susun payload jawaban terakhir
        const jawabanTerakhir = Object.entries(jawabanSemua).map(
          ([soalId, val]) => ({
            soal_id: soalId,
            jawaban_dipilih: val.jawaban_dipilih,
            ragu_ragu: val.ragu_ragu,
          })
        );

        const res = await fetch("/api/ujian/kumpul", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            percobaan_id: percobaan.id,
            alasan,
            jawaban_terakhir: jawabanTerakhir,
          }),
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Gagal mengumpulkan ujian.");
        }

        // Keluar dari fullscreen jika masih aktif
        try {
          if (document.fullscreenElement) {
            await document.exitFullscreen();
          }
        } catch {
          // Abaikan
        }

        // Arahkan ke halaman hasil
        router.push(`/ujian/${ujian.id}/hasil`);
      } catch (err: unknown) {
        alert(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengumpulkan ujian."
        );
        sedangProsesKumpul.current = false;
        setSedangKumpul(false);
      }
    },
    [jawabanSemua, percobaan.id, router, ujian.id]
  );

  /* ======================================================================== *
   *  SISTEM ANTI-CURANG                                                      *
   * ======================================================================== */
  const catatPelanggaran = useCallback(
    async (jenis: string, keterangan: string) => {
      if (sedangProsesKumpul.current) return;

      // Debounce: abaikan jika dalam rentang 1500ms sudah ada deteksi yang sama
      const sekarang = Date.now();
      if (sekarang - waktuPelanggaranTerakhir.current < 1500) {
        return;
      }
      waktuPelanggaranTerakhir.current = sekarang;

      try {
        const res = await fetch("/api/ujian/pelanggaran", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            percobaan_id: percobaan.id,
            jenis,
            keterangan,
          }),
        });

        const json = await res.json();
        if (!res.ok) return;

        const batas = ujian.batas_pelanggaran || 3;
        const total = json.jumlah_pelanggaran ?? jumlahPelanggaran + 1;
        setJumlahPelanggaran(total);

        if (json.terkunci || total >= batas) {
          setModalPelanggaran({
            tampil: true,
            judul: "Ujian Terkunci Otomatis!",
            pesan: `Anda telah mencapai batas pelanggaran maksimal (${batas}x). Ujian Anda dikumpulkan secara otomatis oleh sistem.`,
            terkunci: true,
          });
          // Auto submit pelanggaran
          tanganiKumpulUjian("auto_submit_pelanggaran");
        } else {
          setModalPelanggaran({
            tampil: true,
            judul: `Peringatan Pelanggaran (${total}/${batas})`,
            pesan: `Terdeteksi: ${keterangan}. Mohon tetap fokus pada pengerjaan ujian. Jika mencapai ${batas} kali pelanggaran, ujian Anda akan otomatis dikunci.`,
            terkunci: false,
          });
        }
      } catch {
        // Abaikan kegagalan jaringan sementara
      }
    },
    [jumlahPelanggaran, percobaan.id, tanganiKumpulUjian, ujian.batas_pelanggaran]
  );

  useEffect(() => {
    if (sedangProsesKumpul.current) return;

    // 1. Deteksi Fullscreen Change
    const handleFullscreen = () => {
      if (!document.fullscreenElement && !sedangProsesKumpul.current) {
        catatPelanggaran(
          "keluar_fullscreen",
          "Meninggalkan mode layar penuh (fullscreen)"
        );
      }
    };

    // 2. Deteksi Visibility Change (Ganti tab)
    const handleVisibility = () => {
      if (document.hidden && !sedangProsesKumpul.current) {
        catatPelanggaran(
          "ganti_tab",
          "Membuka tab lain atau meminimalkan browser"
        );
      }
    };

    // 3. Deteksi Window Blur (Pindah ke aplikasi lain)
    const handleBlur = () => {
      if (!sedangProsesKumpul.current) {
        catatPelanggaran(
          "pindah_aplikasi",
          "Beralih fokus ke jendela atau aplikasi lain"
        );
      }
    };

    // 4. Blokir Klik Kanan, Copy, dan Cut
    const cegahAksi = (e: Event) => {
      e.preventDefault();
      return false;
    };

    // 5. Deteksi Tab Ganda via BroadcastChannel
    let broadcast: BroadcastChannel | null = null;
    try {
      broadcast = new BroadcastChannel(`arkana_ujian_${percobaan.id}`);
      broadcast.postMessage({ type: "TAB_BARU_DIBUKA", waktu: Date.now() });

      broadcast.onmessage = (event) => {
        if (event.data?.type === "TAB_BARU_DIBUKA" && !sedangProsesKumpul.current) {
          catatPelanggaran(
            "tab_ganda",
            "Membuka tab atau jendela ujian ganda"
          );
        }
      };
    } catch {
      // Browser tidak mendukung BroadcastChannel
    }

    document.addEventListener("fullscreenchange", handleFullscreen);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("contextmenu", cegahAksi);
    document.addEventListener("copy", cegahAksi);
    document.addEventListener("cut", cegahAksi);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreen);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("contextmenu", cegahAksi);
      document.removeEventListener("copy", cegahAksi);
      document.removeEventListener("cut", cegahAksi);
      if (broadcast) broadcast.close();
    };
  }, [catatPelanggaran, percobaan.id]);

  /* ======================================================================== *
   *  TIMER HITUNG MUNDUR SERVER                                              *
   * ======================================================================== */
  useEffect(() => {
    if (!ujian.timer_aktif || !percobaan.batas_waktu) return;

    const interval = setInterval(() => {
      const sekarang = Date.now();
      const batas = new Date(percobaan.batas_waktu!).getTime();
      const sisa = Math.max(0, Math.floor((batas - sekarang) / 1000));

      setDetikTersisa(sisa);

      if (sisa <= 0) {
        clearInterval(interval);
        tanganiKumpulUjian("auto_submit_waktu");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [percobaan.batas_waktu, tanganiKumpulUjian, ujian.timer_aktif]);

  /* ======================================================================== *
   *  PENYIMPANAN JAWABAN REAL-TIME                                           *
   * ======================================================================== */
  const simpanJawabanKeServer = async (
    soalId: string,
    pilihan: "A" | "B" | "C" | "D" | null,
    ragu: boolean
  ) => {
    try {
      await fetch("/api/ujian/jawaban", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          percobaan_id: percobaan.id,
          soal_id: soalId,
          jawaban_dipilih: pilihan,
          ragu_ragu: ragu,
        }),
      });
    } catch {
      // Abaikan jika offline, jawaban tetap aman di memory state
    }
  };

  const pilihJawaban = (label: "A" | "B" | "C" | "D") => {
    if (!soalAktif) return;

    const jawabanSaatIni = jawabanSemua[soalAktif.id]?.jawaban_dipilih;
    const pilihanBaru = jawabanSaatIni === label ? null : label;
    const raguSaatIni = Boolean(jawabanSemua[soalAktif.id]?.ragu_ragu);

    setJawabanSemua((prev) => ({
      ...prev,
      [soalAktif.id]: {
        jawaban_dipilih: pilihanBaru,
        ragu_ragu: raguSaatIni,
      },
    }));

    simpanJawabanKeServer(soalAktif.id, pilihanBaru, raguSaatIni);
  };

  const toggleRaguRagu = () => {
    if (!soalAktif) return;

    const pilihanSaatIni = jawabanSemua[soalAktif.id]?.jawaban_dipilih ?? null;
    const raguBaru = !Boolean(jawabanSemua[soalAktif.id]?.ragu_ragu);

    setJawabanSemua((prev) => ({
      ...prev,
      [soalAktif.id]: {
        jawaban_dipilih: pilihanSaatIni,
        ragu_ragu: raguBaru,
      },
    }));

    simpanJawabanKeServer(soalAktif.id, pilihanSaatIni, raguBaru);
  };

  /* ======================================================================== *
   *  RINGKASAN STATUS JAWABAN                                                *
   * ======================================================================== */
  const ringkasan = useMemo(() => {
    let dijawab = 0;
    let ragu = 0;
    for (const s of daftarSoal) {
      const j = jawabanSemua[s.id];
      if (j?.ragu_ragu) {
        ragu++;
      } else if (j?.jawaban_dipilih) {
        dijawab++;
      }
    }
    const belum = daftarSoal.length - dijawab - ragu;
    return { dijawab, ragu, belum };
  }, [daftarSoal, jawabanSemua]);

  const formatWaktu = (detik: number) => {
    const jam = Math.floor(detik / 3600);
    const mnt = Math.floor((detik % 3600) / 60);
    const dtk = detik % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    if (jam > 0) return `${pad(jam)}:${pad(mnt)}:${pad(dtk)}`;
    return `${pad(mnt)}:${pad(dtk)}`;
  };

  return (
    <div className="relative min-h-dvh bg-[#f4f7fb] flex flex-col select-none">
      {/* ==================================================================== *
       *  WATERMARK DINAMIS ANTI-BOCOR                                        *
       * ==================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden flex flex-wrap items-center justify-around opacity-[0.07] select-none">
        {Array.from({ length: 32 }).map((_, i) => (
          <div
            key={i}
            className="rotate-[-25deg] transform p-8 text-center text-xs sm:text-sm font-bold text-[#0f172a] whitespace-nowrap"
          >
            <p>{namaPeserta}</p>
            <p>{emailPeserta}</p>
          </div>
        ))}
      </div>

      {/* ==================================================================== *
       *  BAR ATAS (Sticky Header Ujian)                                      *
       * ==================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[#e2e8f0] bg-white/95 backdrop-blur px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          {/* Judul & Nomor Soal */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerNavigasi(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-semibold text-[#0f172a] hover:bg-[#eff6ff] hover:border-[#93c5fd]"
              title="Daftar Soal"
            >
              <Grid className="h-4 w-4 text-[#2563eb]" />
              <span className="hidden sm:inline">Daftar Soal</span>
              <span className="sm:hidden font-bold">#{indeksAktif + 1}</span>
            </button>

            <div className="min-w-0 hidden sm:block">
              <h1 className="text-sm font-bold text-[#0f172a] truncate">
                {ujian.judul}
              </h1>
              <p className="text-xs text-[#64748b]">
                Soal {indeksAktif + 1} dari {daftarSoal.length}
              </p>
            </div>
          </div>

          {/* Timer & Pelanggaran */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Indikator Pelanggaran */}
            <div
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border ${
                jumlahPelanggaran > 0
                  ? "border-[#fdba74] bg-[#fff7ed] text-[#ea580c]"
                  : "border-[#e2e8f0] bg-[#f8fafc] text-[#64748b]"
              }`}
              title="Indikator Pelanggaran Anti-Curang"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>
                {jumlahPelanggaran}/{ujian.batas_pelanggaran || 3}
              </span>
            </div>

            {/* Timer */}
            {ujian.timer_aktif && (
              <div
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-bold border ${
                  detikTersisa < 300
                    ? "border-[#fecaca] bg-[#fef2f2] text-[#dc2626] animate-pulse"
                    : "border-[#dbeafe] bg-[#eff6ff] text-[#2563eb]"
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatWaktu(detikTersisa)}</span>
              </div>
            )}

            {/* Tombol Kumpulkan */}
            <button
              type="button"
              onClick={() => setModalKumpul(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#16a34a] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803d]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kumpulkan</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================================================================== *
       *  KONTEN UTAMA SOAL & PILIHAN JAWABAN (Mobile-First)                  *
       * ==================================================================== */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:py-8 space-y-5">
        {soalAktif ? (
          <div className="space-y-4">
            {/* Kartu Pertanyaan */}
            <div className="kartu-putih p-5 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2563eb]">
                  Nomor Soal {indeksAktif + 1}
                </span>

                {/* Tombol Ragu-ragu (Aksen ORANYE) */}
                <button
                  type="button"
                  onClick={toggleRaguRagu}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    jawabanAktif?.ragu_ragu
                      ? "border-[#ea580c] bg-[#ea580c] text-white shadow-sm"
                      : "border-[#fdba74] bg-[#fff7ed] text-[#ea580c] hover:bg-[#ffedd5]"
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>
                    {jawabanAktif?.ragu_ragu ? "Ragu-Ragu (Aktif)" : "Tandai Ragu"}
                  </span>
                </button>
              </div>

              {/* Teks Soal */}
              <div
                dir={soalAktif.pertanyaan_dir}
                className={`konten-soal text-base sm:text-lg leading-relaxed ${
                  soalAktif.pertanyaan_dir === "rtl"
                    ? "font-[Amiri] text-xl sm:text-2xl"
                    : ""
                }`}
                dangerouslySetInnerHTML={{ __html: soalAktif.pertanyaan_html }}
              />

              {/* Gambar Soal (jika ada) */}
              {soalAktif.gambar_soal_url && (
                <div className="pt-2">
                  <img
                    src={soalAktif.gambar_soal_url}
                    alt="Lampiran Soal"
                    className="max-h-80 rounded-xl object-contain border border-[#e2e8f0]"
                  />
                </div>
              )}
            </div>

            {/* Kartu Pilihan Jawaban A, B, C, D */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748b] px-1">
                Pilih salah satu jawaban:
              </p>

              {soalAktif.pilihan.map((opsi) => {
                const terpilih = jawabanAktif?.jawaban_dipilih === opsi.label;
                return (
                  <button
                    key={opsi.label}
                    type="button"
                    onClick={() => pilihJawaban(opsi.label)}
                    className={`
                      w-full text-left rounded-2xl border-2 p-4 transition-all
                      min-h-[52px] flex items-start gap-3.5 cursor-pointer
                      ${
                        terpilih
                          ? "border-[#2563eb] bg-[#eff6ff] text-[#0f172a] shadow-sm ring-1 ring-[#2563eb]"
                          : "border-[#e2e8f0] bg-white text-[#1e293b] hover:border-[#93c5fd] hover:bg-[#f8fafc]"
                      }
                    `}
                  >
                    {/* Badge Bulatan Huruf */}
                    <span
                      className={`
                        flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold mt-0.5
                        ${
                          terpilih
                            ? "bg-[#2563eb] text-white shadow"
                            : "bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]"
                        }
                      `}
                    >
                      {opsi.label}
                    </span>

                    {/* Isi Teks Jawaban */}
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div
                        dir={opsi.dir}
                        className={`text-base sm:text-lg leading-relaxed ${
                          opsi.dir === "rtl" ? "font-[Amiri] text-xl" : ""
                        }`}
                        dangerouslySetInnerHTML={{
                          __html: opsi.html || `<span class="text-gray-400">Pilihan ${opsi.label}</span>`,
                        }}
                      />

                      {opsi.gambar_url && (
                        <div className="mt-2">
                          <img
                            src={opsi.gambar_url}
                            alt={`Pilihan ${opsi.label}`}
                            className="max-h-40 rounded-lg object-contain border border-[#cbd5e1]"
                          />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="kartu-putih p-8 text-center text-sm text-[#64748b]">
            Soal tidak ditemukan.
          </div>
        )}
      </main>

      {/* ==================================================================== *
       *  BAR BAWAH (Navigasi Sebelumnya & Selanjutnya)                       *
       * ==================================================================== */}
      <footer className="sticky bottom-0 z-40 border-t border-[#e2e8f0] bg-white/95 backdrop-blur px-4 py-3 shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIndeksAktif((prev) => Math.max(0, prev - 1))}
            disabled={indeksAktif === 0}
            className="tombol-sekunder !min-h-[48px] !text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          {/* Quick Indicator */}
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748b]">
            <span className="hidden sm:inline">Status:</span>
            <span className="text-[#2563eb] font-bold">{ringkasan.dijawab} dijawab</span>
            {ringkasan.ragu > 0 && (
              <span className="text-[#ea580c] font-bold">• {ringkasan.ragu} ragu</span>
            )}
            <span className="text-[#64748b]">• {ringkasan.belum} kosong</span>
          </div>

          {indeksAktif < daftarSoal.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setIndeksAktif((prev) =>
                  Math.min(daftarSoal.length - 1, prev + 1)
                )
              }
              className="tombol-utama !min-h-[48px] !text-sm"
            >
              <span>Selanjutnya</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setModalKumpul(true)}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#15803d]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Selesai</span>
            </button>
          )}
        </div>
      </footer>

      {/* ==================================================================== *
       *  DRAWER DAFTAR SOAL GRID                                             *
       * ==================================================================== */}
      {drawerNavigasi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-[#e2e8f0] space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#0f172a]">
                  Daftar Nomor Soal
                </h3>
                <p className="text-xs text-[#64748b]">
                  Klik nomor untuk langsung berpindah soal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerNavigasi(false)}
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Grid Tombol Nomor Soal */}
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
              {daftarSoal.map((s, idx) => {
                const j = jawabanSemua[s.id];
                const adaJawaban = Boolean(j?.jawaban_dipilih);
                const ragu = Boolean(j?.ragu_ragu);
                const aktif = idx === indeksAktif;

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setIndeksAktif(idx);
                      setDrawerNavigasi(false);
                    }}
                    className={`
                      relative flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold transition-all
                      ${aktif ? "ring-2 ring-offset-2 ring-[#2563eb]" : ""}
                      ${
                        ragu
                          ? "bg-[#ea580c] text-white shadow"
                          : adaJawaban
                          ? "bg-[#2563eb] text-white shadow"
                          : "bg-[#f1f5f9] text-[#334155] border border-[#cbd5e1] hover:bg-[#e2e8f0]"
                      }
                    `}
                  >
                    <span>{idx + 1}</span>
                    {adaJawaban && !ragu && (
                      <span className="absolute bottom-1 text-[10px] opacity-80">
                        {j.jawaban_dipilih}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legenda Warna */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] pt-4 text-xs font-semibold text-[#475569]">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#2563eb]" />
                Sudah Dijawab ({ringkasan.dijawab})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#ea580c]" />
                Ragu-Ragu ({ringkasan.ragu})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[#cbd5e1] bg-[#f1f5f9]" />
                Belum ({ringkasan.belum})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== *
       *  MODAL PERINGATAN PELANGGARAN ANTI-CURANG                            *
       * ==================================================================== */}
      {modalPelanggaran.tampil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border-2 border-[#ea580c] space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-white ${
                  modalPelanggaran.terkunci ? "bg-[#dc2626]" : "bg-[#ea580c]"
                }`}
              >
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#0f172a]">
                  {modalPelanggaran.judul}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {modalPelanggaran.pesan}
                </p>
              </div>
            </div>

            {!modalPelanggaran.terkunci && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalPelanggaran({ ...modalPelanggaran, tampil: false })
                  }
                  className="tombol-utama w-full !min-h-[44px] !text-sm"
                >
                  Saya Mengerti, Kembali Mengerjakan
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== *
       *  MODAL KONFIRMASI KUMPULKAN UJIAN                                    *
       * ==================================================================== */}
      {modalKumpul && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#e2e8f0] space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#f0fdf4] text-[#16a34a]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0f172a]">
                  Kumpulkan Ujian Sekarang?
                </h3>
                <p className="text-xs text-[#64748b] mt-0.5">
                  Pastikan Anda telah memeriksa kembali seluruh jawaban.
                </p>
              </div>
            </div>

            {/* Ringkasan status */}
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-xs text-[#64748b]">Sudah Dijawab</p>
                <p className="text-xl font-bold text-[#2563eb]">
                  {ringkasan.dijawab}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748b]">Ragu-Ragu</p>
                <p className="text-xl font-bold text-[#ea580c]">
                  {ringkasan.ragu}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748b]">Belum Dijawab</p>
                <p className="text-xl font-bold text-[#dc2626]">
                  {ringkasan.belum}
                </p>
              </div>
            </div>

            {ringkasan.belum > 0 && (
              <p className="text-xs font-medium text-[#ea580c] bg-[#fff7ed] p-2.5 rounded-lg border border-[#fdba74]">
                Perhatian: Masih ada {ringkasan.belum} nomor soal yang belum Anda jawab.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalKumpul(false)}
                disabled={sedangKumpul}
                className="tombol-sekunder !min-h-[44px] !text-sm"
              >
                Cek Kembali
              </button>
              <button
                type="button"
                onClick={() => tanganiKumpulUjian("selesai")}
                disabled={sedangKumpul}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#16a34a] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60"
              >
                {sedangKumpul ? "Mengumpulkan..." : "Ya, Kumpulkan Ujian"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
