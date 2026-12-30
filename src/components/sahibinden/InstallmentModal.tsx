"use client";

import { useEffect } from "react";
import {
  BANK_GROUPS,
  INSTALLMENT_NOTE,
  INSTALLMENT_SUBTITLE,
  buildBankGroups,
  type InstallmentPlan,
} from "@/lib/sahibinden/installments";
import { formatTL } from "@/lib/format";

export function InstallmentModal({
  open,
  onClose,
  plans,
}: {
  open: boolean;
  onClose: () => void;
  plans?: InstallmentPlan[];
}) {
  const groups = plans ? buildBankGroups(plans) : BANK_GROUPS;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Taksit seçenekleri"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-[490px] flex-col overflow-hidden rounded-lg bg-white shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pb-4 pt-5">
          <h2 className="text-[18px] font-bold text-ink-80">
            Taksit seçenekleri
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="-mr-1 flex h-8 w-8 items-center justify-center text-[20px] leading-none text-ink-64 hover:text-ink"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 pb-6">
          <p className="mb-4 text-[14px] leading-5 text-ink-64">
            {INSTALLMENT_SUBTITLE}
          </p>

          <div className="flex flex-col gap-5">
            {groups.map((g) => (
              <div key={g.logo}>
                <div className="rounded-lg border border-shb-border p-4">
                  <div className="flex gap-4">
                    <div className="w-[92px] shrink-0 pt-0.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/sites/sahibinden/banks/${g.logo}.png`}
                        alt={g.names}
                        width={92}
                        height={30}
                        className="h-[30px] w-[92px] object-contain object-left"
                      />
                    </div>
                    <PlanTable plans={g.plans} />
                  </div>
                </div>
                <p className="mt-2 px-1 text-[10px] text-ink-64">{g.names}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[10px] text-ink-64">{INSTALLMENT_NOTE}</p>
        </div>
      </div>
    </div>
  );
}

function PlanTable({ plans }: { plans: InstallmentPlan[] }) {
  return (
    <table className="flex-1 border-collapse text-[13px]">
      <thead>
        <tr className="text-[14px] font-semibold text-ink-80">
          <th className="pb-2 text-left font-semibold">Taksit</th>
          <th className="pb-2 text-right font-semibold">Taksit tutarı</th>
          <th className="pb-2 text-right font-semibold">Toplam tutarı</th>
        </tr>
      </thead>
      <tbody className="text-ink-80">
        {plans.map((p) => (
          <tr key={p.label} className="align-top">
            <td className="py-2 text-left">{p.label}</td>
            <td className="py-2 text-right">
              {p.perInstallment ? (
                <>
                  <span className="font-semibold">
                    {formatTL(p.perInstallment)}
                  </span>
                  {p.lowest && (
                    <span className="mt-0.5 block text-[12px] font-semibold text-shb-blue">
                      En düşük taksit
                    </span>
                  )}
                </>
              ) : null}
            </td>
            <td className="py-2 text-right">{formatTL(p.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
