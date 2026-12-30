"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Order } from "@/lib/sahibinden/types";
import { computeSummary } from "@/lib/sahibinden/types";
import { formatTL } from "@/lib/format";
import { Card, CardTitle, CardDivider } from "./Card";
import { Icon, type IconName } from "./Icon";
import { InstallmentModal } from "./InstallmentModal";

const PARAM_FEATURES: {
  icon: IconName;
  title: string;
  desc: string;
}[] = [
  {
    icon: "param_guvende_line",
    title: "Paranız güvende",
    desc: "Ürünü teslim alıp onayladığınızda para satıcıya aktarılır.",
  },
  {
    icon: "shipping_line",
    title: "Ücretsiz kargo",
    desc: "Ürününüz Yurtiçi veya PTT Kargo ile adresinize ücretsiz gönderilir.",
  },
  {
    icon: "credit_card_check_line",
    title: "Taksit fırsatı",
    desc: "Farklı kredi kartlarına özel taksit fırsatları ile satın alın.",
  },
  {
    icon: "package_line",
    title: "Kolay İade",
    desc: "Anlaşmalı kargo ile ürününüzü ücretsiz iade edin.",
  },
];

export function OrderDetail({ order }: { order: Order }) {
  const router = useRouter();
  const { product } = order;
  const [quantity, setQuantity] = useState(order.quantity);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [installmentOpen, setInstallmentOpen] = useState(false);

  const summary = useMemo(
    () => computeSummary(product.unitPrice, quantity, order.summary.shippingFee),
    [product.unitPrice, quantity, order.summary.shippingFee],
  );

  return (
    <div className="flex flex-col items-start gap-4 min-[980px]:flex-row">
      {/* Left column */}
      <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
        {/* Product card */}
        <Card>
          <CardTitle className="mb-2">Ürün bilgileri</CardTitle>
          <CardDivider />

          <div className="mt-6 flex gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden bg-shb-imgbg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.imageUrl}
                alt={product.title}
                className="block h-[72px] w-24 object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-[10px] mt-0.5 text-[14px] leading-[18px] text-ink-80">
                {product.title}
              </p>

              <button
                type="button"
                onClick={() => setInstallmentOpen(true)}
                className="mb-[14px] flex w-fit items-center gap-1 rounded bg-[#edf6fe] p-1 text-[12px] font-bold text-shb-blue"
              >
                <Icon name="credit_card_check_solid" size={16} />
                {product.installmentMonths} aya varan taksit seçenekleri
                <Icon name="chevron_right" size={16} />
              </button>

              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex h-8 items-center overflow-hidden rounded border border-shb-border">
                  <button
                    type="button"
                    aria-label="Azalt"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-[30px] w-8 items-center justify-center text-ink-80 disabled:text-shb-border"
                  >
                    <Icon name="minus" size={13} />
                  </button>
                  <span className="min-w-[26px] text-center text-[14px] text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Arttır"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-[30px] w-8 items-center justify-center text-ink-80"
                  >
                    <Icon name="plus" size={13} />
                  </button>
                </div>
                <span className="text-[16px] font-bold text-ink">
                  {formatTL(product.unitPrice * quantity)}
                </span>
              </div>
            </div>
          </div>

          <hr className="mb-4 mt-5 border-0 border-t border-shb-border" />

          <div className="flex items-center gap-2 text-[12px] text-ink-64">
            <Icon name="shipping_line" size={16} className="shrink-0" />
            Ürün, satıcı tarafından {product.shipsInBusinessDays} iş gününde
            kargoya verilir.
          </div>
        </Card>

        {/* Param Güvende card */}
        <Card>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14px] text-ink-80">
              <b className="font-normal text-shb-teal">S – Param Güvende</b> ile
              alışveriş daha kolay
            </span>
            <button
              type="button"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12px] font-bold text-shb-blue"
            >
              Detaylar
              <Icon name={detailsOpen ? "arrow_up" : "arrow_down"} size={12} />
            </button>
          </div>

          <div className="mt-[14px] flex flex-wrap gap-x-[18px] gap-y-2.5">
            {PARAM_FEATURES.map((f) => (
              <span
                key={f.title}
                className="inline-flex items-center gap-1.5 text-[12px] text-ink-64"
              >
                <Icon name={f.icon} size={15} className="text-shb-teal" />
                {f.title}
              </span>
            ))}
          </div>

          {detailsOpen && (
            <div className="mt-[22px]">
              {PARAM_FEATURES.map((f) => (
                <div key={f.title} className="flex gap-[14px] pb-[14px] pt-2">
                  <Icon
                    name={f.icon}
                    size={24}
                    className="shrink-0 text-shb-teal"
                  />
                  <div>
                    <div className="mb-1 mt-px text-[14px] font-bold text-ink-80">
                      {f.title}
                    </div>
                    <div className="text-[12px] leading-4 text-ink-64">
                      {f.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Right column */}
      <div className="flex w-full flex-col gap-4 min-[980px]:w-[304px] min-[980px]:shrink-0">
        {/* Summary card */}
        <Card>
          <CardTitle className="mb-2">Sipariş özeti</CardTitle>
          <CardDivider />

          <div className="mt-4 space-y-2">
            <SummaryRow
              label="Ürün bedeli"
              value={formatTL(summary.productTotal)}
            />
            <SummaryRow
              label="S - Param Güvende hizmet bedeli"
              value={formatTL(summary.paramGuvendeFee)}
            />
            <SummaryRow
              label="Kargo ücreti"
              value={
                summary.shippingFee > 0
                  ? formatTL(summary.shippingFee)
                  : "Ücretsiz"
              }
            />
          </div>

          <CardDivider className="mt-4" />

          <div className="mb-4 mt-[17px] flex items-baseline justify-between">
            <span className="text-[16px] font-bold leading-5 text-ink-80">
              Toplam tutar
            </span>
            <span className="text-[16px] font-bold leading-5 text-shb-blue">
              {formatTL(summary.grandTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push(
                `/param-guvende-siparis-detay-adres?itemId=${product.itemId}`,
              )
            }
            className="h-11 w-full rounded bg-shb-blue text-[14px] font-bold text-white transition-colors hover:bg-shb-blue-hover"
          >
            Ödemeye geç
          </button>
        </Card>

        {/* Coupon card */}
        <Card>
          <CardTitle>Kupon kodu</CardTitle>
          <div className="flex h-11 items-center rounded border border-shb-border pl-3 pr-1">
            <input
              type="text"
              placeholder="Kupon kodunu girin"
              aria-label="Kupon kodu"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-ink-64"
            />
            <button
              type="button"
              className="px-2.5 py-2 text-[12px] text-ink"
            >
              Uygula
            </button>
          </div>
        </Card>
      </div>

      <InstallmentModal
        open={installmentOpen}
        onClose={() => setInstallmentOpen(false)}
        plans={order.installmentPlans}
      />
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-[12px] leading-4 text-ink-80">
      <span className="max-w-[140px]">{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}
