-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Orders Table
create table if not exists public.orders (
  id text primary key,
  customer_name text,
  address text,
  items text,
  quantity numeric,
  weight text,
  status text,
  confidence_score numeric,
  delivery_time_window text,
  verified_address boolean,
  assigned_driver_id text,
  lat numeric,
  lng numeric,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create Reconciliations Table
create table if not exists public.reconciliations (
  id uuid default uuid_generate_v4() primary key,
  batch_id text,
  invoice_no text,
  date text,
  amount numeric,
  status text,
  notes text,
  internal_record jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Set up Storage
insert into storage.buckets (id, name, public) 
values ('order-images', 'order-images', true)
on conflict (id) do nothing;

create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'order-images' );

create policy "Authenticated Upload"
  on storage.objects for insert
  with check ( bucket_id = 'order-images' );

-- Enable RLS (Row Level Security) but allow public access for demo purposes for now, or authenticated.
-- Ideally we should restrict this.
alter table public.orders enable row level security;
alter table public.reconciliations enable row level security;

create policy "Allow all access for authenticated users" on public.orders
  for all using (auth.role() = 'authenticated');

create policy "Allow all access for authenticated users" on public.reconciliations
  for all using (auth.role() = 'authenticated');
