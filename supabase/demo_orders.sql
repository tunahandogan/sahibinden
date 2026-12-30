create table if not exists public.demo_orders (
  id uuid primary key,
  created_at timestamptz not null default now(),
  item_id text not null check (length(item_id) between 1 and 128),
  title text not null check (length(title) between 1 and 500),
  quantity integer not null check (quantity > 0),
  total numeric(16,2) not null check (total >= 0)
);

alter table public.demo_orders add column if not exists full_name text;
alter table public.demo_orders add column if not exists address_id uuid;

alter table public.demo_orders enable row level security;
revoke all on public.demo_orders from anon, authenticated;
grant select, insert, delete on public.demo_orders to service_role;
create index if not exists demo_orders_created_at_idx on public.demo_orders (created_at desc);
