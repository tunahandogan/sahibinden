"use client";

import { formatTL } from "@/lib/format";
import {
  BANK_GROUPS,
  INSTALLMENT_SUBTITLE,
  INSTALLMENT_NOTE,
  buildBankGroups,
  type InstallmentPlan,
} from "@/lib/sahibinden/installments";
import { BottomSheet } from "./BottomSheet";

/** Mobil "Taksit seçenekleri" bottom-sheet (ödeme + ürün bilgileri ortak). */
export function InstallmentSheet({
  open,
  onClose,
  plans,
}: {
  open: boolean;
  onClose: () => void;
  plans?: InstallmentPlan[];
}) {
  const groups = plans ? buildBankGroups(plans) : BANK_GROUPS;
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Taksit seçenekleri"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-11 w-full rounded-[4px] bg-shb-blue text-[15px] font-bold text-white"
        >
          Kapat
        </button>
      }
    >
      <p className="mb-4 text-[13px] leading-5 text-ink-64">
        {INSTALLMENT_SUBTITLE}
      </p>
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.logo} className="rounded-card border border-shb-border p-3">
            <div className="mb-2 flex items-center gap-3">
              <img
                src={`/sites/sahibinden/banks/${g.logo}.png`}
                alt=""
                className="h-7 w-20 object-contain object-left"
              />
            </div>
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-ink-64">
                  <th className="pb-1 text-left font-normal">Taksit</th>
                  <th className="pb-1 text-right font-normal">Taksit tutarı</th>
                  <th className="pb-1 text-right font-normal">Toplam tutarı</th>
                </tr>
              </thead>
              <tbody>
                {g.plans.map((p) => (
                  <tr key={p.label} className="align-top">
                    <td className="py-1 text-ink-80">{p.label}</td>
                    <td className="py-1 text-right font-bold text-ink-80">
                      {p.perInstallment ? formatTL(p.perInstallment) : ""}
                      {p.lowest && (
                        <span className="block text-[11px] font-normal text-shb-blue">
                          En düşük taksit
                        </span>
                      )}
                    </td>
                    <td className="py-1 text-right text-ink-80">
                      {formatTL(p.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 border-t border-shb-border pt-2 text-[11px] text-ink-64">
              {g.names}
            </p>
          </div>
        ))}
        <p className="text-[11px] text-ink-64">{INSTALLMENT_NOTE}</p>
      </div>
    </BottomSheet>
  );
}
