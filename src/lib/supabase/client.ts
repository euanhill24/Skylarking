import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client. Returns `null` when the public env vars are not
 * configured (e.g. a preview deploy without secrets) so the UI can degrade to a
 * local "demo mode" instead of throwing at build or runtime.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createBrowserClient(url, anonKey);
}

export const isSupabaseConfigured = (): boolean =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
