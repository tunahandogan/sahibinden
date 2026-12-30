"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Order } from "@/lib/sahibinden/types";
import { computeSummary } from "@/lib/sahibinden/types";
import { formatTL } from "@/lib/format";
import { MobileAppBar, SectionBand } from "./ui";
import { InstallmentSheet } from "./InstallmentSheet";

const S = {
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
};

const FEATURES = [
  {
    title: "Paranız Güvende",
    desc: "Ödemeniz siz ürünü teslim alıp onayladıktan sonra satıcıya aktarılır.",
    icon: (
      <>
        <path d="M12 3l7 2.5v5.2c0 4.3-2.9 7.9-7 9.3-4.1-1.4-7-5-7-9.3V5.5L12 3z" {...S} />
        <path d="M8.8 12l2.2 2.2L15.4 10" {...S} />
      </>
    ),
  },
  {
    title: "Ücretsiz Kargo",
    desc: "Aldığınız ürün Yurtiçi ya da PTT kargo ile tarafınıza ücretsiz olarak kargolanır.",
    icon: (
      <>
        <path d="M3 6.5h10.5v8H3zM13.5 9h3.2l2.3 2.6v2.9h-5.5z" {...S} />
        <circle cx="7" cy="16.5" r="1.7" {...S} />
        <circle cx="16.5" cy="16.5" r="1.7" {...S} />
      </>
    ),
  },
  {
    title: "Taksit İmkanı",
    desc: "Kredi Kartınıza bağlı olarak taksit seçeneklerinden faydalanabilirsiniz.",
    icon: (
      <>
        <rect x="3" y="5.5" width="18" height="13" rx="2" {...S} />
        <path d="M3 9.5h18M6 14.5h5" {...S} />
      </>
    ),
  },
  {
    title: "Kolay İade",
    desc: "Ürün ilandakinden farklı çıkarsa satıcıya kargolayıp ürün tutarını geri alabilirsiniz.",
    icon: (
      <>
        <path d="M4 7.5l8-4 8 4-8 4-8-4z" {...S} />
        <path d="M4 7.5v9l8 4 8-4v-9M12 11.5v9" {...S} />
      </>
    ),
  },
];

function FeeRow({
  label,
  value,
  info,
}: {
  label: string;
  value: string;
  info?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2 text-[14px]">
      <span className="flex items-center gap-1 text-ink-64">
        {label}
        {info && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-ink-64">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span className="font-bold text-ink-80">{value}</span>
    </div>
  );
}

export function MobileOrderDetail({ order }: { order: Order }) {
  const router = useRouter();
  const { product } = order;
  const [qty, setQty] = useState(order.quantity);
  const [taksitOpen, setTaksitOpen] = useState(false);
  const summary = computeSummary(product.unitPrice, qty, order.summary.shippingFee);

  return (
    <div className="min-h-screen bg-white pb-[88px]">
      <MobileAppBar title="Ürün bilgileri" showBack={false} />

      <SectionBand>Sipariş özeti</SectionBand>

      {/* Ürün */}
      <div className="flex gap-3 px-4 pt-4">
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded border border-shb-border bg-white">
          <img
            src={product.imageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold leading-[18px] text-ink-80">
            {product.title}
          </p>
          <button
            type="button"
            onClick={() => setTaksitOpen(true)}
            className="mt-2 inline-flex items-center gap-1.5 rounded bg-[#e8f1fc] py-1 pl-2 pr-1.5 text-[12px] font-medium text-shb-blue"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M3 9.5h18" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            {product.installmentMonths} aya varan taksit seçenekleri
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Adet + fiyat */}
      <div className="flex items-center justify-between px-4 py-4">
        <div className="inline-flex h-8 items-center rounded border border-shb-border">
          <button
            type="button"
            aria-label="Azalt"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-full w-9 items-center justify-center text-[18px] text-ink-64"
          >
            −
          </button>
          <span className="w-8 text-center text-[14px] text-ink-80">{qty}</span>
          <button
            type="button"
            aria-label="Artır"
            onClick={() => setQty((q) => q + 1)}
            className="flex h-full w-9 items-center justify-center text-[18px] text-ink-64"
          >
            +
          </button>
        </div>
        <span className="text-[14px] font-bold text-ink-80">
          {formatTL(summary.productTotal)}
        </span>
      </div>

      <div className="border-t border-shb-border px-4">
        <FeeRow
          label="S - Param Güvende Hizmet Bedeli"
          value={formatTL(summary.paramGuvendeFee)}
        />
        <FeeRow
          label="Kargo ücreti"
          value={summary.shippingFee > 0 ? formatTL(summary.shippingFee) : "Ücretsiz"}
        />
        <div className="flex items-center justify-between border-t border-shb-border py-3 text-[15px]">
          <span className="font-bold text-ink-80">Toplam tutar</span>
          <span className="font-bold text-shb-blue">
            {formatTL(summary.grandTotal)}
          </span>
        </div>
      </div>

      <p className="px-4 pb-4 text-[12px] leading-[18px] text-ink-64">
        Ürün, satıcı tarafından {product.shipsInBusinessDays} iş gününde kargoya
        verilir.
      </p>

      {/* Kupon */}
      <div className="flex items-center gap-3 border-t border-shb-border px-4 py-4">
        <input
          type="text"
          placeholder="Kupon kodunu girin"
          className="min-w-0 flex-1 border-0 border-b border-shb-border bg-transparent pb-1 text-[14px] text-ink-80 outline-none placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue"
        />
        <button type="button" className="shrink-0 text-[14px] font-bold text-shb-blue">
          Uygula
        </button>
      </div>

      {/* Özellikler */}
      <div className="space-y-5 border-t border-shb-border px-4 py-5">
        {FEATURES.map((f) => (
          <div key={f.title} className="flex gap-3">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              className="mt-0.5 shrink-0 text-shb-green"
              aria-hidden="true"
            >
              {f.icon}
            </svg>
            <div>
              <h3 className="text-[14px] font-bold text-ink-80">{f.title}</h3>
              <p className="mt-0.5 text-[12px] leading-[18px] text-ink-64">
                {f.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Sabit alt buton */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-shb-border bg-white px-4 py-3">
        <button
          type="button"
          onClick={() =>
            router.push(
              `/param-guvende-siparis-detay-adres?itemId=${product.itemId}`,
            )
          }
          className="h-11 w-full rounded-[4px] bg-shb-blue text-[15px] font-bold text-white"
        >
          Ödemeye geç
        </button>
      </div>

      <InstallmentSheet
        open={taksitOpen}
        onClose={() => setTaksitOpen(false)}
        plans={order.installmentPlans}
      />
    </div>
  );
}
