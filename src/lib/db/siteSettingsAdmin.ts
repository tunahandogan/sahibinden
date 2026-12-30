import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";
import {
  type SiteSettings,
  siteRowToSettings,
  EMPTY_SITE_SETTINGS,
} from "./siteSettings";

export async function getSiteSettingsAdmin(): Promise<SiteSettings> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("site_settings")
    .select("site_title, logo_url, contact_phone, contact_email, maintenance")
    .eq("id", "default")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? siteRowToSettings(data) : EMPTY_SITE_SETTINGS;
}

export async function saveSiteSettings(s: SiteSettings): Promise<void> {
  const supa = getAdminSupabase();
  const { error } = await supa.from("site_settings").upsert(
    {
      id: "default",
      site_title: s.title,
      logo_url: s.logoUrl,
      contact_phone: s.contactPhone,
      contact_email: s.contactEmail,
      maintenance: s.maintenance,
    },
    { onConflict: "id" },
  );
  if (error) throw new Error(error.message);
}
