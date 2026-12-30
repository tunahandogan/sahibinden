import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db/siteSettings";

export const metadata: Metadata = {
  title: "Bakımdayız",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function MaintenancePage() {
  const s = await getSiteSettings();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <div className="max-w-md">
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-slate-900 text-3xl">
          🔧
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Kısa bir bakımdayız
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
          {s.title ? `${s.title} ` : "Sitemiz "}
          şu an bakım çalışması nedeniyle geçici olarak kapalı. Kısa süre içinde
          tekrar hizmetinizdeyiz.
        </p>
        {(s.contactPhone || s.contactEmail) && (
          <p className="mt-6 text-sm text-slate-500">
            İletişim:{" "}
            {s.contactPhone && (
              <span className="font-medium text-slate-700">
                {s.contactPhone}
              </span>
            )}
            {s.contactPhone && s.contactEmail ? " · " : ""}
            {s.contactEmail && (
              <span className="font-medium text-slate-700">
                {s.contactEmail}
              </span>
            )}
          </p>
        )}
      </div>
    </main>
  );
}
