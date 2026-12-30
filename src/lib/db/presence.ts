// Online ziyaretçi sayısı (son `windowSec` saniyede kalp atışı gönderenler).
import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";

export async function getOnlineCount(windowSec = 30): Promise<number> {
  try {
    const supa = getAdminSupabase();
    const since = new Date(Date.now() - windowSec * 1000).toISOString();
    const { count, error } = await supa
      .from("presence")
      .select("session_id", { count: "exact", head: true })
      .gt("last_seen", since);
    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

export interface Visitor {
  session_id: string;
  path: string | null;
  last_seen: string;
}

/** Son `windowSec` saniyede aktif ziyaretçiler (canlı ziyaretçi ekranı için). */
export async function getOnlineVisitors(windowSec = 30): Promise<Visitor[]> {
  try {
    const supa = getAdminSupabase();
    const since = new Date(Date.now() - windowSec * 1000).toISOString();
    const { data, error } = await supa
      .from("presence")
      .select("session_id, path, last_seen")
      .gt("last_seen", since)
      .order("last_seen", { ascending: false });
    if (error || !data) return [];
    return data as Visitor[];
  } catch {
    return [];
  }
}

/** Son `windowSec` saniyede aktif olan oturum kimlikleri (online işareti için). */
export async function getOnlineSessionIds(windowSec = 30): Promise<Set<string>> {
  try {
    const supa = getAdminSupabase();
    const since = new Date(Date.now() - windowSec * 1000).toISOString();
    const { data, error } = await supa
      .from("presence")
      .select("session_id")
      .gt("last_seen", since);
    if (error || !data) return new Set();
    return new Set(data.map((r) => r.session_id as string));
  } catch {
    return new Set();
  }
}
