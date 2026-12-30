import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getSiteSettingsAdmin } from "@/lib/db/siteSettingsAdmin";
import { EMPTY_SITE_SETTINGS, type SiteSettings } from "@/lib/db/siteSettings";
import { AdminHeader } from "../AdminHeader";
import { SiteSettingsForm } from "./SiteSettingsForm";

export const metadata: Metadata = {
  title: "Site ayarları",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  let initial: SiteSettings = EMPTY_SITE_SETTINGS;
  let tableError = false;
  try {
    initial = await getSiteSettingsAdmin();
  } catch {
    tableError = true;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="settings" />
      <main className="editor-page">
        <h1 className="text-2xl font-bold text-slate-900">Site ayarları</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          Site kimliği ve erişim tercihleri
        </p>
        {tableError && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <code>site_settings</code> tablosu bulunamadı. Supabase SQL
            Editor&apos;de <code>supabase/site_settings.sql</code> dosyasını
            çalıştır.
          </div>
        )}
        <div className="editor-body">
          <SiteSettingsForm initial={initial} />
        </div>
      </main>
    </div>
  );
}
