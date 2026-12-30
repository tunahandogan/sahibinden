import type { Order } from "@/lib/sahibinden/types";
import { computeSummary } from "@/lib/sahibinden/types";
import { formatTL } from "@/lib/format";
import { Card, CardTitle, CardDivider } from "./Card";
import { AddressSaveButton } from "./AddressSaveButton";

const KVKK_HREF =
  "https://www.sahibinden.com/sozlesmeler/kisisel-verilerin-korunmasi-ve-islenmesi-hakkinda-bilgilendirme-58";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-[12px] leading-4 text-ink-80">
      <span className="max-w-[140px]">{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}

export function AddressSummaryCard({ order }: { order: Order }) {
  const { product } = order;
  const summary = computeSummary(
    product.unitPrice,
    order.quantity,
    order.summary.shippingFee,
  );

  return (
    <Card>
      <CardTitle className="mb-2">Sipariş özeti</CardTitle>
      <CardDivider />

      {/* Product */}
      <div className="mt-5 flex gap-4">
        <div className="flex h-[60px] w-20 shrink-0 items-center justify-center overflow-hidden bg-shb-imgbg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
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

      <CardDivider className="mt-4" />

      <p className="mt-[17px] text-[12px] leading-4 text-ink">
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

      <AddressSaveButton />
    </Card>
  );
}
