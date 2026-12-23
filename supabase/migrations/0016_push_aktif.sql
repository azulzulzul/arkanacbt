-- Saklar global ON/OFF untuk layanan Web Push Notifikasi
ALTER TABLE public.pengaturan_situs
  ADD COLUMN IF NOT EXISTS push_aktif boolean NOT NULL DEFAULT true;

INSERT INTO public.schema_migrations (versi, deskripsi)
VALUES ('0016_push_aktif', 'Tambah saklar global push_aktif pada pengaturan_situs untuk ON/OFF Web Push Notifikasi')
ON CONFLICT (versi) DO NOTHING;
