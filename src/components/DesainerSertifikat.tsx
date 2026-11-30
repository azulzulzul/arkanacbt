"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Save,
  Plus,
  Trash2,
  Copy,
  Move,
  Type,
  QrCode,
  Eye,
  CheckCircle2,
  AlertCircle,
  Download,
  Settings2,
  Maximize2,
  Users,
} from "lucide-react";
import type {
  ElemenTemplateSertifikat,
  TemplateSertifikat,
} from "@/types/database";

export const DAFTAR_GOOGLE_FONTS = [
  "Inter",
  "Poppins",
  "Montserrat",
  "Archivo Black",
  "Bebas Neue",
  "Oswald",
  "Playfair Display",
  "Merriweather",
  "Cormorant Garamond",
  "Cinzel",
  "Great Vibes",
  "Dancing Script",
  "Allura",
  "Pacifico",
  "Lobster",
];

interface ContohPeserta {
  id: string;
  nama_peserta: string;
  email_peserta: string;
  judul_ujian: string;
  nilai: number;
  tanggal_lulus: string;
}

const DATA_DUMMY_DEFAULT: ContohPeserta = {
  id: "dummy",
  nama_peserta: "Muhammad Fatih Al-Farisi",
  email_peserta: "fatih@contoh.id",
  judul_ujian: "Ujian Akhir Semester Bahasa Arab & Fiqih",
  nilai: 95,
  tanggal_lulus: new Date().toISOString(),
};

