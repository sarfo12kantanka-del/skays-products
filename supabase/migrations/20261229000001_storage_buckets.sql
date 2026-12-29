-- Storage buckets for SKay's Products
-- Run after the main schema migration.

begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif']),
  ('category-images', 'category-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif']),
  ('banners', 'banners', true, 7340032, array['image/jpeg','image/png','image/webp','image/gif','image/avif']),
  ('branding', 'branding', true, 3145728, array['image/jpeg','image/png','image/webp','image/svg+xml','image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read for all four buckets
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
on storage.objects for select
to anon, authenticated
using (bucket_id in ('product-images','category-images','banners','branding'));

-- Admin-only writes
drop policy if exists "Admin insert product images" on storage.objects;
create policy "Admin insert product images"
on storage.objects for insert
to authenticated
with check (
  bucket_id in ('product-images','category-images','banners','branding')
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "Admin update product images" on storage.objects;
create policy "Admin update product images"
on storage.objects for update
to authenticated
using (
  bucket_id in ('product-images','category-images','banners','branding')
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  bucket_id in ('product-images','category-images','banners','branding')
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "Admin delete product images" on storage.objects;
create policy "Admin delete product images"
on storage.objects for delete
to authenticated
using (
  bucket_id in ('product-images','category-images','banners','branding')
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

commit;
