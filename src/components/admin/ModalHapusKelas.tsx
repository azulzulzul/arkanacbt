"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

interface IsiKelas {
  materi: Array<{ id: string; judul: string }>;
  ujian: Array<{
    id: string;
    judul: string;
    status: string;
    jumlah_percobaan: number;
  }>;
}

export default function ModalHapusKelas({
  kelas,
  onTutup,
  onTerhapus,
  onGagal,
}: {
  kelas: { id: string; judul: string };
  onTutup: () => void;
  onTerhapus: (pesan: string) => void;
  onGagal: (pesan: string) => void;
}) {
  const [isi, setIsi] = useState<IsiKelas | null>(null);
  const [gagalMuat, setGagalMuat] = useState(false);
  const [hapusIsi, setHapusIsi] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState("");
  const [menghapus, setMenghapus] = useState(false);

  useEffect(() => {
    let batal = false;
    fetch(`/api/admin/kelas/${kelas.id}/isi`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (!batal) setIsi({ materi: data.materi, ujian: data.ujian });
      })
      .catch(() => {
        if (!batal) setGagalMuat(true);
      });
    return () => {
      batal = true;
    };
  }, [kelas.id]);

  const adaIsi = Boolean(isi && (isi.materi.length > 0 || isi.ujian.length > 0));
  const jumlahPercobaan =
    isi?.ujian.reduce((total, u) => total + u.jumlah_percobaan, 0) ?? 0;
  const siap =
    !menghapus && (!hapusIsi || konfirmasi.trim() === kelas.judul.trim());

  async function hapus() {
    setMenghapus(true);
    try {
      const res = await fetch(
        `/api/admin/kelas?id=${encodeURIComponent(kelas.id)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hapus_isi: hapusIsi, konfirmasi }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        onGagal(data.error || "Gagal menghapus kelas.");
        return;
      }
      onTerhapus(data.pesan || "Kelas berhasil dihapus.");
    } catch {
      onGagal("Koneksi terputus. Muat ulang halaman untuk melihat hasilnya.");
    } finally {
      setMenghapus(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-hapus-kelas"
        className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <h3
            id="judul-hapus-kelas"
            className="text-base font-black text-slate-900 dark:text-white break-words min-w-0"
          >
            Hapus kelas &ldquo;{kelas.judul}&rdquo;?
          </h3>
          <button
            type="button"
            onClick={onTutup}
            disabled={menghapus}
            aria-label="Tutup"
            className="rounded-xl p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isi && !gagalMuat && (
          <div className="py-6 flex justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          </div>
        )}

        {gagalMuat && (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            Isi kelas gagal dimuat. Tutup lalu coba lagi.
          </p>
        )}

        {isi && !adaIsi && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Kelas ini kosong. Keanggotaan pesertanya ikut terhapus dan tidak bisa
            dikembalikan.
          </p>
        )}

        {isi && adaIsi && (
          <>
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <p>Kelas ini masih berisi:</p>
              <ul className="max-h-48 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800">
                {isi.materi.map((m) => (
                  <li key={m.id} className="flex justify-between gap-3 px-3 py-2">
                    <span className="min-w-0 truncate font-semibold text-slate-900 dark:text-white">
                      {m.judul}
                    </span>
                    <span className="shrink-0 text-xs leading-5">Materi</span>
                  </li>
                ))}
                {isi.ujian.map((u) => (
                  <li key={u.id} className="flex justify-between gap-3 px-3 py-2">
                    <span className="min-w-0 truncate font-semibold text-slate-900 dark:text-white">
                      {u.judul}
                    </span>
                    <span className="shrink-0 text-xs leading-5 tabular-nums">
                      Ujian • {u.jumlah_percobaan} pengerjaan
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <label className="flex items-start gap-2.5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={hapusIsi}
                onChange={(e) => {
                  setHapusIsi(e.target.checked);
                  setKonfirmasi("");
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-rose-600"
              />
              <span className="font-bold text-rose-800 dark:text-rose-200">
                Hapus juga semua materi, ujian, dan soal di kelas ini
              </span>
            </label>

            {hapusIsi && (
              <div className="space-y-2.5">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Progres, catatan peserta,
                    {jumlahPercobaan > 0 && ` ${jumlahPercobaan} hasil pengerjaan,`}{" "}
                    dan sertifikat ujiannya ikut terhapus. Tidak bisa dikembalikan.
                    Sertifikat kelas yang sudah terbit tetap sah.
                  </span>
                </p>
                <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>Ketik nama kelas untuk melanjutkan: {kelas.judul}</span>
                  <input
                    type="text"
                    autoComplete="off"
                    value={konfirmasi}
                    onChange={(e) => setKonfirmasi(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}
          </>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onTutup}
            disabled={menghapus}
            className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void hapus()}
            disabled={!isi || !siap}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {menghapus ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            {hapusIsi ? "Hapus kelas dan isinya" : "Hapus kelas"}
          </button>
        </div>
      </div>
    </div>
  );
}
