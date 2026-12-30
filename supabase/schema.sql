-- ======================================================================
--  Sahibinden klon — Admin şeması
--  Supabase > SQL Editor'de çalıştır.
-- ======================================================================

-- Admin kullanıcıları. Parola yalnızca bcrypt hash olarak tutulur.
create table if not exists public.admin_users (
  id              uuid primary key default gen_random_uuid(),
  username        text not null unique,
  password_hash   text not null,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  last_login_at   timestamptz,
  created_at      timestamptz not null default now()
);

-- RLS: tabloyu kilitle. Hiçbir policy yok => anon/authenticated erişemez.
-- Yalnızca service_role (sunucu tarafı) RLS'yi bypass ederek okur/yazar.
alter table public.admin_users enable row level security;
alter table public.admin_users force row level security;

-- Güvenlik notu:
--  * anon ve NEXT_PUBLIC_SUPABASE_ANON_KEY ile bu tabloya erişilemez.
--  * Giriş doğrulaması yalnızca /api/admin/login (service_role) üzerinden yapılır.
--  * Parola düz metin hiçbir yerde saklanmaz; yalnızca password_hash (bcrypt, cost 12).
