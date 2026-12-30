import type { DeliveryAddress } from "./address";
import type { DeliveryPreview } from "./deliveryPreview";

function mask(value?: string) {
  const initial = value?.trim().charAt(0);
  return initial ? initial.toLocaleUpperCase("tr-TR") + "***" : "";
}

export function createDeliveryPreview(
  address?: DeliveryAddress | DeliveryPreview | null,
): DeliveryPreview | null {
  if (!address || typeof address !== "object") return null;
  const phone = address.phone
  if ("recipient" in address) {
    return {
      recipient: address.recipient,
      phone,
      neighborhood: address.neighborhood,
      street: address.street,
      location: address.location,
    };
  }
  return {
    recipient: [address.firstName,address.lastName].filter(Boolean).join(" "),
    phone,
    neighborhood: address.mahalle,
    street: address.addressText,
    location: [address.ilce, address.il].filter(Boolean).join(" / "),
  };
}
