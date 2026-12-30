// Önceki sayfada (adres ekleme) girilen teslimat adresi, ödeme sayfasına
// localStorage üzerinden taşınır. İleride kullanıcı hesabı/DB'ye bağlanacak seam.
export interface DeliveryAddress {
  addressName: string;
  firstName: string;
  lastName: string;
  phone: string; // yalnızca rakamlar, ör. "5454656556"
  il: string;
  ilce: string;
  mahalle: string;
  addressText: string;
}

export const ADDRESS_STORAGE_KEY = "shb_delivery_address";

export function loadAddress(): DeliveryAddress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADDRESS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DeliveryAddress) : null;
  } catch {
    return null;
  }
}

export function saveAddress(address: DeliveryAddress): void {
  try {
    window.localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(address));
  } catch {
    /* yoksay */
  }
}

export function newRequestId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(bytes, (byte, i) =>
    ([4, 6, 8, 10].includes(i) ? "-" : "") + byte.toString(16).padStart(2, "0")
  ).join("");
}

export function submittedAddressId(itemId: string) {
  try {
    const link = JSON.parse(sessionStorage.getItem("shb_order_address") || "null");
    return link && (!link.itemId || link.itemId === itemId) ? link.id : null;
  } catch {
    return null;
  }
}

/**
 * Onaylanıp tamamlanan adresi sunucuya kaydeder (admin panelde görünür).
 * Sayfa geçişini engellememek için hatayı yutar, keepalive ile gönderir.
 */
export async function submitAddress(
  a: DeliveryAddress,
  itemId: string | null,
): Promise<void> {
  let sessionId = "";
  const id = newRequestId();
  try {
    window.sessionStorage.setItem("shb_order_address", JSON.stringify({ id, itemId }));
    sessionId = window.sessionStorage.getItem("shb_sid") ?? "";
  } catch {
    /* yoksay */
  }
  try {
    await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...a, id, itemId: itemId ?? "", sessionId }),
      keepalive: true,
    });
  } catch {
    /* yoksay */
  }
}

/** "5454656556" -> "(545) 465 6556" */
export function formatPhoneDisplay(digits: string): string {
  const d = (digits || "").replace(/\D/g, "").slice(0, 10);
  if (!d) return "";
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 10);
  let out = p1 ? `(${p1})` : "";
  if (p2) out += ` ${p2}`;
  if (p3) out += ` ${p3}`;
  return out.trim();
}

export type AddressField =
  | "addressName"
  | "firstName"
  | "lastName"
  | "phone"
  | "il"
  | "ilce"
  | "mahalle"
  | "addressText";

/** Boş/eksik zorunlu alanların listesi. Telefon tam 10 hane olmalı. */
export function addressErrors(a: DeliveryAddress): AddressField[] {
  const e: AddressField[] = [];
  if (!a.addressName.trim()) e.push("addressName");
  if (!a.firstName.trim()) e.push("firstName");
  if (!a.lastName.trim()) e.push("lastName");
  if ((a.phone || "").replace(/\D/g, "").length !== 10) e.push("phone");
  if (!a.il.trim()) e.push("il");
  if (!a.ilce.trim()) e.push("ilce");
  if (!a.mahalle.trim()) e.push("mahalle");
  if (!a.addressText.trim()) e.push("addressText");
  return e;
}

export function isAddressComplete(a: DeliveryAddress): boolean {
  return addressErrors(a).length === 0;
}

/** Event adı: "Kaydet" tıklanıp eksik alan varsa form bunu dinleyip hata gösterir. */
export const ADDRESS_VALIDATE_EVENT = "shb:address-validate";

/** Teslimat kartındaki adres satırı: "<adres> <mahalle> <ilçe>, <il>" */
export function formatAddressLine(a: DeliveryAddress): string {
  const parts = [a.addressText, a.mahalle, a.ilce].filter(Boolean).join(" ");
  return a.il ? `${parts}, ${a.il}` : parts;
}
