import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getOnlineVisitors, type Visitor } from "@/lib/db/presence";
import { AdminHeader } from "../AdminHeader";
import { VisitorsLive } from "./VisitorsLive";

export const metadata: Metadata = {
  title: "Canlı ziyaretçiler",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function VisitorsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  let initial: Visitor[] = [];
  try {
    initial = await getOnlineVisitors();
  } catch {
    initial = [];
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="visitors" />
      <main className="visitors-page">
        <h1 className="text-2xl font-bold text-slate-900">Ziyaretçiler</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          Her 5 saniyede bir güncellenir.
        </p>
        <VisitorsLive initial={initial} />
      </main>
    </div>
  );
}
