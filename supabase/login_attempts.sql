-- ======================================================================
--  Giriş denemesi logu (admin güvenlik sayfasında gösterilir).
--  Supabase > SQL Editor'de çalıştır.
-- ======================================================================

create table if not exists public.login_attempts (
  id          uuid primary key default gen_random_uuid(),
  username    text not null default '',
  ip          text not null default '',
  success     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists login_attempts_created_idx
  on public.login_attempts (created_at desc);

-- RLS: tamamen kilitli. Yalnızca service_role (sunucu) yazar/okur.
alter table public.login_attempts enable row level security;
