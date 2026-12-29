-- SKay's Products - Data API grants, function hardening, and RLS policy cleanup
-- Needed on Supabase projects where automatic grants on `public` tables are disabled.

begin;

-- 1. Harden trigger function search_path
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Explicit least-privilege Data API grants
grant usage on schema public to anon, authenticated, service_role;

-- Public catalogue read access for anonymous visitors
grant select on table public.categories to anon;
grant select on table public.products to anon;
grant select on table public.product_images to anon;
grant select on table public.banners to anon;
grant select on table public.site_settings to anon;

-- Anonymous visitors can submit enquiries / newsletter signups (no read/update/delete)
grant insert on table public.enquiries to anon;

-- Authenticated users (RLS still enforces row-level & admin-only authorization)
grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.product_images to authenticated;
grant select, insert, update, delete on table public.banners to authenticated;
grant select, insert, update, delete on table public.enquiries to authenticated;
grant select, insert, update on table public.site_settings to authenticated;

-- Service role full CRUD access for server-side / admin tasks
grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.categories to service_role;
grant select, insert, update, delete on table public.products to service_role;
grant select, insert, update, delete on table public.product_images to service_role;
grant select, insert, update, delete on table public.banners to service_role;
grant select, insert, update, delete on table public.enquiries to service_role;
grant select, insert, update, delete on table public.site_settings to service_role;

-- Revoke unnecessary privileges from API roles
revoke truncate, references, trigger on table
  public.profiles,
  public.categories,
  public.products,
  public.product_images,
  public.banners,
  public.enquiries,
  public.site_settings
from anon, authenticated;

-- 3. Consolidate SELECT policies to avoid multiple permissive policies for authenticated
drop policy if exists "categories_public_read" on public.categories;
drop policy if exists "categories_admin_read_all" on public.categories;
drop policy if exists "categories_anon_read_active" on public.categories;
drop policy if exists "categories_authenticated_read" on public.categories;
create policy "categories_anon_read_active"
on public.categories for select
to anon
using (is_active = true);
create policy "categories_authenticated_read"
on public.categories for select
to authenticated
using (
  is_active = true
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "products_public_read_published" on public.products;
drop policy if exists "products_admin_read_all" on public.products;
drop policy if exists "products_anon_read_published" on public.products;
drop policy if exists "products_authenticated_read" on public.products;
create policy "products_anon_read_published"
on public.products for select
to anon
using (status = 'published');
create policy "products_authenticated_read"
on public.products for select
to authenticated
using (
  status = 'published'
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "product_images_public_read" on public.product_images;
drop policy if exists "product_images_admin_read_all" on public.product_images;
drop policy if exists "product_images_anon_read_published" on public.product_images;
drop policy if exists "product_images_authenticated_read" on public.product_images;
create policy "product_images_anon_read_published"
on public.product_images for select
to anon
using (
  exists (
    select 1 from public.products pr
    where pr.id = product_images.product_id and pr.status = 'published'
  )
);
create policy "product_images_authenticated_read"
on public.product_images for select
to authenticated
using (
  exists (
    select 1 from public.products pr
    where pr.id = product_images.product_id and pr.status = 'published'
  )
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "banners_public_read_active" on public.banners;
drop policy if exists "banners_admin_read_all" on public.banners;
drop policy if exists "banners_anon_read_active" on public.banners;
drop policy if exists "banners_authenticated_read" on public.banners;
create policy "banners_anon_read_active"
on public.banners for select
to anon
using (is_active = true);
create policy "banners_authenticated_read"
on public.banners for select
to authenticated
using (
  is_active = true
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- Reload PostgREST schema cache
notify pgrst, 'reload schema';

commit;
