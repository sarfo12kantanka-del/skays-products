import type { Category, ProductWithImages, ProductFilters, Banner, SiteSettings } from "@/types"
import { supabase } from "@/lib/supabase"

const PRODUCT_SELECT = "*, categories(id,name,slug), product_images(*)"
const PRODUCT_SELECT_INNER = "*, categories!inner(id,name,slug), product_images(*)"

export async function fetchProducts(filters: ProductFilters = {}) {
  const {
    q,
    category,
    minPrice,
    maxPrice,
    availability,
    sort = "newest",
    page = 1,
    limit = 12,
    featured,
    bestseller,
    newArrival,
    onSale,
  } = filters

  let query = supabase
    .from("products")
    .select(category ? PRODUCT_SELECT_INNER : PRODUCT_SELECT, { count: "exact" })
    .eq("status", "published")

  if (q) {
    // simple ilike on name/short_description
    query = query.or(`name.ilike.%${q}%,short_description.ilike.%${q}%`)
  }
  if (category) {
    query = query.eq("categories.slug", category)
  }
  if (typeof minPrice === "number") query = query.gte("price", minPrice)
  if (typeof maxPrice === "number") query = query.lte("price", maxPrice)
  if (availability) query = query.eq("availability_status", availability as any)
  if (featured) query = query.eq("is_featured", true)
  if (bestseller) query = query.eq("is_bestseller", true)
  if (newArrival) query = query.eq("is_new_arrival", true)
  if (onSale) query = query.eq("is_on_sale", true)

  switch (sort) {
    case "price_asc":
      query = query.order("price", { ascending: true })
      break
    case "price_desc":
      query = query.order("price", { ascending: false })
      break
    case "name":
      query = query.order("name", { ascending: true })
      break
    default:
      query = query.order("created_at", { ascending: false })
  }

  const from = (page - 1) * limit
  const to = from + limit - 1
  query = query.range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  const items = (data as unknown as ProductWithImages[]) || []
  return { items, count: count ?? items.length, page, limit }
}

export async function fetchProductBySlug(slug: string) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle()
  if (error) throw error
  return data as unknown as ProductWithImages | null
}

export async function fetchRelatedProducts(product: ProductWithImages, limit = 4) {
  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("status", "published")
    .neq("id", product.id)
    .limit(limit)
  if (product.category_id) query = query.eq("category_id", product.category_id)
  const { data, error } = await query.order("created_at", { ascending: false })
  if (error) throw error
  return (data as unknown as ProductWithImages[]) || []
}

export async function fetchCategories(activeOnly = true) {
  let query = supabase.from("categories").select("*").order("display_order", { ascending: true })
  if (activeOnly) query = query.eq("is_active", true)
  const { data, error } = await query
  if (error) throw error
  return (data as Category[]) || []
}

export async function fetchCategoryBySlug(slug: string) {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .maybeSingle()
  if (error) throw error
  return data as Category | null
}

export async function fetchBanners(activeOnly = true) {
  let query = supabase.from("banners").select("*").order("display_order", { ascending: true })
  if (activeOnly) query = query.eq("is_active", true)
  const { data, error } = await query
  if (error) throw error
  return (data as Banner[]) || []
}

export async function fetchSiteSettings() {
  const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle()
  if (error) throw error
  return data as SiteSettings | null
}

export async function submitEnquiry(payload: {
  product_id?: string | null
  customer_name: string
  email: string
  phone: string
  message: string
}) {
  const { error } = await supabase.from("enquiries").insert({
    product_id: payload.product_id || null,
    customer_name: payload.customer_name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    message: payload.message.trim(),
    status: "new",
  })
  if (error) throw error
}

export async function subscribeNewsletter(email: string) {
  // Newsletter table not in core schema; store as a general enquiry with a marker.
  // Keeps the feature honest without pretending a separate subsystem exists.
  const { error } = await supabase.from("enquiries").insert({
    product_id: null,
    customer_name: "Newsletter subscriber",
    email: email.trim(),
    phone: "",
    message: "[Newsletter signup] Please add me to updates.",
    status: "new",
  })
  if (error) throw error
}



