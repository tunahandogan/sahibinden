import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";
import type { PaymentSettings } from "./paymentSettings";

export async function getPaymentSettingsAdmin(): Promise<PaymentSettings> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("payment_settings")
    .select("iban_recipient, recipient_title, iban_number")
    .eq("id", "default")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return {
    recipient: (data?.iban_recipient as string) ?? "",
    title: (data?.recipient_title as string) ?? "",
    iban: (data?.iban_number as string) ?? "",
  };
}

export async function savePaymentSettings(
  recipient: string,
  title: string,
  iban: string,
): Promise<void> {
  const supa = getAdminSupabase();
  const { error } = await supa
    .from("payment_settings")
    .upsert(
      {
        id: "default",
        iban_recipient: recipient,
        recipient_title: title,
        iban_number: iban,
      },
      { onConflict: "id" },
    );
  if (error) throw new Error(error.message);
}
