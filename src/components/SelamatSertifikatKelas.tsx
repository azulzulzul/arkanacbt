import { Award, Download } from "lucide-react";

export default function SelamatSertifikatKelas({
  sertifikatId,
  judulKelas,
}: {
  sertifikatId: string;
  judulKelas: string;
}) {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-2xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/40 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Award className="h-8 w-8 shrink-0 text-amber-500" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Selamat, Anda menyelesaikan kelas ini
          </p>
          <p className="truncate text-xs text-slate-600 dark:text-slate-300">
            Sertifikat {judulKelas} sudah terbit.
          </p>
        </div>
      </div>
      <a
        href={`/api/sertifikat/unduh?sertifikat_id=${sertifikatId}&format=pdf`}
        className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
      >
        <Download className="h-4 w-4" />
        Unduh sertifikat
      </a>
    </div>
  );
}
