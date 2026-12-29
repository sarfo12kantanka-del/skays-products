# SKay's Products

A modern, responsive product catalogue web app for **SKay's Products** with a public storefront and a secure Supabase-powered admin dashboard.

Built with React + Vite + TypeScript + Tailwind CSS and Supabase (PostgreSQL, Auth, Storage, RLS).

## Features

### Public website
- Premium dark-navy/royal-blue design inspired by the provided reference
- Home page with hero banner, benefits, categories, featured products, promo banner, new arrivals, bestsellers, and updates/newsletter capture
- Shop/catalogue with search, category filter, price range, availability filter, sort, pagination, loading skeletons, and empty states
- Product details page (`/products/:slug`) with gallery, specs, pricing, availability, related products, share, and enquiry CTA
- Categories page
- About page (content editable from admin settings)
- Contact page with enquiry form + WhatsApp/email/phone details
- Product enquiry modal/form (no cart/checkout) that saves enquiries to Supabase
- Responsive layout, lazy-loaded images, SEO meta updates, custom 404

### Admin dashboard
- Supabase Auth sign-in (`/admin/login`) with password reset flow
- Protected admin routes (frontend guard + database/storage RLS enforcement)
- Dashboard overview cards + recent products/enquiries
- Product management: create/edit/delete, draft/publish/archive, image uploads, specs, tags, flags (featured/bestseller/new arrival/on sale)
- Category management: create/edit/delete, image upload, visibility, display order
- Banner management: create/edit/delete, image upload, CTA/link, visibility, order
- Enquiry management: view/search/filter, mark read/unread/resolved, WhatsApp/email quick actions
- Website settings: business info, logo, contact details, social links, currency, about content

## Tech stack

- React 19 + Vite 8 + TypeScript
- Tailwind CSS v4
- React Router
- Supabase JS (`@supabase/supabase-js`) for Auth, Database, Storage
- React Hook Form + Zod
- Lucide React icons
- Recharts (available for dashboard charts/analytics extensions)

## Project structure

```text
.
├── public/
├── Reference-image/              # Design reference (not used at runtime)
├── supabase/
│   ├── migrations/
│   │   ├── 20261229000000_init_skays_products.sql
│   │   └── 20261229000001_storage_buckets.sql
│   └── seed.sql
├── src/
│   ├── components/
│   │   ├── admin/
│   │   ├── common/
│   │   ├── layout/
│   │   └── products/
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   │   ├── admin/
│   │   └── public/
│   ├── routes/
│   ├── services/
│   ├── types/
│   └── utils/
├── .env.example
├── package.json
└── README.md
```

## Prerequisites

- Node.js 20+ (Node 24 was used during development)
- npm
- A Supabase project (this workspace is preconfigured for the connected project ref `xctihukpztjkjvtnpyhb`)

## 1) Install dependencies

```powershell
cd C:\Users\Skay\Desktop\forms
npm install
```

## 2) Configure environment variables

Create a local `.env` file (or copy `.env.example`):

```powershell
Copy-Item .env.example .env
```

Set the values:

```env
VITE_SUPABASE_URL=https://xctihukpztjkjvtnpyhb.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

> Use the project's **anon/publishable** key only. Never put the Supabase `service_role` key in frontend env vars.

## 3) Apply database migrations (Supabase)

The SQL migrations are in `supabase/migrations/`.

### Option A — Supabase SQL Editor (quickest)
1. Open your Supabase project dashboard.
2. Go to **SQL Editor**.
3. Run `supabase/migrations/20261229000000_init_skays_products.sql`.
4. Run `supabase/migrations/20261229000001_storage_buckets.sql`.
5. (Optional) Run `supabase/seed.sql` to load sample categories/products/banners/settings.

### Option B — Supabase CLI
If you have Supabase CLI configured and linked to this project:

```powershell
supabase link --project-ref xctihukpztjkjvtnpyhb
supabase db push
```

Then run the seed (SQL editor or CLI workflow of your choice).

## 4) Storage buckets

The storage migration creates these public-read buckets (admin-only writes):
- `product-images`
- `category-images`
- `banners`
- `branding`

If you create them manually in the dashboard, keep the same names and apply equivalent policies.

## 5) Create the first administrator (secure, no public admin signup)

There is **no public admin registration page**. To create the first admin:

1. In Supabase Dashboard, go to **Authentication > Users** and create/invite the admin user (email + password), or sign up the user through a controlled process.
2. Get the user's UUID from the Auth users table.
3. In **SQL Editor**, run:

```sql
-- Replace with the real auth user UUID
insert into public.profiles (id, full_name, role)
values ('00000000-0000-0000-0000-000000000000', 'SKay Admin', 'admin')
on conflict (id) do update
set role = 'admin',
    full_name = excluded.full_name,
    updated_at = now();
```

4. Sign in at `/admin/login` with that user's email/password.

> The app also auto-creates a `profiles` row on auth user creation (default role `customer`). Promoting to `admin` must be done by a privileged operator in Supabase.

## 6) Run the app locally

```powershell
npm run dev
```

Vite will print the local URL (usually `http://localhost:5173`).

## 7) Build for production

```powershell
npm run build
npm run preview
```

## Admin routes

- `/admin/login` — admin sign in
- `/admin/dashboard` — overview
- `/admin/products` — product list/manage
- `/admin/products/new` — create product
- `/admin/products/:id/edit` — edit product
- `/admin/categories` — category management
- `/admin/banners` — banner management
- `/admin/enquiries` — enquiry inbox
- `/admin/settings` — business/site settings

## Public routes

- `/` — home
- `/shop` — catalogue (supports query filters)
- `/categories` — category listing
- `/products/:slug` — product details
- `/about` — about page
- `/contact` — contact/enquiry form

## Security notes (important)

- RLS is enabled on all app tables (`profiles`, `categories`, `products`, `product_images`, `banners`, `enquiries`, `site_settings`).
- Public users can only read published/active public content and can submit enquiries.
- Public users cannot read enquiries or manage catalogue/settings data.
- Admin-only writes are enforced by RLS (checks `profiles.role = 'admin'` for the authenticated user).
- Storage writes are restricted to admins; public read is allowed for catalogue images.
- Frontend route guards are UX only; database/storage policies are the real security boundary.
- No service-role key is used in the frontend.

## Deploy (Vercel / Netlify)

1. Push the repo to GitHub.
2. Create a new project in Vercel or Netlify.
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy.
7. In Supabase Auth settings, add your deployed site URL to **Redirect URLs** (for password reset/login flows).

## Notes / limitations

- This is a catalogue + enquiry app (no cart/checkout/payments).
- The "newsletter/updates" form stores signups as enquiry records (marked `[Newsletter signup]`) so no fake "subscribed" state is shown without persistence.
- The Supabase MCP server configured in `.vscode/mcp.json` was not accessible from this coding session, so migrations/seed were created in the repo for manual application.
- Sample data uses Unsplash placeholder images and demo prices; replace them from the admin dashboard.
- After applying migrations, make sure your admin user's profile role is set to `admin` (see step 5).

## Useful commands (PowerShell)

```powershell
npm install          # install dependencies
npm run dev          # start dev server
npm run lint         # run oxlint
npm run build        # typecheck + production build
npm run preview      # preview production build
```
