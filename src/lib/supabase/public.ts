// Anon (publishable) Supabase istemcisi. RLS'ye tabidir: yalnızca aktif ürünleri okur.
// Public sayfalar sunucu tarafında bununla ürün çeker.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "@/lib/admin/env";

let cached: SupabaseClient | null = null;

export function getPublicSupabase(): SupabaseClient {
  if (!cached) {
    cached = createClient(supabaseUrl(), supabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}
