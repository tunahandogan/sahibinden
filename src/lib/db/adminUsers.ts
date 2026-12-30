import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";

export interface AdminUserRow {
  id: string;
  username: string;
  last_login_at: string | null;
  created_at: string;
}

export async function listAdmins(): Promise<AdminUserRow[]> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("admin_users")
    .select("id, username, last_login_at, created_at")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminUserRow[];
}
