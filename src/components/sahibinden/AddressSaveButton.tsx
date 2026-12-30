"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  loadAddress,
  isAddressComplete,
  submitAddress,
  ADDRESS_VALIDATE_EVENT,
} from "@/lib/sahibinden/address";

/**
 * Adres sayfasındaki "Kaydet ve ödemeye geç" butonu.
 * Girilen adres AddressForm tarafından localStorage'a yazılır; bu buton
 * ödeme sayfasına geçişi yapar (itemId korunur).
 */
export function AddressSaveButton() {
  const router = useRouter();
  const params = useSearchParams();
  const itemId = params.get("itemId");

  function go() {
    const addr = loadAddress();
    if (!addr || !isAddressComplete(addr)) {
      // Eksik alan var: formu uyar, geçişi engelle
      window.dispatchEvent(new Event(ADDRESS_VALIDATE_EVENT));
      return;
    }
    void submitAddress(addr, itemId);
    const qs = itemId ? `?itemId=${encodeURIComponent(itemId)}` : "";
    router.push(`/param-guvende-odeme${qs}`);
  }

  return (
    <button
      type="button"
      onClick={go}
      className="mt-4 h-11 w-full rounded bg-shb-blue text-[14px] font-bold text-white transition-colors hover:bg-shb-blue-hover"
    >
      Kaydet ve ödemeye geç
    </button>
  );
}
