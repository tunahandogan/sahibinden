import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getPaymentSettingsAdmin } from "@/lib/db/paymentSettingsAdmin";
import type { PaymentSettings } from "@/lib/db/paymentSettings";
import { AdminHeader } from "../AdminHeader";
import { PaymentSettingsForm } from "./PaymentSettingsForm";

export const metadata: Metadata = {
  title: "Ödeme ayarları",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function PaymentSettingsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  let initial: PaymentSettings = { recipient: "", title: "", iban: "" };
  let loadError: string | null = null;
  try {
    initial = await getPaymentSettingsAdmin();
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="payment" />
      <main className="editor-page">
        <h1 className="text-2xl font-bold text-slate-900">Ödeme ayarları</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          Ödeme sayfasında IBAN seçeneği varsayılan açık. Buradaki alıcı adı ve
          IBAN müşterilere gösterilir.
        </p>

        {loadError && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Ayar tablosu okunamadı. Supabase SQL Editor&apos;de{" "}
            <code className="font-mono">supabase/payment.sql</code> çalıştırılmalı.
            <div className="mt-1 text-xs text-amber-600">({loadError})</div>
          </div>
        )}

        <div className="editor-body">
          <PaymentSettingsForm initial={initial} />
        </div>
      </main>
    </div>
  );
}
