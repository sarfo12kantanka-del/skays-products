import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, ShieldCheck, BadgeDollarSign, Headphones, Sparkles, Star, ChevronRight, Mail, Package } from "lucide-react"
import { Seo } from "@/components/common/Seo"
import { ProductCard, ProductCardSkeleton } from "@/components/products/ProductCard"
import { EnquiryModal } from "@/components/products/EnquiryModal"
import { fetchProducts, fetchCategories, fetchBanners, fetchSiteSettings, subscribeNewsletter } from "@/services/store"
import type { ProductWithImages, Category, Banner, SiteSettings } from "@/types"
import { cn } from "@/utils/format"

const benefits = [
  { icon: Sparkles, title: "Quality Products", desc: "Carefully selected items you can rely on every day." },
  { icon: BadgeDollarSign, title: "Affordable Prices", desc: "Honest pricing that gives you real value for money." },
  { icon: ShieldCheck, title: "Secure Enquiries", desc: "Your details are handled safely and never shared." },
  { icon: Headphones, title: "Customer Support", desc: "Friendly help whenever you need product information." },
]

const fallbackHero = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&q=80&auto=format&fit=crop"
const fallbackPromo = "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1600&q=80&auto=format&fit=crop"

export function HomePage() {
  const [featured, setFeatured] = useState<ProductWithImages[]>([])
  const [newArrivals, setNewArrivals] = useState<ProductWithImages[]>([])
  const [bestsellers, setBestsellers] = useState<ProductWithImages[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [enquiryProduct, setEnquiryProduct] = useState<ProductWithImages | null>(null)
  const [activeBanner, setActiveBanner] = useState(0)
  const [email, setEmail] = useState("")
  const [newsStatus, setNewsStatus] = useState<"idle"|"saving"|"done"|"error">("idle")

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [f, n, b, c, ba, s] = await Promise.all([
          fetchProducts({ featured: true, limit: 8 }),
          fetchProducts({ newArrival: true, limit: 4 }),
          fetchProducts({ bestseller: true, limit: 4 }),
          fetchCategories(true),
          fetchBanners(true),
          fetchSiteSettings(),
        ])
        if (!mounted) return
        setFeatured(f.items)
        setNewArrivals(n.items)
        setBestsellers(b.items)
        setCategories(c)
        setBanners(ba)
        setSettings(s)
      } catch (e) {
        console.error(e)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return
    const t = setInterval(() => setActiveBanner((i) => (i + 1) % banners.length), 5000)
    return () => clearInterval(t)
  }, [banners.length])

  const hero = banners[activeBanner]
  const heroTitle = hero?.title || "Discover Quality\nProducts You'll Love"
  const heroSubtitle = hero?.subtitle || "Shop the latest electronics, accessories, and lifestyle essentials ? handpicked for quality and value, right here in Ghana."
  const heroImage = hero?.image_url || fallbackHero
  const heroCta = hero?.button_text || "Explore Products"
  const heroLink = hero?.button_link || "/shop"

  const onSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setNewsStatus("saving")
    try {
      await subscribeNewsletter(email.trim())
      setNewsStatus("done")
      setEmail("")
    } catch {
      setNewsStatus("error")
    }
  }

  return (
    <>
      <Seo title="SKay's Products | Quality Electronics & Lifestyle Essentials in Ghana" description="Discover quality electronics, accessories, and lifestyle products at honest prices. Browse the SKay's Products catalogue and enquire easily." />

      {/* HERO */}
      <section className="relative bg-navy overflow-hidden min-h-[560px] md:min-h-[640px] flex items-center">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050b15] via-[#061326]/90 to-[#061326]/30" />
          <div className="absolute -top-24 -right-24 w-[500px] h-[500px] rounded-full bg-primary/25 blur-[120px]" />
          <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] rounded-full bg-blue-400/10 blur-[100px]" />
        </div>
        <div className="container-page relative py-16 md:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-primary-light font-semibold text-sm tracking-[0.18em] uppercase mb-5">
              <span className="h-px w-8 bg-primary-light" /> SKay&apos;s Products
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-[1.08] tracking-tight whitespace-pre-line">
              {heroTitle}
            </h1>
            <p className="mt-6 text-lg text-white/72 leading-relaxed max-w-xl">
              {heroSubtitle}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link to={heroLink} className="btn-primary !px-8 !py-4 !text-base">
                {heroCta} <ArrowRight size={18} />
              </Link>
              <Link to="/categories" className="btn-outline !px-8 !py-4 !text-base">
                Browse Categories
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/60">
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-green-400" />Quality guaranteed</span>
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-green-400" />Honest prices</span>
              <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-green-400" />Friendly support</span>
            </div>
          </div>
        </div>
        {banners.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button key={i} aria-label={`Go to slide ${i + 1}`} onClick={() => setActiveBanner(i)} className={cn("h-2 rounded-full transition-all", i === activeBanner ? "w-7 bg-primary" : "w-2 bg-white/35 hover:bg-white/60")} />
            ))}
          </div>
        )}
      </section>

      {/* BENEFITS */}
      <section className="bg-surface border-y border-line/60">
        <div className="container-page py-8 md:py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {benefits.map((b) => {
              const Icon = b.icon
              return (
                <div key={b.title} className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy text-[15px]">{b.title}</h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">Browse by category</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-navy">Shop by Category</h2>
            </div>
            <Link to="/categories" className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
            {(categories.length ? categories : [
              { id: "1", name: "Electronics", slug: "electronics", image_url: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&q=80&auto=format&fit=crop", description: "", is_active: true, display_order: 0, created_at: "", updated_at: "" },
              { id: "2", name: "Mobile Accessories", slug: "mobile-accessories", image_url: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600&q=80&auto=format&fit=crop", description: "", is_active: true, display_order: 1, created_at: "", updated_at: "" },
              { id: "3", name: "Home & Lifestyle", slug: "home-lifestyle", image_url: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80&auto=format&fit=crop", description: "", is_active: true, display_order: 2, created_at: "", updated_at: "" },
              { id: "4", name: "Fashion & Accessories", slug: "fashion-accessories", image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&auto=format&fit=crop", description: "", is_active: true, display_order: 3, created_at: "", updated_at: "" },
              { id: "5", name: "Gaming", slug: "gaming", image_url: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600&q=80&auto=format&fit=crop", description: "", is_active: true, display_order: 4, created_at: "", updated_at: "" },
            ] as Category[]).slice(0, 5).map((cat) => (
              <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-slate-200 block">
                <img src={cat.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&auto=format&fit=crop"} alt={cat.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050b15]/85 via-[#050b15]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                  <h3 className="text-white font-semibold text-base md:text-lg leading-snug">{cat.name}</h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                    Shop now <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">Handpicked for you</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-navy">Featured Products</h2>
              <p className="mt-3 text-slate-600 max-w-2xl">Explore our most popular picks ? quality products chosen for performance, style, and value.</p>
            </div>
            <Link to="/shop" className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark">
              View all products <ChevronRight size={16} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {featured.map((p) => <ProductCard key={p.id} product={p} onEnquire={setEnquiryProduct} />)}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-line p-10 text-center">
              <Package size={36} className="mx-auto text-slate-300 mb-3" />
              <h3 className="font-semibold text-navy">No featured products yet</h3>
              <p className="text-sm text-slate-500 mt-1">Products you mark as featured in the admin dashboard will appear here.</p>
              <Link to="/shop" className="btn-primary mt-5 !py-2.5">Browse all products</Link>
            </div>
          )}
          <div className="mt-8 text-center sm:hidden">
            <Link to="/shop" className="btn-outline-dark">View all products</Link>
          </div>
        </div>
      </section>

      {/* PROMO BANNER */}
      <section className="relative bg-navy overflow-hidden">
        <div className="absolute inset-0">
          <img src={fallbackPromo} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-transparent" />
        </div>
        <div className="container-page relative py-16 md:py-24">
          <div className="max-w-xl">
            <p className="text-primary-light font-semibold text-sm tracking-[0.16em] uppercase mb-3">Special offer</p>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight">Upgrade Your Everyday Tech</h2>
            <p className="mt-4 text-white/72 text-lg leading-relaxed">From premium audio to smart accessories ? find the right products at the right price.</p>
            <Link to="/shop?filter=sale" className="btn-primary mt-8 !px-8">Shop Special Offers <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS & BESTSELLERS */}
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-10">
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">Just in</p>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">New Arrivals</h2>
                </div>
                <Link to="/shop?filter=new" className="text-sm font-semibold text-primary hover:text-primary-dark inline-flex items-center gap-1">See all <ChevronRight size={15} /></Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {loading ? Array.from({ length: 2 }).map((_, i) => <ProductCardSkeleton key={i} />)
                  : (newArrivals.length ? newArrivals : featured.slice(0, 2)).map((p) => <ProductCard key={p.id} product={p} onEnquire={setEnquiryProduct} />)}
                {!loading && newArrivals.length === 0 && featured.length === 0 && (
                  <p className="text-sm text-slate-500 col-span-2">New arrivals will appear here once added.</p>
                )}
              </div>
            </div>
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">Customer favourites</p>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">Bestsellers</h2>
                </div>
                <Link to="/shop?filter=bestseller" className="text-sm font-semibold text-primary hover:text-primary-dark inline-flex items-center gap-1">See all <ChevronRight size={15} /></Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {loading ? Array.from({ length: 2 }).map((_, i) => <ProductCardSkeleton key={i} />)
                  : (bestsellers.length ? bestsellers : featured.slice(2, 4)).map((p) => <ProductCard key={p.id} product={p} onEnquire={setEnquiryProduct} />)}
                {!loading && bestsellers.length === 0 && featured.length < 3 && (
                  <p className="text-sm text-slate-500 col-span-2">Bestsellers will appear here once added.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER / UPDATES */}
      <section className="bg-surface border-t border-line/60">
        <div className="container-page py-14 md:py-16">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">Stay in the loop</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-navy">Get Updates & New Arrivals</h2>
            <p className="mt-3 text-slate-600">Be the first to know when new products land and special offers go live.</p>
            {newsStatus === "done" ? (
              <div className="mt-6 inline-flex items-center gap-2 text-green-700 bg-green-50 px-5 py-3 rounded-xl text-sm font-medium">
                <Star size={16} /> Thanks! You&apos;re on the list.
              </div>
            ) : (
              <form onSubmit={onSubscribe} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <div className="relative flex-1">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email address" className="input-field !pl-10" />
                </div>
                <button type="submit" disabled={newsStatus === "saving"} className="btn-primary">
                  {newsStatus === "saving" ? "Saving..." : "Subscribe"}
                </button>
              </form>
            )}
            {newsStatus === "error" && <p className="mt-3 text-sm text-red-600">Could not save your email right now. Please try again.</p>}
            <p className="mt-4 text-xs text-slate-500">No spam. Just product updates from SKay&apos;s Products.</p>
          </div>
        </div>
      </section>

      <EnquiryModal product={enquiryProduct} settings={settings} onClose={() => setEnquiryProduct(null)} />
    </>
  )
}

