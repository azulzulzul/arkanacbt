import * as webpushNS from "web-push";
import { buatKlienSupabaseAdmin } from "@/lib/supabase/admin";
import { ambilOriginSitus } from "@/lib/situs";

const webpush =
  (webpushNS as unknown as { default?: typeof webpushNS }).default ?? webpushNS;

function bersihkanEnv(nilai: string | undefined): string {
  return (nilai || "").trim().replace(/^["']|["']$/g, "").trim();
}

export function apakahPushTerkonfigurasi(): boolean {
  return Boolean(
    bersihkanEnv(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) &&
      bersihkanEnv(process.env.VAPID_PRIVATE_KEY)
  );
}

function inisialisasiWebPush(): boolean {
  const publicKey = bersihkanEnv(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
  const privateKey = bersihkanEnv(process.env.VAPID_PRIVATE_KEY);
  const originSitus = ambilOriginSitus();
  const fallbackSubject = originSitus.startsWith("https://")
    ? originSitus
    : "mailto:admin@localhost.localdomain";

  let subject = bersihkanEnv(process.env.VAPID_SUBJECT) || fallbackSubject;

  if (
    !subject.startsWith("mailto:") &&
    !subject.startsWith("https://") &&
    !subject.startsWith("http://")
  ) {
    subject = subject.includes("@") ? `mailto:${subject}` : fallbackSubject;
  }

  if (!publicKey || !privateKey) return false;

  webpush.setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export function formatTemplateNotifikasi(
  template: string,
  variabel: {
    judul: string;
    jumlah: number | string;
    durasi: string;
    kkm: number | string;
  }
): string {
  return template
    .replace(/\{judul\}/gi, variabel.judul)
    .replace(/\{jumlah\}/gi, String(variabel.jumlah))
    .replace(/\{durasi\}/gi, variabel.durasi)
    .replace(/\{kkm\}/gi, String(variabel.kkm));
}

export async function kirimPushKeSemua({
  judul,
  isi,
  url = "/ujian",
}: {
  judul: string;
  isi: string;
  url?: string;
}): Promise<{ terkirim: number; gagal: number; total: number }> {
  if (!inisialisasiWebPush()) {
    return { terkirim: 0, gagal: 0, total: 0 };
  }

  const adminDb = buatKlienSupabaseAdmin();
  const { data: daftarLangganan, error } = await adminDb
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth");

  if (error || !daftarLangganan || daftarLangganan.length === 0) {
    return { terkirim: 0, gagal: 0, total: 0 };
  }

  const payload = JSON.stringify({
    title: judul,
    body: isi,
    url,
    icon: "/pwa-icon/192",
    badge: "/pwa-icon/192",
  });

  let terkirim = 0;
  let gagal = 0;
  const endpointKadaluarsa: string[] = [];

  await Promise.all(
    daftarLangganan.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          payload
        );
        terkirim += 1;
      } catch (err: unknown) {
        gagal += 1;
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          endpointKadaluarsa.push(sub.endpoint);
        }
      }
    })
  );

  if (endpointKadaluarsa.length > 0) {
    await adminDb
      .from("push_subscriptions")
      .delete()
      .in("endpoint", endpointKadaluarsa);
  }

  return { terkirim, gagal, total: daftarLangganan.length };
}
