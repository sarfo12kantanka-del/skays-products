import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Search, SlidersHorizontal, X, ChevronDown, Package } from "lucide-react"
import { Seo } from "@/components/common/Seo"
import { ProductCard, ProductCardSkeleton } from "@/components/products/ProductCard"
import { EnquiryModal } from "@/components/products/EnquiryModal"
import { fetchProducts, fetchCategories, fetchSiteSettings } from "@/services/store"
import type { ProductWithImages, Category, SiteSettings } from "@/types"
import { cn } from "@/utils/format"

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name", label: "Name" },
] as const

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<ProductWithImages[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [enquiryProduct, setEnquiryProduct] = useState<ProductWithImages | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get("q") || ""
  const category = params.get("category") || ""
  const sort = (params.get("sort") as any) || "newest"
  const minPrice = params.get("min") ? Number(params.get("min")) : undefined
  const maxPrice = params.get("max") ? Number(params.get("max")) : undefined
  const availability = params.get("availability") || ""
  const filter = params.get("filter") || ""
  const page = Number(params.get("page") || "1")

  const [qInput, setQInput] = useState(q)
  useEffect(() => { setQInput(q) }, [q])

  useEffect(() => { fetchCategories(true).then(setCategories).catch(() => {}); fetchSiteSettings().then(setSettings).catch(() => {}) }, [])

  useEffect(() => {
    let mounted = true
    setLoading(true)
    fetchProducts({
      q: q || undefined,
      category: category || undefined,
      sort,
      minPrice,
      maxPrice,
      availability: availability || undefined,
      featured: filter === "featured" || undefined,
      bestseller: filter === "bestseller" || undefined,
      newArrival: filter === "new" || undefined,
      onSale: filter === "sale" || undefined,
      page,
      limit: 12,
    }).then((res) => {
      if (!mounted) return
      setProducts(res.items)
      setTotal(res.count)
    }).catch((e) => { console.error(e); if (mounted) { setProducts([]); setTotal(0) } })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [q, category, sort, minPrice, maxPrice, availability, filter, page])

  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => { if (v === undefined || v === "") next.delete(k); else next.set(k, v) })
    if (!("page" in patch)) next.delete("page")
    setParams(next)
  }

  const clearAll = () => setParams({})

  const activeFilterCount = [q, category, minPrice !== undefined ? String(minPrice) : "", maxPrice !== undefined ? String(maxPrice) : "", availability, filter].filter((v) => v !== undefined && v !== "").length
  const totalPages = Math.max(1, Math.ceil(total / 12))

  const title = filter === "new" ? "New Arrivals" : filter === "sale" ? "Special Offers" : filter === "bestseller" ? "Bestsellers" : category ? (categories.find(c => c.slug === category)?.name || "Shop") : "Shop All Products"

  return (
    <>
      <Seo title={`${title} | SKay's Products`} description="Browse quality products at SKay's Products. Filter by category, price, and availability." />

      <section className="bg-navy py-12 md:py-16">
        <div className="container-page">
          <p className="text-primary-light font-semibold text-sm tracking-[0.16em] uppercase mb-2">Our catalogue</p>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white">{title}</h1>
          <p className="mt-3 text-white/65 max-w-2xl">Find exactly what you need. Browse, filter, and enquire about any product.</p>
        </div>
      </section>

      <section className="section-pad bg-surface !pt-8 md:!pt-10">
        <div className="container-page">
          {/* toolbar */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between mb-6">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <form onSubmit={(e) => { e.preventDefault(); update({ q: qInput.trim() || undefined }) }} className="relative flex-1 max-w-md">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search products..." className="input-field !pl-10 !py-2.5" />
              </form>
              <button onClick={() => setFiltersOpen((v) => !v)} className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-line bg-white text-sm font-semibold text-navy">
                <SlidersHorizontal size={16} /> Filters {activeFilterCount > 0 && <span className="ml-1 h-5 min-w-5 px-1 rounded-full bg-primary text-white text-[11px] inline-flex items-center justify-center">{activeFilterCount}</span>}
              </button>
            </div>
            <div className="flex items-center gap-3 justify-between sm:justify-end">
              <p className="text-sm text-slate-500">{loading ? "Loading..." : `${total} product${total === 1 ? "" : "s"}`}</p>
              <div className="relative">
                <select value={sort} onChange={(e) => update({ sort: e.target.value })} className="input-field !py-2.5 !pr-9 appearance-none text-sm min-w-[180px]">
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex gap-8 items-start">
            {/* sidebar */}
            <aside className={cn("w-full lg:w-[270px] shrink-0 lg:sticky lg:top-24", filtersOpen ? "block" : "hidden lg:block")}>
              <div className="bg-white rounded-2xl border border-line p-5 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-navy">Filters</h3>
                  {activeFilterCount > 0 && <button onClick={clearAll} className="text-xs font-semibold text-primary hover:underline">Clear all</button>}
                </div>

                <div>
                  <label className="label-text">Category</label>
                  <select value={category} onChange={(e) => update({ category: e.target.value || undefined })} className="input-field !py-2.5 text-sm">
                    <option value="">All categories</option>
                    {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="label-text">Price range (GH?)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" min="0" placeholder="Min" value={minPrice ?? ""} onChange={(e) => update({ min: e.target.value || undefined })} className="input-field !py-2.5 text-sm" />
                    <span className="text-slate-400">?</span>
                    <input type="number" min="0" placeholder="Max" value={maxPrice ?? ""} onChange={(e) => update({ max: e.target.value || undefined })} className="input-field !py-2.5 text-sm" />
                  </div>
                </div>

                <div>
                  <label className="label-text">Availability</label>
                  <select value={availability} onChange={(e) => update({ availability: e.target.value || undefined })} className="input-field !py-2.5 text-sm">
                    <option value="">Any</option>
                    <option value="in_stock">In stock</option>
                    <option value="low_stock">Low stock</option>
                    <option value="pre_order">Pre-order</option>
                    <option value="out_of_stock">Out of stock</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Collection</label>
                  <div className="space-y-2">
                    {[
                      ["", "All products"],
                      ["new", "New arrivals"],
                      ["sale", "Special offers"],
                      ["bestseller", "Bestsellers"],
                      ["featured", "Featured"],
                    ].map(([val, label]) => (
                      <label key={val} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                        <input type="radio" name="collection" checked={filter === val} onChange={() => update({ filter: val || undefined })} className="accent-primary" />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* grid */}
            <div className="flex-1 min-w-0">
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {q && <button onClick={() => update({ q: undefined })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-slate-700">Search: {q} <X size={13} /></button>}
                  {category && <button onClick={() => update({ category: undefined })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-slate-700">Category: {categories.find(c=>c.slug===category)?.name || category} <X size={13} /></button>}
                  {filter && <button onClick={() => update({ filter: undefined })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-slate-700">{filter} <X size={13} /></button>}
                  {(minPrice !== undefined || maxPrice !== undefined) && <button onClick={() => update({ min: undefined, max: undefined })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-slate-700">Price: {minPrice ?? 0} - {maxPrice ?? "?"} <X size={13} /></button>}
                  {availability && <button onClick={() => update({ availability: undefined })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-slate-700">{availability.replace("_", " ")} <X size={13} /></button>}
                </div>
              )}

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
                  {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
                </div>
              ) : products.length === 0 ? (
                <div className="bg-white rounded-2xl border border-line p-12 text-center">
                  <Package size={40} className="mx-auto text-slate-300 mb-3" />
                  <h3 className="font-semibold text-navy text-lg">No products found</h3>
                  <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">Try adjusting your search or filters. You can also browse all categories.</p>
                  <button onClick={clearAll} className="btn-primary mt-5 !py-2.5">Clear filters</button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
                    {products.map((p) => <ProductCard key={p.id} product={p} onEnquire={setEnquiryProduct} />)}
                  </div>
                  {totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-2">
                      <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} className="px-4 py-2 rounded-lg border border-line bg-white text-sm font-medium disabled:opacity-40">Previous</button>
                      <span className="text-sm text-slate-600 px-3">Page {page} of {totalPages}</span>
                      <button disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })} className="px-4 py-2 rounded-lg border border-line bg-white text-sm font-medium disabled:opacity-40">Next</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <EnquiryModal product={enquiryProduct} settings={settings} onClose={() => setEnquiryProduct(null)} />
    </>
  )
}


