// Domain types for the sahibinden "Param Güvende" order flow.
// Prices are stored as plain numbers in TRY (e.g. 21750.00) and formatted
// for display with the Turkish locale.

import type { InstallmentPlan } from "./installments";

export type Currency = "TRY";

export interface OrderProduct {
  itemId: string;
  title: string;
  /** Path served by the app (public/) or a remote URL. */
  imageUrl: string;
  unitPrice: number;
  currency: Currency;
  /** Max installment months advertised on the card (e.g. 3). */
  installmentMonths: number;
  /** "satıcı tarafından N iş gününde kargoya verilir" */
  shipsInBusinessDays: number;
}

export interface OrderSummary {
  productTotal: number;
  /** "S - Param Güvende hizmet bedeli" */
  paramGuvendeFee: number;
  /** 0 means "Ücretsiz". */
  shippingFee: number;
  grandTotal: number;
}

export interface Order {
  itemId: string;
  product: OrderProduct;
  quantity: number;
  summary: OrderSummary;
  /** Bu siparişin taksit planı (ürün fiyatından türetilir). */
  installmentPlans: InstallmentPlan[];
}

/** Rate used to derive the Param Güvende service fee (5% in the captured order). */
export const PARAM_GUVENDE_RATE = 0.05;

export function computeSummary(
  unitPrice: number,
  quantity: number,
  shippingFee = 0,
  rate: number = PARAM_GUVENDE_RATE,
): OrderSummary {
  const productTotal = Math.round(unitPrice * quantity * 100) / 100;
  const paramGuvendeFee = Math.round(productTotal * rate * 100) / 100;
  const grandTotal =
    Math.round((productTotal + paramGuvendeFee + shippingFee) * 100) / 100;
  return { productTotal, paramGuvendeFee, shippingFee, grandTotal };
}
