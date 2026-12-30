// Installment ("Taksit seçenekleri") data captured from the live modal.
// Values are promo-specific per bank group; stored statically here and
// ready to be served per-order from a real backend later.

export interface InstallmentPlan {
  /** "Tek çekim", "3 Taksit", ... */
  label: string;
  /** Amount per installment; omitted for single payment. */
  perInstallment?: number;
  /** Total paid under this plan. */
  total: number;
  /** Marks the cheapest installment row ("En düşük taksit"). */
  lowest?: boolean;
}

export interface BankGroup {
  /** Logo file under /sites/sahibinden/banks/. */
  logo: string;
  /** Comma-separated bank/card names shown under the card. */
  names: string;
  plans: InstallmentPlan[];
}

/** Banka/kart grupları (logo + isimler); planlar ürüne göre eklenir. */
const BANK_GROUP_META: Omit<BankGroup, "plans">[] = [
  { logo: "axess", names: "Akbank Axess, Odeabank Axess" },
  {
    logo: "maximum",
    names:
      "Türkiye İş Bankası Maximum, Fibabanka Kredi Kartları, Denizbank Maximum",
  },
  { logo: "worldcard", names: "Yapı Kredi Worldcard, Vakıfbank Worldcard" },
  { logo: "cardfinans", names: "QNB Kredi Kartı" },
  {
    logo: "bonus",
    names:
      "Garanti Bonus, TEB Bonus, Şekerbank Bonus, Fibabanka Bonus, ICBC Bonus, Türkiye Finans Bonus, Alternatif Bank Bonus, ING Bonus",
  },
  { logo: "paraf", names: "Halkbank Paraf" },
  { logo: "bankkart", names: "Ziraat Bankası Bankkart" },
  { logo: "advantage", names: "HSBC Advantage" },
];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Ürün toplamı + taksit sayısı + vade farkından taksit planını türetir. */
export function computeInstallmentPlans(
  grandTotal: number,
  months: number,
  surchargeRate: number,
): InstallmentPlan[] {
  const plans: InstallmentPlan[] = [{ label: "Tek çekim", total: r2(grandTotal) }];
  if (months >= 2) {
    const total = r2(grandTotal * (1 + surchargeRate));
    plans.push({
      label: `${months} Taksit`,
      perInstallment: r2(total / months),
      total,
      lowest: true,
    });
  }
  return plans;
}

/** Verilen planları tüm banka gruplarına uygular (yakalanan snapshot'ta hepsi aynı). */
export function buildBankGroups(plans: InstallmentPlan[]): BankGroup[] {
  return BANK_GROUP_META.map((m) => ({ ...m, plans }));
}

const DEFAULT_PLANS: InstallmentPlan[] = [
  { label: "Tek çekim", total: 22837.5 },
  { label: "3 Taksit", perInstallment: 8227.59, total: 24682.77, lowest: true },
];

/** Geriye dönük uyum / yedek (ürün planı yoksa). */
export const BANK_GROUPS: BankGroup[] = buildBankGroups(DEFAULT_PLANS);

export const INSTALLMENT_SUBTITLE =
  "Taksit seçenekleri, girdiğiniz karta ve bankalara göre değişiklik göstermektedir.";

export const INSTALLMENT_NOTE =
  "* Bonus Genç, Bonus Flexi ve Flexi kartlara en fazla 3 taksit uygulanabilir.";
