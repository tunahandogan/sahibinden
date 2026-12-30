import { getPublicSupabase } from "@/lib/supabase/public";

export interface PaymentSettings {
  recipient: string;
  title: string;
  iban: string;
}

const EMPTY: PaymentSettings = { recipient: "", title: "", iban: "" };

/** Public: ödeme sayfasında gösterilecek IBAN bilgisi (anon, RLS select açık). */
export async function getPaymentSettings(): Promise<PaymentSettings> {
  try {
    const supa = getPublicSupabase();
    const { data, error } = await supa
      .from("payment_settings")
      .select("iban_recipient, recipient_title, iban_number")
      .eq("id", "default")
      .maybeSingle();
    if (error || !data) return EMPTY;
    return {
      recipient: (data.iban_recipient as string) ?? "",
      title: (data.recipient_title as string) ?? "",
      iban: (data.iban_number as string) ?? "",
    };
  } catch {
    return EMPTY;
  }
}
