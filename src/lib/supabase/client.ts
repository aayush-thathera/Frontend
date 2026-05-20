import { createBrowserClient } from "@supabase/ssr";

// fallback lets `next build` run before .env.local exists
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder-anon-key";

export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
