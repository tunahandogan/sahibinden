import "server-only";
import { getAdminSupabase } from "@/lib/supabase/admin";

export interface AddressRow {
  id: string;
  address_name: string;
  first_name: string;
  last_name: string;
  phone: string;
  il: string;
  ilce: string;
  mahalle: string;
  address_text: string;
  item_id: string;
  session_id: string;
  created_at: string;
}

export async function countAddresses(): Promise<number> {
  const supa = getAdminSupabase();
  const { count, error } = await supa
    .from("addresses")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function deleteAddress(id: string): Promise<void> {
  const supa = getAdminSupabase();
  const { error } = await supa.from("addresses").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listAddresses(limit = 300): Promise<AddressRow[]> {
  const supa = getAdminSupabase();
  const { data, error } = await supa
    .from("addresses")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as AddressRow[];
}
