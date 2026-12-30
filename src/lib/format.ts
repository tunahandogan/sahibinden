const tl = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 21750 -> "21.750,00 TL" */
export function formatTL(amount: number): string {
  return `${tl.format(amount)} TL`;
}
