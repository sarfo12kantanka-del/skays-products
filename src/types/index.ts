export * from "./database"

export type SocialLinks = {
  facebook?: string
  instagram?: string
  x?: string
  tiktok?: string
}

export type ProductFilters = {
  q?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  availability?: string
  sort?: "newest" | "price_asc" | "price_desc" | "name"
  page?: number
  limit?: number
  featured?: boolean
  bestseller?: boolean
  newArrival?: boolean
  onSale?: boolean
}
