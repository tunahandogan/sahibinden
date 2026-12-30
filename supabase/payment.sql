-- ======================================================================
--  Ödeme ayarları (IBAN). Supabase > SQL Editor'de çalıştır.
-- ======================================================================

-- updated_at tetikleyici fonksiyonu (products.sql'de de var; idempotent).
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table if not exists public.payment_settings (
  id             text primary key default 'default',
  iban_recipient text not null default '',
  iban_number    text not null default '',
  updated_at     timestamptz not null default now()
);

-- Ünvan alanı (alıcı adının altında gösterilir). Tabloyu önceden oluşturduysan
-- bu satır eksik kolonu ekler; tekrar çalıştırmak güvenli.
alter table public.payment_settings
  add column if not exists recipient_title text not null default '';

drop trigger if exists payment_settings_touch on public.payment_settings;
create trigger payment_settings_touch
  before update on public.payment_settings
  for each row execute function public.touch_updated_at();

-- Tek satır (default). Admin panelden alıcı adı + IBAN düzenlenir.
insert into public.payment_settings (id, iban_recipient, iban_number)
values ('default', '', '')
on conflict (id) do nothing;

-- RLS: herkes okuyabilir (ödeme sayfasında gösterilir), yazma service_role'da.
alter table public.payment_settings enable row level security;

drop policy if exists "public read payment settings" on public.payment_settings;
create policy "public read payment settings"
  on public.payment_settings for select
  to anon, authenticated
  using (true);
