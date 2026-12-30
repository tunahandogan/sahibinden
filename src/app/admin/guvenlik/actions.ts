"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";

export type SecFormState = { ok: boolean; error?: string; done?: string };

function str(fd: FormData, k: string): string {
  return ((fd.get(k) as string) ?? "").trim();
}

export async function changePasswordAction(
  _prev: SecFormState,
  fd: FormData,
): Promise<SecFormState> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Yetkisiz." };

  const current = (fd.get("current") as string) ?? "";
  const next = (fd.get("next") as string) ?? "";
  const next2 = (fd.get("next2") as string) ?? "";

  if (next.length < 8)
    return { ok: false, error: "Yeni şifre en az 8 karakter olmalı." };
  if (next.length > 200) return { ok: false, error: "Şifre çok uzun." };
  if (next !== next2)
    return { ok: false, error: "Yeni şifreler eşleşmiyor." };

  try {
    const supa = getAdminSupabase();
    const { data: row, error } = await supa
      .from("admin_users")
      .select("id, password_hash")
      .eq("id", admin.sub)
      .maybeSingle();
    if (error || !row) return { ok: false, error: "Kullanıcı bulunamadı." };

    const match = await bcrypt.compare(current, row.password_hash as string);
    if (!match) return { ok: false, error: "Mevcut şifre hatalı." };

    const hash = await bcrypt.hash(next, 12);
    const { error: upErr } = await supa
      .from("admin_users")
      .update({ password_hash: hash })
      .eq("id", admin.sub);
    if (upErr) return { ok: false, error: `Güncellenemedi: ${upErr.message}` };
  } catch (e) {
    return { ok: false, error: `Hata: ${(e as Error).message}` };
  }
  return { ok: true, done: "Şifre güncellendi." };
}

export async function addAdminAction(
  _prev: SecFormState,
  fd: FormData,
): Promise<SecFormState> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Yetkisiz." };

  const username = str(fd, "username").toLowerCase();
  const password = (fd.get("password") as string) ?? "";

  if (!/^[a-z0-9_.-]{3,64}$/.test(username))
    return {
      ok: false,
      error: "Kullanıcı adı 3-64 karakter; harf, rakam, . _ - olabilir.",
    };
  if (password.length < 8)
    return { ok: false, error: "Şifre en az 8 karakter olmalı." };
  if (password.length > 200) return { ok: false, error: "Şifre çok uzun." };

  try {
    const supa = getAdminSupabase();
    const { data: existing } = await supa
      .from("admin_users")
      .select("id")
      .eq("username", username)
      .maybeSingle();
    if (existing)
      return { ok: false, error: "Bu kullanıcı adı zaten var." };

    const hash = await bcrypt.hash(password, 12);
    const { error: insErr } = await supa
      .from("admin_users")
      .insert({ username, password_hash: hash });
    if (insErr) return { ok: false, error: `Eklenemedi: ${insErr.message}` };
  } catch (e) {
    return { ok: false, error: `Hata: ${(e as Error).message}` };
  }
  revalidatePath("/admin/guvenlik");
  return { ok: true, done: `"${username}" admin olarak eklendi.` };
}
