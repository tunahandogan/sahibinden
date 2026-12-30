import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";

export interface LoginAttempt {
  id: string;
  username: string;
  ip: string;
  success: boolean;
  created_at: string;
}

/** Giriş denemesini kaydeder; tablo yoksa sessizce geçer (giriş akışını bozmaz). */
export async function logLoginAttempt(
  username: string,
  ip: string,
  success: boolean,
): Promise<void> {
  try {
    const supa = getAdminSupabase();
    await supa
      .from("login_attempts")
      .insert({ username: username.slice(0, 64), ip: ip.slice(0, 64), success });
  } catch {
    /* yoksay */
  }
}

export async function listLoginAttempts(limit = 50): Promise<LoginAttempt[]> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("login_attempts")
    .select("id, username, ip, success, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as LoginAttempt[];
}
