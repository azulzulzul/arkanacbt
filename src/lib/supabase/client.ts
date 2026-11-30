"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Klien Supabase untuk sisi browser (Client Components).
 * Menggunakan anon key publik dan mematuhi Row Level Security (RLS).
 */
export function buatKlienSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
