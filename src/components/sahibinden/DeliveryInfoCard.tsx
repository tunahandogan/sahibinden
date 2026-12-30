"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle, CardDivider } from "./Card";
import { Checkbox } from "./Checkbox";
import {
  loadAddress,
  formatAddressLine,
  formatPhoneDisplay,
  type DeliveryAddress,
} from "@/lib/sahibinden/address";

function PinIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      className="mt-0.5 shrink-0 text-shb-blue"
      aria-hidden="true"
    >
      <path
        d="M12 2.5c-3.6 0-6.5 2.9-6.5 6.5 0 4.6 6.5 12 6.5 12s6.5-7.4 6.5-12c0-3.6-2.9-6.5-6.5-6.5z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function DeliveryInfoCard() {
  // Başlangıçta mock yok: gerçek kayıt gelene kadar adres kutusu boş kalır
  const [addr, setAddr] = useState<DeliveryAddress | null>(null);

  useEffect(() => {
    const saved = loadAddress();
    if (saved && saved.addressName.trim() && saved.addressText.trim()) {
      setAddr(saved);
    }
  }, []);

  return (
    <Card>
      <CardTitle className="mb-2">Teslimat bilgileri</CardTitle>
      <CardDivider />

      <p className="mb-2 mt-4 text-[14px] font-bold leading-[18px] text-ink-64">
        Teslimat adresi
      </p>

      {addr && (
        <div className="flex items-start gap-3 rounded border border-shb-border p-4">
          <PinIcon />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold leading-[18px] text-ink-80">
              {addr.addressName}
            </p>
            <p className="mt-1 text-[12px] leading-4 text-ink-64">
              {formatAddressLine(addr)}
            </p>
            <p className="text-[12px] leading-4 text-ink-64">
              {`${addr.firstName} ${addr.lastName}`.trim()}
              {formatPhoneDisplay(addr.phone)
                ? ` +90 ${formatPhoneDisplay(addr.phone)}`
                : ""}
            </p>
          </div>
          <a href="#" className="shrink-0 text-[12px] font-bold text-shb-blue">
            Değiştir
          </a>
        </div>
      )}

      <div className="mt-4">
        <Checkbox
          defaultChecked
          labelClassName="text-[14px] leading-[18px] text-ink-80"
        >
          Fatura adresi ile teslimat adresi aynı.
        </Checkbox>
      </div>
    </Card>
  );
}
