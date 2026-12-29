-- SKay's Products sample seed data
-- Run AFTER migrations. Safe to re-run? Uses fixed UUIDs where convenient; adjust as needed.
-- All prices are sample/demo values (GH₵) and should be updated by the administrator.

begin;

-- Categories
insert into public.categories (id, name, slug, description, image_url, is_active, display_order)
values
  ('11111111-1111-4111-8111-111111111111', 'Electronics', 'electronics', 'Smart devices and everyday tech essentials.', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=80&auto=format&fit=crop', true, 1),
  ('22222222-2222-4222-8222-222222222222', 'Mobile Accessories', 'mobile-accessories', 'Chargers, cases, cables, and more for your devices.', 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=900&q=80&auto=format&fit=crop', true, 2),
  ('33333333-3333-4333-8333-333333333333', 'Home & Lifestyle', 'home-lifestyle', 'Practical products that make everyday living better.', 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=900&q=80&auto=format&fit=crop', true, 3),
  ('44444444-4444-4444-8444-444444444444', 'Fashion & Accessories', 'fashion-accessories', 'Style essentials for work and weekends.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80&auto=format&fit=crop', true, 4),
  ('55555555-5555-4555-8555-555555555555', 'Gaming', 'gaming', 'Accessories and gear for a better play experience.', 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=900&q=80&auto=format&fit=crop', true, 5)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  is_active = excluded.is_active,
  display_order = excluded.display_order;

-- Products (sample/demo prices)
insert into public.products (
  id, category_id, name, slug, short_description, description, price, previous_price, currency,
  stock_quantity, availability_status, status, is_featured, is_bestseller, is_new_arrival, is_on_sale, specifications, tags
) values
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    '11111111-1111-4111-8111-111111111111',
    'Wireless Bluetooth Earbuds Pro',
    'wireless-bluetooth-earbuds-pro',
    'Compact earbuds with rich sound and all-day comfort.',
    'Enjoy crisp audio and a comfortable fit with the Wireless Bluetooth Earbuds Pro. Designed for music, calls, and everyday use, these earbuds deliver reliable wireless performance with a portable charging case.\n\nFeatures include intuitive touch controls, a snug in-ear fit, and a sleek finish that looks as good as it sounds. Ideal for commuting, workouts, and work calls.',
    350.00, 420.00, 'GHS', 25, 'in_stock', 'published', true, true, true, true,
    '[{"label":"Connectivity","value":"Bluetooth 5.3"},{"label":"Battery","value":"Up to 24 hours with case"},{"label":"Charging","value":"USB-C"},{"label":"Warranty","value":"6 months (sample)"}]'::jsonb,
    array['audio','wireless','earbuds']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    '11111111-1111-4111-8111-111111111111',
    'Smart Watch Series Fit',
    'smart-watch-series-fit',
    'Track your day with style and smart convenience.',
    'The Smart Watch Series Fit brings everyday convenience to your wrist. Keep track of notifications, activity, and time with a bright display and comfortable strap.\n\nA great pick for customers who want a modern look with practical features for daily routines.',
    520.00, null, 'GHS', 15, 'in_stock', 'published', true, false, true, false,
    '[{"label":"Display","value":"Touch screen"},{"label":"Compatibility","value":"Android & iOS"},{"label":"Strap","value":"Silicone"},{"label":"Battery","value":"Up to 3 days (typical)"}]'::jsonb,
    array['smartwatch','wearable','fitness']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
    '11111111-1111-4111-8111-111111111111',
    'Portable Bluetooth Speaker',
    'portable-bluetooth-speaker',
    'Big sound in a portable, easy-to-carry design.',
    'Bring your music anywhere with this Portable Bluetooth Speaker. Built for clear sound and simple pairing, it is perfect for home, outdoor hangouts, and small gatherings.\n\nIts compact shape makes it easy to carry while still delivering impressive volume for its size.',
    280.00, 320.00, 'GHS', 18, 'in_stock', 'published', true, true, false, true,
    '[{"label":"Connectivity","value":"Bluetooth"},{"label":"Play time","value":"Up to 8 hours"},{"label":"Charging","value":"USB-C"},{"label":"Water resistance","value":"Splash resistant (sample)"}]'::jsonb,
    array['speaker','audio','bluetooth']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4',
    '55555555-5555-4555-8555-555555555555',
    'Pro Gaming Headset',
    'pro-gaming-headset',
    'Comfortable over-ear headset built for immersive play.',
    'Level up your gaming sessions with the Pro Gaming Headset. Featuring cushioned ear cups, a clear microphone, and immersive sound, it is made for long sessions and clear team communication.\n\nA solid choice for PC and console gamers looking for comfort and value.',
    450.00, null, 'GHS', 12, 'in_stock', 'published', false, true, false, false,
    '[{"label":"Type","value":"Over-ear"},{"label":"Microphone","value":"Adjustable boom mic"},{"label":"Connection","value":"3.5mm / USB (model dependent)"},{"label":"Compatibility","value":"PC, console, mobile"}]'::jsonb,
    array['gaming','headset','audio']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5',
    '22222222-2222-4222-8222-222222222222',
    '20000mAh Fast Power Bank',
    '20000mah-fast-power-bank',
    'Reliable backup power for phones and gadgets on the go.',
    'Stay charged throughout the day with this 20000mAh Fast Power Bank. With enough capacity for multiple phone charges, it is a dependable companion for travel, work, and emergencies.\n\nDesigned with a durable build and multiple ports for convenient charging.',
    390.00, null, 'GHS', 30, 'in_stock', 'published', true, true, false, false,
    '[{"label":"Capacity","value":"20000mAh"},{"label":"Ports","value":"USB-A / USB-C"},{"label":"Fast charge","value":"Supported (device dependent)"},{"label":"Input","value":"USB-C"}]'::jsonb,
    array['power-bank','charging','mobile']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6',
    '22222222-2222-4222-8222-222222222222',
    '3-in-1 Charging Cable',
    '3-in-1-charging-cable',
    'One cable for Lightning, USB-C, and Micro-USB devices.',
    'Simplify your charging setup with this durable 3-in-1 Charging Cable. Compatible with multiple device types, it is perfect for home, office, or travel.\n\nA practical everyday accessory that reduces cable clutter.',
    75.00, 95.00, 'GHS', 60, 'in_stock', 'published', false, false, true, true,
    '[{"label":"Length","value":"1.2m"},{"label":"Connectors","value":"Lightning / USB-C / Micro-USB"},{"label":"Material","value":"Braided (sample)"}]'::jsonb,
    array['cable','charging','accessory']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7',
    '33333333-3333-4333-8333-333333333333',
    'LED Desk Lamp with USB',
    'led-desk-lamp-with-usb',
    'Bright, adjustable lighting for work and study spaces.',
    'Light up your workspace with this modern LED Desk Lamp. It offers clean, energy-efficient illumination and a sleek design that fits any desk or bedside table.\n\nGreat for students, professionals, and home offices.',
    220.00, null, 'GHS', 20, 'in_stock', 'published', false, false, true, false,
    '[{"label":"Light type","value":"LED"},{"label":"Power","value":"USB powered"},{"label":"Modes","value":"Adjustable brightness (sample)"}]'::jsonb,
    array['home','lighting','desk']
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa8',
    '44444444-4444-4444-8444-444444444444',
    'Classic Minimal Wristwatch',
    'classic-minimal-wristwatch',
    'A clean, timeless look for everyday wear.',
    'Add a refined touch to your outfit with this Classic Minimal Wristwatch. Its simple face and comfortable strap make it suitable for both casual and formal occasions.\n\nA stylish gift option and an easy everyday accessory.',
    260.00, 300.00, 'GHS', 10, 'low_stock', 'published', false, false, false, true,
    '[{"label":"Style","value":"Minimal"},{"label":"Strap","value":"PU leather"},{"label":"Movement","value":"Quartz"}]'::jsonb,
    array['fashion','watch','accessory']
  )
on conflict (slug) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  short_description = excluded.short_description,
  description = excluded.description,
  price = excluded.price,
  previous_price = excluded.previous_price,
  currency = excluded.currency,
  stock_quantity = excluded.stock_quantity,
  availability_status = excluded.availability_status,
  status = excluded.status,
  is_featured = excluded.is_featured,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  is_on_sale = excluded.is_on_sale,
  specifications = excluded.specifications,
  tags = excluded.tags;

-- Product images (idempotent: skip if matching product_id + image_url already exists)
insert into public.product_images (product_id, image_url, storage_path, alt_text, is_primary, display_order)
select v.product_id::uuid, v.image_url, v.storage_path, v.alt_text, v.is_primary, v.display_order
from (
  values
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=1200&q=80&auto=format&fit=crop', null::text, 'Wireless Bluetooth Earbuds Pro', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=1200&q=80&auto=format&fit=crop', null::text, 'Wireless earbuds close up', false, 1),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=80&auto=format&fit=crop', null::text, 'Smart Watch Series Fit', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=1200&q=80&auto=format&fit=crop', null::text, 'Portable Bluetooth Speaker', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'https://images.unsplash.com/photo-1599669454699-248893623440?w=1200&q=80&auto=format&fit=crop', null::text, 'Pro Gaming Headset', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17d?w=1200&q=80&auto=format&fit=crop', null::text, '20000mAh Fast Power Bank', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=1200&q=80&auto=format&fit=crop', null::text, '3-in-1 Charging Cable', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7', 'https://images.unsplash.com/photo-1534281305285-6e2e2e6c2f6a?w=1200&q=80&auto=format&fit=crop', null::text, 'LED Desk Lamp with USB', true, 0),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa8', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=1200&q=80&auto=format&fit=crop', null::text, 'Classic Minimal Wristwatch', true, 0)
) as v(product_id, image_url, storage_path, alt_text, is_primary, display_order)
where not exists (
  select 1 from public.product_images pi
  where pi.product_id = v.product_id::uuid
    and pi.image_url = v.image_url
);

-- Banners
insert into public.banners (id, title, subtitle, image_url, button_text, button_link, is_active, display_order)
values
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
    'Discover Quality Products You''ll Love',
    'Shop the latest electronics, accessories, and lifestyle essentials — handpicked for quality and value.',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&q=80&auto=format&fit=crop',
    'Explore Products',
    '/shop',
    true,
    1
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
    'Upgrade Your Everyday Tech',
    'From audio to smart accessories, find products that fit your life.',
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1600&q=80&auto=format&fit=crop',
    'Shop New Arrivals',
    '/shop?filter=new',
    true,
    2
  )
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  image_url = excluded.image_url,
  button_text = excluded.button_text,
  button_link = excluded.button_link,
  is_active = excluded.is_active,
  display_order = excluded.display_order;

-- Ensure a settings row exists (migration also inserts one if missing)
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
