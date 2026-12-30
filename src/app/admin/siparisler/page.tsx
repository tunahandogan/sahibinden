import { Person } from "../Person";
import { OrderViews } from "../OrderViews";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { formatTL } from "@/lib/format";
import { formatPhoneDisplay } from "@/lib/sahibinden/address";
import { AdminHeader } from "../AdminHeader";
import { DeleteOrderButton } from "./DeleteOrderButton";
import { DeleteAllButton } from "../DeleteAllButton";
import { RefreshOrders } from "./RefreshOrders";
import { ContactDialog } from "./ContactDialog";

export const metadata = { title: "Siparişler", robots: { index: false } };
export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short",
});

async function listOrders() {
  const { data, error } = await getAdminSupabase()
    .from("demo_orders")
    .select("id,full_name,address_id,created_at,item_id,title,quantity,total")
    .order("created_at", { ascending: false });
  if (error || !data) return null;

  const prices = new Map<string, number>();
  const addresses = new Map<string, {
    first_name: string; last_name: string; phone: string; address_name: string;
    il: string; ilce: string; mahalle: string; address_text: string; item_id: string;
  }>();
  const addressIds = [...new Set(data.map((row) => row.address_id).filter(Boolean))];
  if (addressIds.length) {
    const { data: contacts } = await getAdminSupabase()
      .from("addresses")
      .select("id,first_name,last_name,phone,address_name,il,ilce,mahalle,address_text,item_id")
      .in("id", addressIds);
    for (const contact of contacts ?? []) addresses.set(contact.id, contact);
  }
  const ids = [...new Set(data.map((row) => row.item_id).filter(Boolean))];
  if (ids.length) {
    const { data: products } = await getAdminSupabase()
      .from("products")
      .select("id,unit_price")
      .in("id", ids);
    for (const product of products ?? []) {
      if (product.unit_price != null && Number.isFinite(Number(product.unit_price))) {
        prices.set(String(product.id), Number(product.unit_price));
      }
    }
  }
  return data.map((row) => {
    const address = addresses.get(row.address_id);
    const contact = address && (!address.item_id || address.item_id === row.item_id) ? address : null;
    return { ...row, contact, unitPrice: prices.get(String(row.item_id)) };
  });
}

export default async function OrdersPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const rows = await listOrders().catch(() => null);

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="orders" />
      <RefreshOrders />
      <main className="records-page orders-page">
        <div className="page-title">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Siparişler</h1>
            <p className="mt-1 text-sm text-slate-500">
              Müşteri siparişleri
            </p>
            {rows?.[0] && <DeleteAllButton list="orders" cutoff={rows[0].created_at} />}
          </div>
          {rows && <span className="whitespace-nowrap text-sm text-slate-500">{rows.length} kayıt</span>}
        </div>
        <OrderViews />
        {!rows ? (
          <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Siparişler okunamadı. Supabase bağlantısını ve <code>supabase/demo_orders.sql</code> kurulumunu kontrol edin.
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
            Henüz sipariş yok.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm text-slate-700 [&_td]:px-4 [&_td]:py-4">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  {["Kişi", "Ürün", "Birim fiyat", "Toplam", "İşlemler"].map((label) => (
                    <th key={label} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                    <td className="min-w-64 max-w-80">
                      <Person name={row.contact ? `${row.contact.first_name} ${row.contact.last_name}` : row.full_name || ""}>
                      {row.contact && (
                        <div className="mb-1 whitespace-nowrap text-sm text-slate-600">+90 {formatPhoneDisplay(row.contact.phone)}</div>
                      )}
                      <div className="whitespace-nowrap text-[13px] text-slate-500">
                        {date.format(new Date(row.created_at))}
                      </div>
                    </Person>
                    </td>
                    <td data-label="Ürün" className="max-w-sm">
                      <div>
                        <div className="font-semibold text-slate-900">{row.title}</div>
                        <div className="mt-1 font-mono text-xs text-slate-500">ID {row.item_id}</div>
                      </div>
                    </td>
                    <td data-label="Birim fiyat" className="whitespace-nowrap">
                      <div>
                        {row.unitPrice == null ? "—" : formatTL(row.unitPrice)}
                        <div className="mt-1 text-xs text-slate-500">{row.quantity} adet</div>
                      </div>
                    </td>
                    <td data-label="Toplam" className="whitespace-nowrap font-normal text-slate-700">
                      {formatTL(Number(row.total))}
                    </td>
                    <td className="row-actions">
                      <ContactDialog>
                        {row.contact ? (
                          <dl className="space-y-4">
                            <div>
                              <dt className="text-xs text-slate-600">Ad soyad</dt>
                              <dd className="mt-1 font-semibold">{row.contact.first_name} {row.contact.last_name}</dd>
                            </div>
                            <div>
                              <dt className="text-xs text-slate-600">Telefon</dt>
                              <dd className="mt-1">+90 {formatPhoneDisplay(row.contact.phone)}</dd>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-3">
                              <dt className="text-xs text-slate-600">Teslimat adresi{row.contact.address_name && ` · ${row.contact.address_name}`}</dt>
                              <dd className="mt-1 leading-6">
                                {row.contact.mahalle} {row.contact.address_text}<br />
                                {row.contact.ilce} / {row.contact.il}
                              </dd>
                            </div>
                          </dl>
                        ) : <p className="mt-1 text-slate-500">Bu siparişe bağlı adres bulunamadı.</p>}
                      </ContactDialog>
                      <DeleteOrderButton id={row.id} />
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
