-- SKay's Products - initial schema
-- Apply in Supabase SQL editor or via `supabase db push`.
-- Review before running in production.

begin;

-- Extensions
create extension if not exists pgcrypto;

-- ---------- updated_at trigger ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Users can read their own profile. (Admin checks on other tables reference this row.)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

-- No client-side profile updates/inserts/deletes. Role assignment is performed by a privileged
-- operator in the Supabase SQL editor / dashboard (service role), not from the browser.

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Lock down function: only callable by trigger context effectively; revoke public execute.
revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- categories ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create index if not exists categories_active_order_idx on public.categories (is_active, display_order);
create index if not exists categories_slug_idx on public.categories (slug);

alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
on public.categories for select
to anon, authenticated
using (is_active = true);

drop policy if exists "categories_admin_read_all" on public.categories;
create policy "categories_admin_read_all"
on public.categories for select
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "categories_admin_insert" on public.categories;
create policy "categories_admin_insert"
on public.categories for insert
to authenticated
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "categories_admin_update" on public.categories;
create policy "categories_admin_update"
on public.categories for update
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "categories_admin_delete" on public.categories;
create policy "categories_admin_delete"
on public.categories for delete
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text not null default '',
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  previous_price numeric(12,2) check (previous_price is null or previous_price >= 0),
  currency text not null default 'GHS',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  availability_status text not null default 'in_stock'
    check (availability_status in ('in_stock', 'out_of_stock', 'low_stock', 'pre_order')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_on_sale boolean not null default false,
  specifications jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_status_idx on public.products (status);
create index if not exists products_featured_idx on public.products (is_featured) where is_featured = true;
create index if not exists products_new_arrival_idx on public.products (is_new_arrival) where is_new_arrival = true;
create index if not exists products_bestseller_idx on public.products (is_bestseller) where is_bestseller = true;
create index if not exists products_created_at_idx on public.products (created_at desc);
create index if not exists products_price_idx on public.products (price);
create index if not exists products_name_idx on public.products using gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(short_description,'')));

alter table public.products enable row level security;

drop policy if exists "products_public_read_published" on public.products;
create policy "products_public_read_published"
on public.products for select
to anon, authenticated
using (status = 'published');

drop policy if exists "products_admin_read_all" on public.products;
create policy "products_admin_read_all"
on public.products for select
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
on public.products for insert
to authenticated
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
on public.products for update
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
on public.products for delete
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- ---------- product_images ----------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  storage_path text,
  alt_text text not null default '',
  is_primary boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images (product_id, display_order);
create index if not exists product_images_primary_idx on public.product_images (product_id) where is_primary = true;

alter table public.product_images enable row level security;

-- Public can read images for published products
drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read"
on public.product_images for select
to anon, authenticated
using (
  exists (
    select 1 from public.products pr
    where pr.id = product_images.product_id and pr.status = 'published'
  )
);

drop policy if exists "product_images_admin_read_all" on public.product_images;
create policy "product_images_admin_read_all"
on public.product_images for select
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "product_images_admin_insert" on public.product_images;
create policy "product_images_admin_insert"
on public.product_images for insert
to authenticated
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "product_images_admin_update" on public.product_images;
create policy "product_images_admin_update"
on public.product_images for update
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "product_images_admin_delete" on public.product_images;
create policy "product_images_admin_delete"
on public.product_images for delete
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- ---------- banners ----------
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  image_url text not null default '',
  button_text text not null default 'Shop Now',
  button_link text not null default '/shop',
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_banners_updated_at on public.banners;
create trigger trg_banners_updated_at
before update on public.banners
for each row execute function public.set_updated_at();

create index if not exists banners_active_order_idx on public.banners (is_active, display_order);

alter table public.banners enable row level security;

drop policy if exists "banners_public_read_active" on public.banners;
create policy "banners_public_read_active"
on public.banners for select
to anon, authenticated
using (is_active = true);

drop policy if exists "banners_admin_read_all" on public.banners;
create policy "banners_admin_read_all"
on public.banners for select
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "banners_admin_insert" on public.banners;
create policy "banners_admin_insert"
on public.banners for insert
to authenticated
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "banners_admin_update" on public.banners;
create policy "banners_admin_update"
on public.banners for update
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "banners_admin_delete" on public.banners;
create policy "banners_admin_delete"
on public.banners for delete
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- ---------- enquiries ----------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  customer_name text not null,
  email text not null default '',
  phone text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();

create index if not exists enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index if not exists enquiries_product_idx on public.enquiries (product_id);

alter table public.enquiries enable row level security;

-- Public can submit enquiries. No select/update/delete for public.
drop policy if exists "enquiries_public_insert" on public.enquiries;
create policy "enquiries_public_insert"
on public.enquiries for insert
to anon, authenticated
with check (
  customer_name is not null and length(trim(customer_name)) > 0
  and message is not null and length(trim(message)) > 0
);

drop policy if exists "enquiries_admin_read" on public.enquiries;
create policy "enquiries_admin_read"
on public.enquiries for select
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "enquiries_admin_update" on public.enquiries;
create policy "enquiries_admin_update"
on public.enquiries for update
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "enquiries_admin_delete" on public.enquiries;
create policy "enquiries_admin_delete"
on public.enquiries for delete
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- ---------- site_settings ----------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text not null default 'SKay''s Products',
  business_description text not null default 'Quality products you can trust, at prices you''ll love.',
  logo_url text,
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  location text not null default '',
  currency text not null default 'GHS',
  social_links jsonb not null default '{"facebook":"","instagram":"","x":"","tiktok":""}'::jsonb,
  about_content text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "site_settings_admin_insert" on public.site_settings;
create policy "site_settings_admin_insert"
on public.site_settings for insert
to authenticated
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "site_settings_admin_update" on public.site_settings;
create policy "site_settings_admin_update"
on public.site_settings for update
to authenticated
using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- No delete policy for settings (single-row table managed by admins via update).

-- Seed a default settings row (safe to run once; app also handles missing row)
insert into public.site_settings (business_name, business_description, phone, whatsapp, email, location, currency, about_content, social_links)
select
  'SKay''s Products',
  'Your trusted destination for quality electronics, accessories, and lifestyle essentials in Ghana.',
  '+233 00 000 0000',
  '233000000000',
  'hello@skaysproducts.com',
  'Accra, Ghana',
  'GHS',
  'SKay''s Products is a customer-focused brand dedicated to bringing you quality electronics, accessories, and everyday essentials at honest prices. We believe shopping should be simple, reliable, and enjoyable. Every product we offer is selected with care, and every customer matters to us.

Our mission is to make quality products accessible across Ghana while delivering the friendly, dependable service you deserve. Whether you''re upgrading your tech, looking for the perfect accessory, or shopping for your home, we''re here to help you find exactly what you need.',
  '{"facebook":"","instagram":"","x":"","tiktok":""}'::jsonb
where not exists (select 1 from public.site_settings);

commit;

