import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getOnlineCount } from "@/lib/db/presence";
import { countAddresses } from "@/lib/db/addressRepository";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { AdminHeader } from "./AdminHeader";
import { OnlineCount } from "./OnlineCount";

export const metadata: Metadata = {
  title: "Yönetim Paneli",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  async function countRows(table: "products" | "demo_orders") {
    const { count, error } = await getAdminSupabase()
      .from(table)
      .select("id", { count: "exact", head: true });
    return error ? null : count;
  }

  const [online, products, addresses, orders] = await Promise.all([
    getOnlineCount(),
    countRows("products").catch(() => null),
    countAddresses().catch(() => null),
    countRows("demo_orders").catch(() => null),
  ]);

  const entries = [
    ["Siparişler", "/admin/siparisler", orders],
    ["Adresler", "/admin/adresler", addresses],
    ["Ürünler", "/admin/urunler", products],
  ] as const;

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="home" />
      <main className="overview">
        <div className="page-title">
          <h1>Genel bakış</h1>
          <Link className="new-product" href="/admin/urunler/yeni">+ Yeni ürün</Link>
        </div>
        <nav aria-label="Kayıt özeti" className="overview-list">
          {entries.map(([name, href, count]) => (
            <Link key={href} href={href}>
              <span>{name}</span>
              <strong>{count?.toLocaleString("tr-TR") ?? "—"}</strong>
            </Link>
          ))}
          <Link href="/admin/ziyaretciler">
            <span>Ziyaretçiler</span>
            <OnlineCount initial={online} />
          </Link>
        </nav>
      </main>
    </div>
  );
}
