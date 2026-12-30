// product-images bucket'ını (public) oluşturur. Çalıştır: npm run setup:storage
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Eksik env: NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli.");
  process.exit(1);
}

const supa = createClient(url, key, { auth: { persistSession: false } });
const BUCKET = "product-images";

const { data: buckets, error: listErr } = await supa.storage.listBuckets();
if (listErr) {
  console.error("Bucket listelenemedi:", listErr.message);
  process.exit(1);
}

if (buckets.some((b) => b.name === BUCKET)) {
  console.log(`✓ Bucket zaten var: ${BUCKET}`);
  process.exit(0);
}

const { error } = await supa.storage.createBucket(BUCKET, {
  public: true,
  fileSizeLimit: "5MB",
  allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
});
if (error) {
  console.error("Bucket oluşturulamadı:", error.message);
  process.exit(1);
}
console.log(`✓ Bucket oluşturuldu (public): ${BUCKET}`);
