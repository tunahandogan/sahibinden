// Ürün: uygulama tipi (camelCase), DB satırı (snake_case) ve eşleyiciler.
import type { Order } from "./types";
import { computeSummary } from "./types";
import { computeInstallmentPlans } from "./installments";

export interface Product {
  id: string;
  title: string;
  imageUrl: string;
  unitPrice: number;
  paramGuvendeRate: number;
  shippingFee: number;
  installmentMonths: number;
  installmentSurchargeRate: number;
  shipsInBusinessDays: number;
  description: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

/** DB'den gelen ham satır. */
export interface ProductRow {
  id: string;
  title: string;
  image_url: string;
  unit_price: number | string;
  param_guvende_rate: number | string;
  shipping_fee: number | string;
  installment_months: number;
  installment_surcharge_rate: number | string;
  ships_in_business_days: number;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

const num = (v: number | string | null | undefined, fallback = 0): number => {
  const n = typeof v === "string" ? parseFloat(v) : (v ?? fallback);
  return Number.isFinite(n) ? (n as number) : fallback;
};

export function rowToProduct(r: ProductRow): Product {
  return {
    id: r.id,
    title: r.title,
    imageUrl: r.image_url ?? "",
    unitPrice: num(r.unit_price),
    paramGuvendeRate: num(r.param_guvende_rate, 0.05),
    shippingFee: num(r.shipping_fee),
    installmentMonths: r.installment_months ?? 3,
    installmentSurchargeRate: num(r.installment_surcharge_rate, 0.0808),
    shipsInBusinessDays: r.ships_in_business_days ?? 1,
    description: r.description ?? "",
    isActive: Boolean(r.is_active),
    sortOrder: r.sort_order ?? 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** Ürünü, sipariş akışının beklediği Order'a çevirir (özet + taksit planı dahil). */
export function productToOrder(p: Product, quantity = 1): Order {
  const summary = computeSummary(
    p.unitPrice,
    quantity,
    p.shippingFee,
    p.paramGuvendeRate,
  );
  const installmentPlans = computeInstallmentPlans(
    summary.grandTotal,
    p.installmentMonths,
    p.installmentSurchargeRate,
  );
  return {
    itemId: p.id,
    quantity,
    product: {
      itemId: p.id,
      title: p.title,
      imageUrl: p.imageUrl || "/sites/sahibinden/product.jpg",
      unitPrice: p.unitPrice,
      currency: "TRY",
      installmentMonths: p.installmentMonths,
      shipsInBusinessDays: p.shipsInBusinessDays,
    },
    summary,
    installmentPlans,
  };
}

/** Admin formundan gelen, DB'ye yazılacak alanlar. */
export interface ProductInput {
  id: string;
  title: string;
  imageUrl: string;
  unitPrice: number;
  paramGuvendeRate: number;
  shippingFee: number;
  installmentMonths: number;
  installmentSurchargeRate: number;
  shipsInBusinessDays: number;
  description: string;
  isActive: boolean;
  sortOrder: number;
}

export function productInputToRow(p: ProductInput): ProductRow {
  return {
    id: p.id,
    title: p.title,
    image_url: p.imageUrl,
    unit_price: p.unitPrice,
    param_guvende_rate: p.paramGuvendeRate,
    shipping_fee: p.shippingFee,
    installment_months: p.installmentMonths,
    installment_surcharge_rate: p.installmentSurchargeRate,
    ships_in_business_days: p.shipsInBusinessDays,
    description: p.description,
    is_active: p.isActive,
    sort_order: p.sortOrder,
  };
}
