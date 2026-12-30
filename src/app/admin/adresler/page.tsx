import { Person } from "../Person";
import { OrderViews } from "../OrderViews";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { listAddresses, type AddressRow } from "@/lib/db/addressRepository";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getOnlineSessionIds } from "@/lib/db/presence";
import { formatPhoneDisplay } from "@/lib/sahibinden/address";
import { AdminHeader } from "../AdminHeader";
import { DeleteAddressButton } from "./DeleteAddressButton";
import { DeleteAllButton } from "../DeleteAllButton";
import { AddressOnlineDot } from "./AddressOnlineDot";

export const metadata: Metadata = {
  title: "Adresler",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

async function orderedAddresses(rows: AddressRow[]) {
  const matched = new Set<string>();
  // UUID listelerini sorgu URL'sini uzatmamak için gruplara ayır.
  const batches = Array.from({ length: Math.ceil(rows.length / 100) }, (_, i) =>
    rows.slice(i * 100, (i + 1) * 100).map((row) => row.id)
  );
  await Promise.all(batches.map(async (ids) => {
    const { data, error } = await getAdminSupabase()
      .from("demo_orders")
      .select("address_id")
      .in("address_id", ids);
    if (error) throw error;
    for (const order of data ?? []) matched.add(order.address_id);
  }));
  return matched;
}

export default async function AddressesPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  let rows: AddressRow[] = [];
  const prices = new Map<string, string>();
  let online: Set<string> = new Set();
  let ordered: Set<string> | null = null;
  let loadError: string | null = null;
  try {
    [rows, online] = await Promise.all([listAddresses(), getOnlineSessionIds()]);
    const ids = [...new Set(rows.map((row) => row.item_id).filter(Boolean))];
    const [orderIds, products] = await Promise.all([
      orderedAddresses(rows).catch(() => null),
      ids.length
        ? getAdminSupabase().from("products").select("id,unit_price").in("id", ids)
        : null,
    ]);
    ordered = orderIds;
    if (ids.length) {
      const formatter = new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY",
      });
      for (const product of products?.data ?? []) {
        if (product.unit_price != null && Number.isFinite(Number(product.unit_price))) {
          prices.set(String(product.id), formatter.format(Number(product.unit_price)));
        }
      }
    }
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="addresses" />
      <main className="records-page addresses-page">
        <div className="page-title">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Adresler</h1>
            <p className="mt-1 text-sm text-slate-500">
              {rows.length === 300 ? "Son 300 teslimat kaydı" : "Teslimat adresleri ve sipariş durumu"}
            </p>
            {!loadError && rows[0] && <DeleteAllButton list="addresses" cutoff={rows[0].created_at} />}
          </div>
          <span className="ml-3 whitespace-nowrap text-sm text-slate-500">{rows.length} kayıt</span>
        </div>

        <OrderViews addresses />
        {loadError && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Tablo okunamadı. Supabase SQL Editor&apos;de{" "}
            <code className="font-mono">supabase/addresses.sql</code>{" "}
            çalıştırılmalı.
            <div className="mt-1 text-xs text-amber-600">({loadError})</div>
          </div>
        )}

        {!loadError && !ordered && (
          <p role="status" className="mb-4 text-sm text-amber-800">
            Sipariş durumu alınamadı. Sipariş rozetleri gösterilemiyor.
          </p>
        )}

        {!loadError && rows.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
            Henüz adres gönderimi yok.
          </div>
        ) : (
          !loadError && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm [&_th]:whitespace-nowrap [&_td]:py-4">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    {["Kişi", "Teslimat adresi", "Ürün fiyatı", "Kayıt", "İşlem"].map(label => (
                      <th key={label} scope="col" className="px-4 py-3">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const isOnline =
                      r.session_id !== "" && online.has(r.session_id);
                    return (
                    <tr
                      key={r.id}
                      className="border-b border-slate-100 align-top last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="min-w-64 text-slate-900">
                        <Person name={`${r.first_name} ${r.last_name}`.trim()}>
                        <div className="mt-1 whitespace-nowrap font-normal text-slate-600">
                          {r.phone ? `+90 ${formatPhoneDisplay(r.phone)}` : "—"}
                        </div>
                        {ordered?.has(r.id) && (
                          <span className="mt-2 flex w-fit items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800">
                            <svg aria-hidden="true" className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m3 8 3 3 7-7" />
                            </svg>
                            Sipariş oluşturuldu
                          </span>
                        )}
                        </Person>
                      </td>
                      <td data-label="Teslimat" className="max-w-sm text-slate-700">
                        <div>
                          <div className="font-semibold text-slate-900">{r.address_name || "Teslimat adresi"}</div>
                          <div className="my-1 leading-6">{r.address_text || "—"}</div>
                          <div className="text-xs leading-5 text-slate-500">
                            {[r.mahalle, r.ilce, r.il].filter(Boolean).join(" / ") || "—"}
                          </div>
                        </div>
                      </td>
                      <td data-label="Ürün fiyatı" className="whitespace-nowrap text-slate-700">
                        {prices.get(r.item_id) ?? "—"}
                      </td>
                      <td data-label="Kayıt" className="text-slate-600">
                        <div>
                          <div className="mb-2">{fmtDate(r.created_at)}</div>
                          <AddressOnlineDot sessionId={r.session_id} initialOnline={isOnline} />
                        </div>
                      </td>
                      <td className="row-actions">
                        <DeleteAddressButton id={r.id} />
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}
      </main>
    </div>
  );
}
