// Ortam değişkenlerini doğrulayan tek kapı. Eksikse net hata verir.
// NEXT_PUBLIC_* dışındaki değerler yalnızca sunucuda (route handler / middleware) okunur.

function required(name: string): string {
  const v = process.env[name];
  if (!v || !v.trim()) {
    throw new Error(
      `Eksik ortam değişkeni: ${name}. .env.local dosyasını doldur (bkz. .env.example).`,
    );
  }
  return v.trim();
}

export function supabaseUrl(): string {
  return required("NEXT_PUBLIC_SUPABASE_URL");
}

export function supabaseAnonKey(): string {
  return required("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

export function supabaseServiceRoleKey(): string {
  return required("SUPABASE_SERVICE_ROLE_KEY");
}

export function sessionSecret(): string {
  const v = required("ADMIN_SESSION_SECRET");
  if (v.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET en az 32 karakter olmalı.");
  }
  return v;
}

// Supabase bağlı mı? (UI'da nazik uyarı göstermek için; gizli değer sızdırmaz)
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() &&
      process.env.ADMIN_SESSION_SECRET?.trim(),
  );
}
