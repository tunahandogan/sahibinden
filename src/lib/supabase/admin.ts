// Service-role Supabase istemcisi. RLS'yi bypass eder; YALNIZCA sunucuda kullanılır.
// Tarayıcıya asla gitmez (service_role anahtarı NEXT_PUBLIC değil).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseServiceRoleKey } from "@/lib/admin/env";

let cached: SupabaseClient | null = null;

export function getAdminSupabase(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("getAdminSupabase yalnızca sunucuda kullanılabilir.");
  }
  if (!cached) {
    cached = createClient(supabaseUrl(), supabaseServiceRoleKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { "X-Client-Info": "sahibinden-admin" } },
    });
  }
  return cached;
}
