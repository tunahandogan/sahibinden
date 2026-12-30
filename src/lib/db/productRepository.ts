// Admin tarafı ürün CRUD'u. Service-role ile (RLS bypass). Yalnızca sunucuda.
import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";
import {
  rowToProduct,
  productInputToRow,
  type Product,
  type ProductInput,
  type ProductRow,
} from "@/lib/sahibinden/product-types";

const COLUMNS =
  "id,title,image_url,unit_price,param_guvende_rate,shipping_fee,installment_months,installment_surcharge_rate,ships_in_business_days,description,is_active,sort_order,created_at,updated_at";

export async function listAllProducts(): Promise<Product[]> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("products")
    .select(COLUMNS)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ProductRow[]).map(rowToProduct);
}

export async function getProductById(id: string): Promise<Product | null> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("products")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? rowToProduct(data as ProductRow) : null;
}

export async function productIdExists(id: string): Promise<boolean> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("products")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("products")
    .insert(productInputToRow(input))
    .select(COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return rowToProduct(data as ProductRow);
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<Product> {
  const supa = getAdminSupabase();
  const row = productInputToRow(input);
  // id'yi değiştirmeyelim.
  const { id: _ignore, ...rest } = row;
  void _ignore;
  const { data, error } = await supa
    .from("products")
    .update(rest)
    .eq("id", id)
    .select(COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return rowToProduct(data as ProductRow);
}

export async function deleteProduct(id: string): Promise<void> {
  const supa = getAdminSupabase();
  const { error } = await supa.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
