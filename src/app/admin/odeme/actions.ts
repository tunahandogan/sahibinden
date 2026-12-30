"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { savePaymentSettings } from "@/lib/db/paymentSettingsAdmin";

export type PaymentFormState = { ok: boolean; error?: string; saved?: boolean };

export async function savePaymentAction(
  _prev: PaymentFormState,
  fd: FormData,
): Promise<PaymentFormState> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Yetkisiz." };

  const recipient = ((fd.get("recipient") as string) ?? "").trim();
  const title = ((fd.get("title") as string) ?? "").trim();
  const iban = ((fd.get("iban") as string) ?? "")
    .replace(/\s+/g, "")
    .toUpperCase();

  if (iban && !/^TR\d{24}$/.test(iban)) {
    return {
      ok: false,
      error: "IBAN 'TR' ile başlamalı ve toplam 26 karakter olmalı (TR + 24 rakam).",
    };
  }

  try {
    await savePaymentSettings(recipient, title, iban);
  } catch (e) {
    return { ok: false, error: `Kaydedilemedi: ${(e as Error).message}` };
  }
  revalidatePath("/admin/odeme");
  revalidatePath("/param-guvende-odeme");
  return { ok: true, saved: true };
}
