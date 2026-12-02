"use client";

import { useEffect, useState } from "react";
import { BellRing, Loader2, X } from "lucide-react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const KUNCI_TUTUP = "arkana_tutup_banner_push";

export default function BannerPushMelayang() {
  const [tampil, setTampil] = useState(false);
  const [memuat, setMemuat] = useState(false);

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

  useEffect(() => {
    if (
      !vapidPublicKey ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      return;
    }

    if (Notification.permission === "denied") return;

    try {
      const ditutupPada = localStorage.getItem(KUNCI_TUTUP);
      if (ditutupPada && Date.now() - Number(ditutupPada) < 24 * 60 * 60 * 1000) {
        return;
      }
    } catch {
      // Abaikan
    }

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        if (!sub || Notification.permission !== "granted") {
          setTampil(true);
        }
      })
      .catch(() => {});
  }, [vapidPublicKey]);

  if (!tampil) return null;

  function tanganiTutup() {
    setTampil(false);
    try {
      localStorage.setItem(KUNCI_TUTUP, String(Date.now()));
    } catch {
      // Abaikan
    }
  }

  async function tanganiAktifkan() {
    if (memuat) return;
    setMemuat(true);

    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const izin = await Notification.requestPermission();
      if (izin !== "granted") {
        setTampil(false);
        return;
      }

      const keyArray = urlBase64ToUint8Array(vapidPublicKey);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyArray.buffer as ArrayBuffer,
      });

      const subJson = subscription.toJSON();
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: subJson.endpoint,
          keys: subJson.keys,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal mengaktifkan notifikasi.");
      }

      setTampil(false);
    } catch {
      // Biarkan tombol bisa dicoba lagi
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="fixed bottom-20 lg:bottom-6 inset-x-3 sm:inset-x-auto sm:right-6 z-40 pointer-events-none flex justify-center sm:justify-end">
      <div className="animate-melayang-halus pointer-events-auto relative overflow-hidden w-full max-w-sm rounded-2xl border border-blue-200/80 dark:border-blue-500/40 bg-white/92 dark:bg-slate-900/92 backdrop-blur-xl p-3.5 shadow-[0_24px_40px_-14px_rgba(37,99,235,0.35)] dark:shadow-[0_26px_44px_-12px_rgba(0,0,0,0.9)] flex items-center gap-3">
        {/* Cahaya lembut di tepi atas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent"
        />

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/30">
          <BellRing className="h-5 w-5 animate-pulse" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
            Aktifkan Notifikasi Ujian
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            Dapatkan info langsung saat ujian baru diterbitkan.
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={tanganiAktifkan}
            disabled={memuat}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3 text-xs font-bold text-white shadow-sm transition-all disabled:opacity-60 cursor-pointer"
          >
            {memuat ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <span>Aktifkan</span>
            )}
          </button>

          <button
            type="button"
            onClick={tanganiTutup}
            aria-label="Tutup ajakan notifikasi"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
