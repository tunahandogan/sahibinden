import { getPublicSupabase } from "@/lib/supabase/public";

export interface SiteSettings {
  title: string;
  logoUrl: string;
  contactPhone: string;
  contactEmail: string;
  maintenance: boolean;
}

const EMPTY: SiteSettings = {
  title: "",
  logoUrl: "",
  contactPhone: "",
  contactEmail: "",
  maintenance: false,
};

type Row = {
  site_title?: string;
  logo_url?: string;
  contact_phone?: string;
  contact_email?: string;
  maintenance?: boolean;
};

function fromRow(data: Row | null): SiteSettings {
  if (!data) return EMPTY;
  return {
    title: data.site_title ?? "",
    logoUrl: data.logo_url ?? "",
    contactPhone: data.contact_phone ?? "",
    contactEmail: data.contact_email ?? "",
    maintenance: Boolean(data.maintenance),
  };
}

export { EMPTY as EMPTY_SITE_SETTINGS, fromRow as siteRowToSettings };

/** Public: anon ile okunur (RLS select açık). */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supa = getPublicSupabase();
    const { data, error } = await supa
      .from("site_settings")
      .select("site_title, logo_url, contact_phone, contact_email, maintenance")
      .eq("id", "default")
      .maybeSingle();
    if (error) return EMPTY;
    return fromRow(data as Row | null);
  } catch {
    return EMPTY;
  }
}
