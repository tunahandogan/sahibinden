-- ======================================================================
--  Site ayarları (başlık, logo, iletişim, bakım modu).
--  Supabase > SQL Editor'de çalıştır.
-- ======================================================================

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table if not exists public.site_settings (
  id             text primary key default 'default',
  site_title     text not null default '',
  logo_url       text not null default '',
  contact_phone  text not null default '',
  contact_email  text not null default '',
  maintenance    boolean not null default false,
  updated_at     timestamptz not null default now()
);

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch
  before update on public.site_settings
  for each row execute function public.touch_updated_at();

insert into public.site_settings (id) values ('default')
  on conflict (id) do nothing;

-- RLS: herkes okuyabilir (başlık + bakım modu public tarafta gerekir), yazma service_role.
alter table public.site_settings enable row level security;

drop policy if exists "public read site settings" on public.site_settings;
create policy "public read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);