export default function DesainerSertifikat({
  templateAwal,
  daftarContohLulus,
}: {
  templateAwal: TemplateSertifikat;
  daftarContohLulus: ContohPeserta[];
}) {
  const [template, setTemplate] = useState<TemplateSertifikat>(templateAwal);
  const [elemenTerpilihId, setElemenTerpilihId] = useState<string | null>(
    templateAwal.elemen_json[0]?.id || null
  );

  // Sumber data pratinjau: dummy atau data peserta lulus asli
  const [sumberData, setSumberData] = useState<"dummy" | string>("dummy");
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  // Dragging state
  const canvasRef = useRef<HTMLDivElement>(null);
  const [sedangDrag, setSedangDrag] = useState(false);
  const dragIdRef = useRef<string | null>(null);

  const dataPratinjau: ContohPeserta =
    sumberData === "dummy"
      ? DATA_DUMMY_DEFAULT
      : daftarContohLulus.find((p) => p.id === sumberData) || DATA_DUMMY_DEFAULT;

  const elemenTerpilih =
    template.elemen_json.find((el) => el.id === elemenTerpilihId) || null;

  /* ======================================================================== *
   *  UPDATE ELEMEN                                                           *
   * ======================================================================== */
  const perbaruiElemen = useCallback(
    (id: string, parsial: Partial<ElemenTemplateSertifikat>) => {
      setTemplate((prev) => ({
        ...prev,
        elemen_json: prev.elemen_json.map((el) =>
          el.id === id ? { ...el, ...parsial } : el
        ),
      }));
    },
    []
  );

  const tambahElemenTeks = () => {
    const idBaru = `el-${Date.now().toString(36)}`;
    const elemenBaru: ElemenTemplateSertifikat = {
      id: idBaru,
      jenis: "teks",
      placeholder: "Teks Baru {{nama}}",
      x_persen: 50,
      y_persen: 50,
      lebar_persen: 60,
      font_family: "Poppins",
      font_size_pt: 16,
      font_weight: "normal",
      font_style: "normal",
      warna: "#0f172a",
      text_align: "center",
      word_wrap: true,
    };

    setTemplate((prev) => ({
      ...prev,
      elemen_json: [...prev.elemen_json, elemenBaru],
    }));
    setElemenTerpilihId(idBaru);
  };

  const duplikasiElemen = (el: ElemenTemplateSertifikat) => {
    const idBaru = `el-${Date.now().toString(36)}`;
    const salinan: ElemenTemplateSertifikat = {
      ...el,
      id: idBaru,
      x_persen: Math.min(95, el.x_persen + 3),
      y_persen: Math.min(95, el.y_persen + 3),
    };

    setTemplate((prev) => ({
      ...prev,
      elemen_json: [...prev.elemen_json, salinan],
    }));
    setElemenTerpilihId(idBaru);
  };

  const hapusElemen = (id: string) => {
    setTemplate((prev) => ({
      ...prev,
      elemen_json: prev.elemen_json.filter((el) => el.id !== id),
    }));
    if (elemenTerpilihId === id) {
      setElemenTerpilihId(null);
    }
  };

  /* ======================================================================== *
   *  POINTER DRAG & DROP ELEMEN DI CANVAS                                    *
   * ======================================================================== */
  const onPointerDownElemen = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    setElemenTerpilihId(id);
    dragIdRef.current = id;
    setSedangDrag(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMoveCanvas = (e: React.PointerEvent) => {
    if (!sedangDrag || !dragIdRef.current || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const xPixel = e.clientX - rect.left;
    const yPixel = e.clientY - rect.top;

    let xPersen = Math.round((xPixel / rect.width) * 100);
    let yPersen = Math.round((yPixel / rect.height) * 100);

    xPersen = Math.max(0, Math.min(100, xPersen));
    yPersen = Math.max(0, Math.min(100, yPersen));

    perbaruiElemen(dragIdRef.current, { x_persen: xPersen, y_persen: yPersen });
  };

  const onPointerUpCanvas = (e: React.PointerEvent) => {
    if (sedangDrag) {
      setSedangDrag(false);
      dragIdRef.current = null;
    }
  };

  /* ======================================================================== *
   *  SIMPAN TEMPLATE KE DATABASE                                             *
   * ======================================================================== */
  const tanganiSimpan = async () => {
    setSedangSimpan(true);
    setPesanSukses(null);
    setPesanError(null);

    try {
      const res = await fetch("/api/admin/template-sertifikat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan template sertifikat.");
      }

      setPesanSukses("Template sertifikat berhasil disimpan!");
      setTimeout(() => setPesanSukses(null), 3500);
    } catch (err: unknown) {
      setPesanError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan."
      );
    } finally {
      setSedangSimpan(false);
    }
  };

  const formatTeksElemen = (el: ElemenTemplateSertifikat) => {
    let teks = el.teks_kustom || el.placeholder || "";
    teks = teks
      .replace(/\{\{nama\}\}/gi, dataPratinjau.nama_peserta)
      .replace(/\{\{judul_ujian\}\}/gi, dataPratinjau.judul_ujian)
      .replace(/\{\{nilai\}\}/gi, String(dataPratinjau.nilai))
      .replace(/\{\{grade\}\}/gi, "Mumtaz (ممتاز)")
      .replace(
        /\{\{tanggal\}\}/gi,
        new Date(dataPratinjau.tanggal_lulus).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      )
      .replace(/\{\{kode\}\}/gi, "ARK-2026-DEMO")
      .replace(/\{\{penyelenggara\}\}/gi, "Arkana-LMS");
    return teks;
  };

  return (
    <div className="space-y-6">
      {/* Notifikasi */}
      {pesanSukses && (
        <div className="flex items-center gap-2 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm font-semibold text-[#16a34a]">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <span>{pesanSukses}</span>
        </div>
      )}
      {pesanError && (
        <div className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-semibold text-[#dc2626]">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{pesanError}</span>
        </div>
      )}

      {/* Bar Aksi Utama & Pilihan Data Contoh */}
      <div className="kartu-putih p-4 sm:p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Pilih Sumber Data Contoh */}
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#2563eb]" />
            <span className="text-xs font-semibold text-[#475569]">
              Pratinjau Data:
            </span>
            <select
              value={sumberData}
              onChange={(e) => setSumberData(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-semibold text-[#0f172a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]"
            >
              <option value="dummy">Data Contoh (Dummy)</option>
              {daftarContohLulus.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama_peserta} ({p.nilai})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={tambahElemenTeks}
            className="tombol-sekunder !min-h-[44px] !text-xs"
          >
            <Plus className="h-4 w-4 text-[#2563eb]" />
            <span>Tambah Elemen Teks</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {dataPratinjau.id !== "dummy" && (
            <a
              href={`/api/sertifikat/unduh?percobaan_id=${dataPratinjau.id}&format=pdf`}
              target="_blank"
              rel="noreferrer"
              className="tombol-sekunder !min-h-[44px] !text-xs !text-[#16a34a] !border-[#bbf7d0]"
            >
              <Download className="h-4 w-4" />
              <span>Uji PDF Real</span>
            </a>
          )}

          <button
            type="button"
            onClick={tanganiSimpan}
            disabled={sedangSimpan}
            className="tombol-utama !min-h-[44px] !text-sm !px-6"
          >
            <Save className="h-4 w-4" />
            <span>{sedangSimpan ? "Menyimpan..." : "Simpan Desain"}</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== *
       *  LAYOUT UTAMA: CANVAS PRATINJAU + PANEL INSPEKTOR                    *
       * ==================================================================== */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* KOLOM KIRI: CANVAS PRATINJAU INTERAKTIF (8 Kolom) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
              Canvas Sertifikat (A4 Landscape 1754 x 1240) • Tarik elemen untuk memindahkan
            </span>
            <span className="text-xs text-[#2563eb] font-semibold">
              {template.elemen_json.length} Elemen Aktif
            </span>
          </div>

          {/* Wrapper Rasio Canvas (1754 / 1240 = ~1.414 aspect-ratio) */}
          <div className="kartu-putih overflow-hidden p-2 sm:p-4 bg-[#64748b]/10 shadow-inner">
            <div
              ref={canvasRef}
              onPointerMove={onPointerMoveCanvas}
              onPointerUp={onPointerUpCanvas}
              className="relative w-full aspect-[1754/1240] rounded-xl bg-white shadow-xl overflow-hidden touch-none select-none border border-[#cbd5e1]"
              style={{
                backgroundImage: template.latar_path
                  ? `url('${template.latar_path}')`
                  : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* Elemen-elemen di Canvas */}
              {template.elemen_json.map((el) => {
                const terpilih = el.id === elemenTerpilihId;
                const teksTampil = formatTeksElemen(el);

                return (
                  <div
                    key={el.id}
                    onPointerDown={(e) => onPointerDownElemen(e, el.id)}
                    className={`
                      absolute cursor-move transition-shadow
                      ${
                        terpilih
                          ? "ring-2 ring-[#2563eb] ring-offset-1 bg-[#2563eb]/10 rounded-lg shadow-lg z-20"
                          : "hover:ring-1 hover:ring-[#93c5fd] z-10"
                      }
                    `}
                    style={{
                      left: `${el.x_persen}%`,
                      top: `${el.y_persen}%`,
                      transform:
                        el.text_align === "center"
                          ? "translate(-50%, -50%)"
                          : el.text_align === "right"
                          ? "translate(-100%, -50%)"
                          : "translate(0, -50%)",
                      width: `${el.lebar_persen}%`,
                      textAlign: el.text_align,
                    }}
                  >
                    {el.jenis === "qr_code" ? (
                      <div className="flex items-center justify-center p-1 bg-white/90 rounded border border-[#cbd5e1] shadow-sm">
                        <QrCode className="h-12 w-12 sm:h-16 sm:w-16 text-[#0f172a]" />
                      </div>
                    ) : (
                      <div
                        style={{
                          fontFamily: el.font_family,
                          fontSize: `clamp(10px, ${el.font_size_pt * 0.08}vw, ${
                            el.font_size_pt * 1.5
                          }px)`,
                          fontWeight: el.font_weight,
                          fontStyle: el.font_style,
                          color: el.warna,
                          whiteSpace: el.word_wrap ? "normal" : "nowrap",
                          lineHeight: 1.25,
                        }}
                      >
                        {teksTampil}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: INSPEKTOR PENGATURAN ELEMEN (4 Kolom) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="kartu-putih p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-[#2563eb]" />
                <h3 className="text-sm font-bold text-[#0f172a]">
                  Inspektor Elemen
                </h3>
              </div>

              {elemenTerpilih && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplikasiElemen(elemenTerpilih)}
                    className="rounded-lg p-1.5 text-[#475569] hover:bg-[#eff6ff] hover:text-[#2563eb]"
                    title="Duplikasi Elemen"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusElemen(elemenTerpilih.id)}
                    className="rounded-lg p-1.5 text-[#dc2626] hover:bg-[#fef2f2]"
                    title="Hapus Elemen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {elemenTerpilih ? (
              <div className="space-y-4 text-xs">
                {/* Tipe Elemen */}
                <div>
                  <span className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                    Placeholder / Teks
                  </span>
                  <input
                    type="text"
                    value={elemenTerpilih.teks_kustom || elemenTerpilih.placeholder}
                    onChange={(e) =>
                      perbaruiElemen(elemenTerpilih.id, {
                        teks_kustom: e.target.value,
                      })
                    }
                    placeholder="Contoh: {{nama}}, {{nilai}}, dsb."
                    className="w-full rounded-xl border border-[#cbd5e1] p-2.5 text-xs font-medium focus:border-[#2563eb] focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {[
                      "{{nama}}",
                      "{{judul_ujian}}",
                      "{{nilai}}",
                      "{{grade}}",
                      "{{tanggal}}",
                      "{{kode}}",
                      "{{penyelenggara}}",
                    ].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          perbaruiElemen(elemenTerpilih.id, {
                            teks_kustom: tag,
                          })
                        }
                        className="rounded bg-[#eff6ff] px-2 py-0.5 text-[10px] font-bold text-[#2563eb] hover:bg-[#dbeafe]"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Family (15 Curated Google Fonts) */}
                <div>
                  <label className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                    Font Family (15 Google Fonts)
                  </label>
                  <select
                    value={elemenTerpilih.font_family}
                    onChange={(e) =>
                      perbaruiElemen(elemenTerpilih.id, {
                        font_family: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#cbd5e1] bg-white p-2 text-xs font-semibold focus:border-[#2563eb] focus:outline-none"
                  >
                    {DAFTAR_GOOGLE_FONTS.map((font) => (
                      <option key={font} value={font} style={{ fontFamily: font }}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Ukuran Font & Warna */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                      Ukuran (pt)
                    </label>
                    <input
                      type="number"
                      min={8}
                      max={72}
                      value={elemenTerpilih.font_size_pt}
                      onChange={(e) =>
                        perbaruiElemen(elemenTerpilih.id, {
                          font_size_pt: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] p-2 text-xs font-semibold focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                      Warna Teks
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={elemenTerpilih.warna}
                        onChange={(e) =>
                          perbaruiElemen(elemenTerpilih.id, {
                            warna: e.target.value,
                          })
                        }
                        className="h-8 w-8 rounded-lg cursor-pointer border border-[#cbd5e1]"
                      />
                      <input
                        type="text"
                        value={elemenTerpilih.warna}
                        onChange={(e) =>
                          perbaruiElemen(elemenTerpilih.id, {
                            warna: e.target.value,
                          })
                        }
                        className="flex-1 rounded-xl border border-[#cbd5e1] p-1.5 text-xs font-mono uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* Gaya & Ketebalan Font */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                      Ketebalan
                    </label>
                    <select
                      value={elemenTerpilih.font_weight}
                      onChange={(e) =>
                        perbaruiElemen(elemenTerpilih.id, {
                          font_weight: e.target.value as any,
                        })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] bg-white p-2 text-xs font-semibold"
                    >
                      <option value="normal">Normal (400)</option>
                      <option value="600">Semi Bold (600)</option>
                      <option value="bold">Bold (700)</option>
                      <option value="800">Extra Bold (800)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                      Gaya Font
                    </label>
                    <select
                      value={elemenTerpilih.font_style}
                      onChange={(e) =>
                        perbaruiElemen(elemenTerpilih.id, {
                          font_style: e.target.value as any,
                        })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] bg-white p-2 text-xs font-semibold"
                    >
                      <option value="normal">Normal</option>
                      <option value="italic">Italic (Miring)</option>
                    </select>
                  </div>
                </div>

                {/* Perataan Teks & Word Wrap */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                      Rata Teks
                    </label>
                    <select
                      value={elemenTerpilih.text_align}
                      onChange={(e) =>
                        perbaruiElemen(elemenTerpilih.id, {
                          text_align: e.target.value as any,
                        })
                      }
                      className="w-full rounded-xl border border-[#cbd5e1] bg-white p-2 text-xs font-semibold"
                    >
                      <option value="center">Tengah (Center)</option>
                      <option value="left">Kiri (Left)</option>
                      <option value="right">Kanan (Right)</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer pb-2">
                      <input
                        type="checkbox"
                        checked={elemenTerpilih.word_wrap}
                        onChange={(e) =>
                          perbaruiElemen(elemenTerpilih.id, {
                            word_wrap: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#2563eb]"
                      />
                      <span className="font-semibold text-[#0f172a]">
                        Word Wrap
                      </span>
                    </label>
                  </div>
                </div>

                {/* Posisi Koordinat Persen & Lebar */}
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 space-y-2">
                  <span className="font-semibold text-[#334155] uppercase tracking-wider block">
                    Koordinat & Ukuran (% Canvas)
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[#64748b]">X:</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={elemenTerpilih.x_persen}
                        onChange={(e) =>
                          perbaruiElemen(elemenTerpilih.id, {
                            x_persen: Number(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-[#cbd5e1] bg-white p-1.5 text-center font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[#64748b]">Y:</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={elemenTerpilih.y_persen}
                        onChange={(e) =>
                          perbaruiElemen(elemenTerpilih.id, {
                            y_persen: Number(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-[#cbd5e1] bg-white p-1.5 text-center font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[#64748b]">Lebar:</span>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        value={elemenTerpilih.lebar_persen}
                        onChange={(e) =>
                          perbaruiElemen(elemenTerpilih.id, {
                            lebar_persen: Number(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-[#cbd5e1] bg-white p-1.5 text-center font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-[#64748b]">
                Pilih atau klik salah satu elemen di canvas untuk mengatur properti teks dan posisinya.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
