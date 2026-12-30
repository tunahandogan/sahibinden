"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { deleteAddress } from "@/lib/db/addressRepository";

export async function deleteAddressAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin) return;
  const id = (formData.get("id") as string) ?? "";
  if (!id) return;
  await deleteAddress(id);
  revalidatePath("/admin/adresler");
}
