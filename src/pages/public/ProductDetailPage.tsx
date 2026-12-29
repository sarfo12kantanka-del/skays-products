import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { ChevronRight, CheckCircle2, XCircle, Clock, Package, Share2, MessageCircle, Tag, ShieldCheck } from "lucide-react"
import { Seo } from "@/components/common/Seo"
import { ProductCard } from "@/components/products/ProductCard"
import { EnquiryModal } from "@/components/products/EnquiryModal"
import { fetchProductBySlug, fetchRelatedProducts, fetchSiteSettings } from "@/services/store"
import type { ProductWithImages, SiteSettings } from "@/types"
import { formatPrice, getPrimaryImage, parseSpecifications, cn } from "@/utils/format"

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<ProductWithImages | null>(null)
  const [related, setRelated] = useState<ProductWithImages[]>([])
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [enquiryProduct, setEnquiryProduct] = useState<ProductWithImages | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!slug) return
      setLoading(true)
      setNotFound(false)
      try {
        const [p, s] = await Promise.all([fetchProductBySlug(slug), fetchSiteSettings()])
        if (!mounted) return
        setSettings(s)
        if (!p) { setNotFound(true); setProduct(null); return }
        setProduct(p)
        setActiveImage(0)
        fetchRelatedProducts(p, 4).then((r) => { if (mounted) setRelated(r) }).catch(() => {})
      } catch (e) {
        console.error(e)
        if (mounted) setNotFound(true)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [slug])

  const share = async () => {
    const url = window.location.href
    if (navigator.share && product) {
      try { await navigator.share({ title: product.name, text: product.short_description || product.name, url }) } catch {}
    } else {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) {
    return (
      <div className="container-page py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square bg-slate-200 rounded-2xl" />
          <div className="space-y-4 py-4">
            <div className="h-3 w-24 bg-slate-200 rounded" />
            <div className="h-8 w-3/4 bg-slate-200 rounded" />
            <div className="h-6 w-32 bg-slate-200 rounded" />
            <div className="h-24 w-full bg-slate-100 rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="container-page py-20 text-center">
        <Package size={48} className="mx-auto text-slate-300 mb-4" />
        <h1 className="font-display text-3xl font-bold text-navy">Product not found</h1>
        <p className="mt-2 text-slate-600">This product may have been removed or is no longer available.</p>
        <Link to="/shop" className="btn-primary mt-6">Back to shop</Link>
      </div>
    )
  }

  const images = [...(product.product_images || [])].sort((a, b) => (a.is_primary === b.is_primary ? a.display_order - b.display_order : a.is_primary ? -1 : 1))
  const mainImage = images[activeImage]?.image_url || getPrimaryImage(product.product_images)
  const specs = parseSpecifications(product.specifications)
  const _outOfStock = product.availability_status === "out_of_stock"
  const availabilityLabel = {
    in_stock: { text: "In stock", icon: CheckCircle2, cls: "text-green-700 bg-green-50" },
    low_stock: { text: "Low stock", icon: Clock, cls: "text-amber-700 bg-amber-50" },
    pre_order: { text: "Pre-order", icon: Clock, cls: "text-blue-700 bg-blue-50" },
    out_of_stock: { text: "Out of stock", icon: XCircle, cls: "text-slate-600 bg-slate-100" },
  }[product.availability_status] || { text: product.availability_status, icon: Package, cls: "text-slate-600 bg-slate-100" }
  const AvIcon = availabilityLabel.icon

  return (
    <>
      <Seo title={product.name} description={product.short_description || product.description?.slice(0, 160)} image={mainImage} />

      <div className="bg-surface border-b border-line/60">
        <div className="container-page py-4 text-sm text-slate-500 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          {product.categories?.slug && (<><ChevronRight size={14} /><Link to={`/shop?category=${product.categories.slug}`} className="hover:text-primary">{product.categories.name}</Link></>)}
          <ChevronRight size={14} />
          <span className="text-slate-700 font-medium truncate max-w-[240px]">{product.name}</span>
        </div>
      </div>

      <section className="section-pad bg-white !pt-8 md:!pt-12">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-14">
            {/* Gallery */}
            <div>
              <div className="relative aspect-square bg-[#f6f7f9] rounded-2xl overflow-hidden border border-line/70">
                <img src={mainImage} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
                {product.is_on_sale && <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-sale text-white text-xs font-bold uppercase tracking-wide">Sale</span>}
                {product.is_new_arrival && !product.is_on_sale && <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-primary text-white text-xs font-bold uppercase tracking-wide">New</span>}
              </div>
              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-5 gap-3">
                  {images.slice(0, 5).map((img, i) => (
                    <button key={img.id} onClick={() => setActiveImage(i)} className={cn("aspect-square rounded-xl overflow-hidden border-2 transition-all bg-[#f6f7f9]", i === activeImage ? "border-primary" : "border-transparent hover:border-slate-300")}>
                      <img src={img.image_url} alt={img.alt_text || product.name} className="w-full h-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="py-1">
              <p className="text-primary font-semibold text-sm tracking-[0.14em] uppercase">{product.categories?.name || "Product"}</p>
              <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-navy leading-tight">{product.name}</h1>

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <span className="text-3xl font-bold text-navy">{formatPrice(product.price, product.currency)}</span>
                {product.previous_price && Number(product.previous_price) > Number(product.price) && (
                  <>
                    <span className="text-lg text-slate-400 line-through">{formatPrice(product.previous_price, product.currency)}</span>
                    <span className="px-2.5 py-1 rounded-full bg-red-50 text-sale text-xs font-bold">
                      Save {formatPrice(Number(product.previous_price) - Number(product.price), product.currency)}
                    </span>
                  </>
                )}
              </div>

              <div className="mt-4">
                <span className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium", availabilityLabel.cls)}>
                  <AvIcon size={16} /> {availabilityLabel.text}
                </span>
              </div>

              {product.short_description && (
                <p className="mt-6 text-slate-700 leading-relaxed text-[15px]">{product.short_description}</p>
              )}

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button onClick={() => setEnquiryProduct(product)} className="btn-primary !py-3.5 !px-8 flex-1 sm:flex-none">
                  <MessageCircle size={18} /> Enquire Now
                </button>
                <button onClick={share} className="btn-outline-dark !py-3.5">
                  <Share2 size={18} /> {copied ? "Link copied!" : "Share"}
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface text-slate-700">
                  <ShieldCheck size={18} className="text-primary shrink-0" />
                  <span>Quality checked product</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface text-slate-700">
                  <MessageCircle size={18} className="text-primary shrink-0" />
                  <span>Fast response to enquiries</span>
                </div>
              </div>

              {product.tags && product.tags.length > 0 && (
                <div className="mt-6 flex items-start gap-2 flex-wrap">
                  <Tag size={15} className="text-slate-400 mt-1" />
                  {product.tags.map((t) => (
                    <span key={t} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs">{t}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Description / specs */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className={cn("lg:col-span-2", specs.length === 0 && "lg:col-span-3")}>
              <div className="bg-surface rounded-2xl p-6 md:p-8 border border-line/60">
                <h2 className="font-display text-2xl font-bold text-navy mb-4">Product Description</h2>
                <div className="text-slate-700 leading-relaxed whitespace-pre-line text-[15px]">
                  {product.description || product.short_description || "No description available for this product yet."}
                </div>
              </div>
            </div>
            {specs.length > 0 && (
              <div>
                <div className="bg-surface rounded-2xl p-6 md:p-8 border border-line/60">
                  <h2 className="font-display text-xl font-bold text-navy mb-4">Specifications</h2>
                  <dl className="space-y-0">
                    {specs.map((s, i) => (
                      <div key={i} className="flex justify-between gap-4 py-3 border-b border-line/70 last:border-0 text-sm">
                        <dt className="text-slate-500">{s.label}</dt>
                        <dd className="text-navy font-medium text-right">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            )}
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="mt-16">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">You may also like</p>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">Related Products</h2>
                </div>
                <Link to={product.categories?.slug ? `/shop?category=${product.categories.slug}` : "/shop"} className="text-sm font-semibold text-primary hover:text-primary-dark">View more</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {related.map((p) => <ProductCard key={p.id} product={p} onEnquire={setEnquiryProduct} />)}
              </div>
            </div>
          )}
        </div>
      </section>

      <EnquiryModal product={enquiryProduct} settings={settings} onClose={() => setEnquiryProduct(null)} />
    </>
  )
}

