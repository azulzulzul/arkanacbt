-- Sertifikat Kelas: pengaturan per kelas, sertifikat tanpa percobaan, dan template per jenis
ALTER TABLE public.kelas
  ADD COLUMN IF NOT EXISTS sertifikat_aktif boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sertifikat_syarat text NOT NULL DEFAULT 'simak_kuis'
    CHECK (sertifikat_syarat IN ('simak', 'simak_kuis', 'ujian_akhir')),
  ADD COLUMN IF NOT EXISTS sertifikat_ujian_akhir_id uuid REFERENCES public.ujian(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sertifikat_siap boolean NOT NULL DEFAULT false;

ALTER TABLE public.sertifikat
  ADD COLUMN IF NOT EXISTS jenis text NOT NULL DEFAULT 'ujian' CHECK (jenis IN ('ujian', 'kelas')),
  ADD COLUMN IF NOT EXISTS kelas_id uuid REFERENCES public.kelas(id) ON DELETE SET NULL;

ALTER TABLE public.sertifikat ALTER COLUMN percobaan_id DROP NOT NULL;
ALTER TABLE public.sertifikat ALTER COLUMN ujian_id DROP NOT NULL;

ALTER TABLE public.sertifikat DROP CONSTRAINT IF EXISTS sertifikat_jenis_ujian_check;
ALTER TABLE public.sertifikat ADD CONSTRAINT sertifikat_jenis_ujian_check
  CHECK (jenis <> 'ujian' OR (percobaan_id IS NOT NULL AND ujian_id IS NOT NULL));

-- Satu peserta hanya punya satu sertifikat sah per kelas
CREATE UNIQUE INDEX IF NOT EXISTS uq_sertifikat_kelas_peserta
  ON public.sertifikat (kelas_id, peserta_id)
  WHERE jenis = 'kelas' AND status = 'valid';

ALTER TABLE public.template_sertifikat
  ADD COLUMN IF NOT EXISTS jenis text NOT NULL DEFAULT 'ujian' CHECK (jenis IN ('ujian', 'kelas'));

-- Kuis materi mengikuti Sertifikat Kelas; sertifikat yang sudah terbit tetap sah
UPDATE public.ujian u
   SET aktif_sertifikat = false
 WHERE u.aktif_sertifikat
   AND EXISTS (SELECT 1 FROM public.ujian_materi um WHERE um.ujian_id = u.id AND um.gerbang);
