"use client";

import { useState } from "react";
import { Card, CardTitle, CardDivider } from "./Card";
import { CardPaymentForm } from "./CardPaymentForm";
import { IbanPanel } from "./IbanPanel";
import type { InstallmentPlan } from "@/lib/sahibinden/installments";
import type { PaymentSettings } from "@/lib/db/paymentSettings";

type Method = "iban" | "card";

function MethodTab({
  active,
  onClick,
  title,
  subtitle,
}: {
  active: boolean;
  onClick?: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col items-start rounded-lg border px-4 py-3 text-left transition ${
        active
          ? "border-shb-blue bg-shb-blue/5 ring-1 ring-shb-blue"
          : "border-shb-border bg-white enabled:hover:border-ink-64/40 disabled:cursor-default disabled:opacity-50"
      }`}
    >
      <span className="flex items-center gap-2 text-[15px] font-semibold text-ink">
        <span
          className={`grid h-4 w-4 place-items-center rounded-full border ${
            active ? "border-shb-blue" : "border-shb-border"
          }`}
        >
          {active && <span className="h-2 w-2 rounded-full bg-shb-blue" />}
        </span>
        {title}
      </span>
      <span className="mt-0.5 pl-6 text-[12px] text-ink-64">{subtitle}</span>
    </button>
  );
}

export function PaymentMethods({
  iban,
  plans,
  total,
}: {
  iban: PaymentSettings;
  plans?: InstallmentPlan[];
  total: number;
}) {
  const [method, setMethod] = useState<Method>("iban");

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle className="mb-3">Ödeme yöntemi</CardTitle>
        <CardDivider />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <MethodTab
            active={method === "iban"}
            onClick={() => setMethod("iban")}
            title="Havale / EFT"
            subtitle="IBAN ile öde"
          />
          <MethodTab
            active={false}
            title="Kredi Kartı"
            subtitle="Kullanılamıyor"
          />
        </div>
      </Card>

      {method === "iban" ? (
        <Card>
          <CardTitle className="mb-3">Havale / EFT (IBAN)</CardTitle>
          <CardDivider />
          <div className="mt-4">
            <IbanPanel iban={iban} total={total} />
          </div>
        </Card>
      ) : (
        <CardPaymentForm plans={plans} />
      )}
    </div>
  );
}
