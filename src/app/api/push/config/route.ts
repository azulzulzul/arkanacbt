import { NextResponse } from "next/server";
import { ambilVapidPublicKey } from "@/lib/push";
import { ambilPengaturanSitusSegar } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export async function GET() {
  const pengaturan = await ambilPengaturanSitusSegar();
  if (pengaturan.push_aktif === false) {
    return NextResponse.json({ vapidPublicKey: "", pushAktif: false });
  }
  const vapidPublicKey = await ambilVapidPublicKey();
  return NextResponse.json({ vapidPublicKey, pushAktif: true });
}
