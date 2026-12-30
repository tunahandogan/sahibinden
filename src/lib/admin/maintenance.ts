import "server-only";
import { redirect } from "next/navigation";
import { getSiteSettings } from "@/lib/db/siteSettings";
import { getCurrentAdmin } from "@/lib/admin/auth";

/**
 * Bakım modu açıksa ziyaretçiyi /bakim sayfasına yönlendirir.
 * Admin oturumu olanlar siteyi normal görür (bypass).
 * Public sayfaların en üstünde çağrılır.
 */
export async function enforceMaintenance(): Promise<void> {
  const s = await getSiteSettings();
  if (!s.maintenance) return;
  const admin = await getCurrentAdmin().catch(() => null);
  if (admin) return;
  redirect("/bakim");
}
