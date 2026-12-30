import type { ReactNode } from "react";
import { formatTL } from "@/lib/format";
import { CopyButton } from "./CopyButton";
import type { PaymentSettings } from "@/lib/db/paymentSettings";

function formatIban(iban: string): string {
  return iban.replace(/(.{4})/g, "$1 ").trim();
}

function Row({
  label,
  children,
  copy,
  mono,
  strong,
}: {
  label: string;
  children: ReactNode;
  copy?: string;
  mono?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-shb-border py-2.5 last:border-b-0">
      <div className="min-w-0">
        <div className="text-[12px] text-ink-64">{label}</div>
        <div
          className={`truncate text-[15px] ${mono ? "font-mono tracking-tight" : ""} ${
            strong ? "font-bold text-ink" : "text-ink-80"
          }`}
        >
          {children}
        </div>
      </div>
      {copy && <CopyButton value={copy} />}
    </div>
  );
}

export function IbanPanel({
  iban,
  total,
}: {
  iban: PaymentSettings;
  total: number;
}) {
  const hasIban = iban.iban.trim().length > 0;

  if (!hasIban) {
    return (
      <p className="rounded-lg bg-shb-imgbg px-4 py-3 text-[14px] text-ink-64">
        IBAN bilgisi henüz tanımlanmadı. Yönetim panelinden ekleyebilirsiniz.
      </p>
    );
  }

  return (
    <div>
      <div className="rounded-lg border border-shb-border">
        <div className="px-4">
          <Row label="Alıcı" copy={iban.recipient || undefined}>
            <span>{iban.recipient || "—"}</span>
            {iban.title.trim() && (
              <span className="mt-0.5 block text-[12px] font-normal text-ink-64">
                {iban.title}
              </span>
            )}
          </Row>
          <Row label="IBAN" copy={iban.iban} mono>
            {formatIban(iban.iban)}
          </Row>
          <Row label="Gönderilecek tutar" copy={String(total)} strong>
            {formatTL(total)}
          </Row>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-5 text-ink-64">
        Havale/EFT açıklamasına sipariş bilgilerinizi yazın. Ödemeniz onaylandıktan
        sonra siparişiniz oluşturulur ve ürün kargoya verilir.
      </p>
    </div>
  );
}
