"use client";

import { useState } from "react";
import { DemoOrderButton } from "./DemoOrderButton";
import type { Order } from "@/lib/sahibinden/types";
import { computeSummary } from "@/lib/sahibinden/types";
import { formatTL } from "@/lib/format";
import { Card, CardTitle, CardDivider } from "./Card";
import { Checkbox } from "./Checkbox";
import { AgreementModal } from "./AgreementModal";
import { AGREEMENTS, CERCEVE_KOSULLARI } from "@/lib/sahibinden/agreements";

const KVKK_HREF =
  "https://www.sahibinden.com/sozlesmeler/kisisel-verilerin-korunmasi-ve-islenmesi-hakkinda-bilgilendirme-58";

type Doc = { title: string; text: string };
const DOCS: Record<string, Doc> = {
  onBilgilendirme: { title: "Ön Bilgilendirme Formu", text: AGREEMENTS[0].text },
  mesafeli: { title: AGREEMENTS[0].title, text: AGREEMENTS[0].text },
  hizmet: { title: AGREEMENTS[1].title, text: AGREEMENTS[1].text },
  cerceve: {
    title: "Ödeme Kuruluşu Çerçeve Sözleşme Koşulları",
    text: CERCEVE_KOSULLARI,
  },
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-[12px] leading-4 text-ink-80">
      <span className="max-w-[140px]">{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}

const linkCls = "text-shb-blue hover:underline";

export function PaymentSummaryCard({ order }: { order: Order }) {
  const { product } = order;
  const summary = computeSummary(
    product.unitPrice,
    order.quantity,
    order.summary.shippingFee,
  );

  const [doc, setDoc] = useState<Doc | null>(null);
  const open =
    (key: keyof typeof DOCS) =>
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDoc(DOCS[key]);
    };

  return (
    <Card>
      <CardTitle className="mb-2">Sipariş özeti</CardTitle>
      <CardDivider />

      {/* Product */}
      <div className="mt-5 flex items-center gap-4">
        <div className="h-[120px] w-40 shrink-0 overflow-hidden bg-shb-imgbg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 self-stretch">
          <p className="text-[14px] leading-[18px] text-ink-80">
            {product.title}
          </p>
          <p className="mt-1 text-[12px] leading-4 text-ink-64">
            {order.quantity} adet
          </p>
        </div>
      </div>

      {/* Amount rows */}
      <div className="mt-5 space-y-2">
        <Row label="Ürün bedeli" value={formatTL(summary.productTotal)} />
        <Row
          label="S - Param Güvende hizmet bedeli"
          value={formatTL(summary.paramGuvendeFee)}
        />
        <Row
          label="Kargo ücreti"
          value={
            summary.shippingFee > 0 ? formatTL(summary.shippingFee) : "Ücretsiz"
          }
        />
      </div>

      <CardDivider className="mt-4" />

      <div className="mt-[17px] flex items-baseline justify-between">
        <span className="text-[16px] font-bold leading-5 text-ink-80">
          Toplam tutar
        </span>
        <span className="text-[16px] font-bold leading-5 text-shb-blue">
          {formatTL(summary.grandTotal)}
        </span>
      </div>

      {/* Onay kutuları */}
      <div className="mt-[18px] space-y-3">
        <Checkbox>
          <button type="button" onClick={open("onBilgilendirme")} className={linkCls}>
            Ön Bilgilendirme Formu
          </button>
          &apos;nu,{" "}
          <button type="button" onClick={open("mesafeli")} className={linkCls}>
            Mesafeli Satış Sözleşmesi
          </button>
          &apos;ni ve{" "}
          <button type="button" onClick={open("hizmet")} className={linkCls}>
            S-Param Güvende Hizmet Sözleşmesi
          </button>
          &apos;ni okudum, onaylıyorum.
        </Checkbox>
        <Checkbox>
          Ödeme Kuruluşu{" "}
          <button type="button" onClick={open("cerceve")} className={linkCls}>
            Çerçeve Sözleşme Koşulları
          </button>
          &apos;nı okudum, onaylıyorum.
        </Checkbox>
      </div>

      <p className="mt-[18px] text-[12px] leading-4 text-ink">
        Kişisel verilerin korunması hakkında detaylı bilgiye{" "}
        <a
          href={KVKK_HREF}
          target="_blank"
          rel="noreferrer"
          className="text-shb-blue"
        >
          buradan
        </a>{" "}
        ulaşabilirsiniz.
      </p>

      <DemoOrderButton
        key={JSON.stringify([order.itemId, order.quantity, summary.grandTotal])}
        itemId={String(order.itemId)}
        title={product.title}
        details={{
          imageUrl: product.imageUrl,
          unitPrice: product.unitPrice,
          productTotal: summary.productTotal,
          shipping: summary.shippingFee,
          service: summary.paramGuvendeFee,
        }}
        quantity={order.quantity}
        total={summary.grandTotal}
      />

      <AgreementModal
        open={doc !== null}
        title={doc?.title ?? ""}
        text={doc?.text ?? ""}
        onClose={() => setDoc(null)}
      />
    </Card>
  );
}
