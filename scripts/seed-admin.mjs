// Admin kullanıcıyı Supabase'e ekler/günceller.
// Çalıştır:  npm run seed:admin
// (node --env-file=.env.local ile env okunur; parola düz metin DEĞİL, bcrypt hash gider.)
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const username = process.env.ADMIN_USERNAME;
const passwordHash = process.env.ADMIN_PASSWORD_HASH;

if (!url || !key || !username || !passwordHash) {
  console.error(
    "Eksik env. Gerekli: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_USERNAME, ADMIN_PASSWORD_HASH (.env.local).",
  );
  process.exit(1);
}
if (!/^\$2[aby]\$/.test(passwordHash)) {
  console.error("ADMIN_PASSWORD_HASH bir bcrypt hash gibi görünmüyor.");
  process.exit(1);
}

const supa = createClient(url, key, { auth: { persistSession: false } });

const { data, error } = await supa
  .from("admin_users")
  .upsert(
    {
      username,
      password_hash: passwordHash,
      failed_attempts: 0,
      locked_until: null,
    },
    { onConflict: "username" },
  )
  .select("id, username")
  .single();

if (error) {
  console.error("Seed hatası:", error.message);
  process.exit(1);
}
console.log(`✓ Admin kullanıcı hazır: ${data.username} (id: ${data.id})`);
