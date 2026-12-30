// Mevcut (mock) ürünü DB'ye ekler/günceller. Çalıştır: npm run seed:products
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error(
    "Eksik env: NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli (.env.local).",
  );
  process.exit(1);
}

const supa = createClient(url, key, { auth: { persistSession: false } });

const product = {
  id: "6b3387f8886b70bfe2da3ddb",
  title: "YÜKSEK KALİTELİ ATOM JET ÇOK SERİ HATASIZ DOĞRU ÖLÇÜM YAPAR",
  image_url: "/sites/sahibinden/product.jpg",
  unit_price: 21750,
  param_guvende_rate: 0.05,
  shipping_fee: 0,
  installment_months: 3,
  installment_surcharge_rate: 0.0808,
  ships_in_business_days: 1,
  description: "",
  is_active: true,
  sort_order: 0,
};

const { data, error } = await supa
  .from("products")
  .upsert(product, { onConflict: "id" })
  .select("id, title")
  .single();

if (error) {
  console.error("Seed hatası:", error.message);
  process.exit(1);
}
console.log(`✓ Ürün hazır: ${data.title} (${data.id})`);
