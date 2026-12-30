-- ======================================================================
--  Ürünler tablosu. Supabase > SQL Editor'de çalıştır.
-- ======================================================================

create table if not exists public.products (
  id                         text primary key,            -- URL'deki itemId
  title                      text not null,
  image_url                  text not null default '',
  unit_price                 numeric not null default 0,
  param_guvende_rate         numeric not null default 0.05,
  shipping_fee               numeric not null default 0,
  installment_months         integer not null default 3,
  installment_surcharge_rate numeric not null default 0.0808,
  ships_in_business_days     integer not null default 1,
  description                text not null default '',
  is_active                  boolean not null default true,
  sort_order                 integer not null default 0,
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);

-- updated_at otomatik güncelleme
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

-- RLS: herkes yalnızca AKTİF ürünleri OKUyabilir. Yazma yok (service_role bypass eder).
alter table public.products enable row level security;

drop policy if exists "public read active products" on public.products;
create policy "public read active products"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

-- ======================================================================
--  Online ziyaretçi sayacı (presence). Anonim oturum kalp atışı.
-- ======================================================================
create table if not exists public.presence (
  session_id text primary key,
  path       text,
  last_seen  timestamptz not null default now()
);

create index if not exists presence_last_seen_idx on public.presence (last_seen);

-- RLS açık, policy yok => yalnızca service_role erişir (ping ve sayım sunucudan).
alter table public.presence enable row level security;
alter table public.presence force row level security;
