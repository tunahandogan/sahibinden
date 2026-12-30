-- ======================================================================
--  Teslimat adresi gönderimleri. Supabase > SQL Editor'de çalıştır.
--  Kullanıcı adres formunu onaylayıp "Kaydet ve ödemeye geç" dediğinde
--  girdiği bilgiler buraya kaydedilir; admin panelde tablo olarak görünür.
-- ======================================================================

create extension if not exists pgcrypto;

create table if not exists public.addresses (
  id            uuid primary key default gen_random_uuid(),
  unit_price    numeric not null default 0,
  address_name  text not null default '',
  first_name    text not null default '',
  last_name     text not null default '',
  phone         text not null default '',
  il            text not null default '',
  ilce          text not null default '',
  mahalle       text not null default '',
  address_text  text not null default '',
  item_id       text not null default '',
  session_id    text not null default '',
  created_at    timestamptz not null default now()
);

-- Tabloyu önceden oluşturduysan eksik kolonu ekler (tekrar çalıştırmak güvenli).
alter table public.addresses
  add column if not exists session_id text not null default '';

create index if not exists addresses_created_at_idx
  on public.addresses (created_at desc);

-- RLS: yazma yalnızca sunucu (service_role) üzerinden; public/anon yazamaz,
-- okuyamaz. Admin okuması da service_role ile yapılır. Politika yok => kilitli.
alter table public.addresses enable row level security;
