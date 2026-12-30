import type { Order } from "@/lib/sahibinden/types";
import { computeSummary } from "@/lib/sahibinden/types";
import { computeInstallmentPlans } from "@/lib/sahibinden/installments";
import { getPublicSupabase } from "@/lib/supabase/public";
import {
  rowToProduct,
  productToOrder,
  type ProductRow,
} from "@/lib/sahibinden/product-types";

/**
 * Veri erişim katmanı. Artık Supabase'teki `products` tablosunu okur
 * (RLS: yalnızca aktif ürünler). DB erişilemez ya da boşsa, mevcut ürün
 * statik yedek olarak gösterilir; böylece site her durumda çalışır.
 */
export interface OrderRepository {
  getByItemId(itemId: string): Promise<Order | null>;
  list(): Promise<Order[]>;
}

const PRODUCT_COLUMNS =
  "id,title,image_url,unit_price,param_guvende_rate,shipping_fee,installment_months,installment_surcharge_rate,ships_in_business_days,description,is_active,sort_order";

// --- Statik yedek (DB'siz de çalışsın) ---
const FALLBACK_ID = "6b3387f8886b70bfe2da3ddb";
const FALLBACK_UNIT = 21750;

function fallbackOrder(): Order {
  const summary = computeSummary(FALLBACK_UNIT, 1);
  return {
    itemId: FALLBACK_ID,
    quantity: 1,
    product: {
      itemId: FALLBACK_ID,
      title: "YÜKSEK KALİTELİ ATOM JET ÇOK SERİ HATASIZ DOĞRU ÖLÇÜM YAPAR",
      imageUrl: "/sites/sahibinden/product.jpg",
      unitPrice: FALLBACK_UNIT,
      currency: "TRY",
      installmentMonths: 3,
      shipsInBusinessDays: 1,
    },
    summary,
    installmentPlans: computeInstallmentPlans(summary.grandTotal, 3, 0.0808),
  };
}

class SupabaseOrderRepository implements OrderRepository {
  async getByItemId(itemId: string): Promise<Order | null> {
    try {
      const supa = getPublicSupabase();
      const { data, error } = await supa
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("id", itemId)
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      if (!data) return itemId === FALLBACK_ID ? fallbackOrder() : null;
      return productToOrder(rowToProduct(data as ProductRow));
    } catch {
      return itemId === FALLBACK_ID ? fallbackOrder() : null;
    }
  }

  async list(): Promise<Order[]> {
    try {
      const supa = getPublicSupabase();
      const { data, error } = await supa
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      if (!data || data.length === 0) return [fallbackOrder()];
      return (data as ProductRow[]).map((r) => productToOrder(rowToProduct(r)));
    } catch {
      return [fallbackOrder()];
    }
  }
}

export const orderRepository: OrderRepository = new SupabaseOrderRepository();
