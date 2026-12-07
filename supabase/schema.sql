-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)

create table if not exists public.orders (
  order_number text primary key,
  customer_name text not null,
  customer_phone text not null,
  address_line1 text not null,
  address_line2 text default '',
  city text not null,
  state text not null,
  pincode text not null,
  payment_method text not null check (payment_method in ('razorpay', 'cod')),
  status text not null default 'confirmed_cod',
  subtotal_inr integer not null,
  shipping_fee_inr integer not null,
  discount_inr integer not null default 0,
  total_inr integer not null,
  razorpay_order_id text,
  razorpay_payment_id text,
  tracking_note text default '',
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_phone on public.orders (customer_phone);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- Stores one-time claimed admin password hash when ADMIN_PASSWORD env var is not set
create table if not exists public.admin_settings (
  id text primary key,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security so public anon callers cannot read/write orders directly;
-- Netlify Functions authenticate using SUPABASE_SERVICE_ROLE_KEY on the server.
alter table public.orders enable row level security;
alter table public.admin_settings enable row level security;

-- Stores admin-edited pricing, overrides, and newly added products
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null check (category in ('tshirts', 'covers', 'custom')),
  category_label text not null,
  price integer not null check (price > 0),
  compare_at_price integer,
  tag text not null default 'Drop 01',
  is_new boolean not null default false,
  release_order integer not null default 1,
  tagline text not null default '',
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  image text,
  artwork_variant text not null default 'photo',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_release_order on public.products (release_order desc);
alter table public.products enable row level security;

-- Stores registered customer accounts (signup/login + saved shipping address)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique,
  email text default '',
  password_hash text not null,
  saved_address jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_phone on public.customers (phone);
alter table public.customers enable row level security;
