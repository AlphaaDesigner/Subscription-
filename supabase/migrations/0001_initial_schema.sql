-- ALPHAA DESIGNER subscription store: foundational relational schema.
-- Apply in Supabase SQL editor or through the Supabase migration workflow.
create extension if not exists pgcrypto;

create type public.order_status as enum ('awaiting_payment','payment_submitted','payment_review','approved','processing','fulfilled','failed','cancelled','refunded');
create type public.payment_status as enum ('not_paid','pending_review','verified','rejected','refunded');
create type public.fulfilment_mode as enum ('supplier','manual');
create type public.supplier_status as enum ('queued','submitted','activation_awaiting','delivered','failed','cancelled');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 phone text,
 role text not null default 'customer' check (role in ('customer','admin')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.categories (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 slug text not null unique,
 description text,
 icon text,
 sort_order integer not null default 0,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);

create table public.products (
 id uuid primary key default gen_random_uuid(),
 supplier_product_id text unique,
 name text not null,
 slug text not null unique,
 category_id uuid references public.categories(id) on delete set null,
 description text not null default '',
 image_url text,
 supplier_cost numeric(12,2),
 supplier_currency text,
 price numeric(12,2) not null default 0 check (price >= 0),
 compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= price),
 pricing_mode text not null default 'fixed' check (pricing_mode in ('fixed','percentage_markup','manual')),
 fulfilment_mode public.fulfilment_mode not null default 'manual',
 is_active boolean not null default false,
 is_featured boolean not null default false,
 stock_status text not null default 'unknown' check (stock_status in ('available','unavailable','unknown')),
 metadata jsonb not null default '{}'::jsonb,
 synced_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index products_category_active_idx on public.products(category_id,is_active);
create index products_featured_idx on public.products(is_featured) where is_active;

create table public.product_variations (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 name text not null,
 duration_label text,
 access_type text,
 price numeric(12,2) not null check(price >= 0),
 supplier_variation_id text,
 is_active boolean not null default true,
 sort_order integer not null default 0,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);

create table public.orders (
 id uuid primary key default gen_random_uuid(),
 order_reference text not null unique,
 user_id uuid references auth.users(id) on delete set null,
 customer_name text not null,
 customer_email text not null,
 customer_phone text,
 currency text not null default 'USD',
 subtotal numeric(12,2) not null check(subtotal >= 0),
 total numeric(12,2) not null check(total >= 0),
 status public.order_status not null default 'awaiting_payment',
 payment_status public.payment_status not null default 'not_paid',
 tracking_token_hash text,
 approved_at timestamptz,
 approved_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index orders_email_created_idx on public.orders(lower(customer_email),created_at desc);
create index orders_status_created_idx on public.orders(status,created_at desc);

create table public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id) on delete set null,
 variation_id uuid references public.product_variations(id) on delete set null,
 product_name text not null,
 variation_name text,
 quantity integer not null check(quantity > 0 and quantity <= 20),
 unit_price numeric(12,2) not null check(unit_price >= 0),
 line_total numeric(12,2) not null check(line_total >= 0),
 fulfilment_mode public.fulfilment_mode not null default 'manual',
 created_at timestamptz not null default now()
);

create table public.payment_submissions (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 storage_path text not null,
 customer_note text,
 status public.payment_status not null default 'pending_review',
 reviewed_by uuid references auth.users(id),
 reviewed_at timestamptz,
 rejection_reason text,
 created_at timestamptz not null default now()
);

create table public.supplier_orders (
 id uuid primary key default gen_random_uuid(),
 order_item_id uuid not null references public.order_items(id) on delete cascade,
 supplier_order_id text unique,
 supplier_product_id text,
 status public.supplier_status not null default 'queued',
 request_payload jsonb,
 response_payload jsonb,
 delivery_payload jsonb,
 last_checked_at timestamptz,
 error_message text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.deliveries (
 id uuid primary key default gen_random_uuid(),
 order_item_id uuid not null references public.order_items(id) on delete cascade,
 delivery_method text not null,
 encrypted_payload text,
 customer_visible_message text,
 delivered_at timestamptz,
 created_at timestamptz not null default now()
);

create table public.website_settings (
 key text primary key,
 value jsonb not null,
 updated_at timestamptz not null default now()
);
create table public.sync_logs (
 id uuid primary key default gen_random_uuid(),
 source text not null,
 status text not null,
 message text,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.audit_logs (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid references auth.users(id),
 action text not null,
 entity_type text not null,
 entity_id text,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.idempotency_keys (
 key text primary key,
 scope text not null,
 response jsonb,
 created_at timestamptz not null default now()
);

-- RLS is enabled on every customer/admin data table. Public catalogue reads are limited to active products.
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variations enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_submissions enable row level security;
alter table public.supplier_orders enable row level security;
alter table public.deliveries enable row level security;
alter table public.website_settings enable row level security;
alter table public.sync_logs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.idempotency_keys enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'); $$;

create policy "Public can read active categories" on public.categories for select using (is_active);
create policy "Public can read active products" on public.products for select using (is_active);
create policy "Public can read active variations" on public.product_variations for select using (is_active and exists(select 1 from public.products p where p.id=product_id and p.is_active));
create policy "Users read own profile" on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (id=auth.uid()) with check (id=auth.uid() and role='customer');
create policy "Customers read own orders" on public.orders for select using (user_id=auth.uid() or public.is_admin());
create policy "Customers read own order items" on public.order_items for select using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
create policy "Admins manage categories" on public.categories for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage products" on public.products for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage variations" on public.product_variations for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage orders" on public.orders for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage order items" on public.order_items for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage payment submissions" on public.payment_submissions for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage supplier orders" on public.supplier_orders for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage deliveries" on public.deliveries for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins manage website settings" on public.website_settings for all using(public.is_admin()) with check(public.is_admin());
create policy "Admins read sync logs" on public.sync_logs for select using(public.is_admin());
create policy "Admins read audit logs" on public.audit_logs for select using(public.is_admin());
create policy "Admins manage idempotency" on public.idempotency_keys for all using(public.is_admin()) with check(public.is_admin());

-- No anonymous insert policy for orders or payment proof. Orders must be created through validated server routes.
-- Keep payment proofs and delivery credentials in private Supabase Storage buckets.
