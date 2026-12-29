import { Link } from "react-router-dom"
import { ArrowRight, MessageCircle } from "lucide-react"
import type { ProductWithImages } from "@/types"
import { formatPrice, getPrimaryImage, cn } from "@/utils/format"

type Props = {
  product: ProductWithImages
  onEnquire?: (product: ProductWithImages) => void
}

export function ProductCard({ product, onEnquire }: Props) {
  const img = getPrimaryImage(product.product_images)
  const outOfStock = product.availability_status === "out_of_stock"
  const badge =
    outOfStock ? { label: "Out of Stock", cls: "bg-slate-700 text-white" } :
    product.is_on_sale ? { label: "Sale", cls: "bg-sale text-white" } :
    product.is_new_arrival ? { label: "New", cls: "bg-primary text-white" } :
    product.is_bestseller ? { label: "Bestseller", cls: "bg-amber-500 text-white" } :
    null

  return (
    <div className="group bg-white rounded-2xl border border-line/80 overflow-hidden hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/4] bg-[#f6f7f9] overflow-hidden">
        <img
          src={img}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {badge && (
          <span className={cn("absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide", badge.cls)}>
            {badge.label}
          </span>
        )}
        {product.is_featured && !badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-navy text-white">
            Featured
          </span>
        )}
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary mb-1.5">
          {product.categories?.name || "Product"}
        </p>
        <Link to={`/products/${product.slug}`} className="block">
          <h3 className="font-semibold text-navy text-[15px] leading-snug line-clamp-2 group-hover:text-primary transition-colors min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-navy">{formatPrice(product.price, product.currency)}</span>
          {product.previous_price && Number(product.previous_price) > Number(product.price) && (
            <span className="text-sm text-slate-400 line-through">{formatPrice(product.previous_price, product.currency)}</span>
          )}
        </div>
        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-line/70">
          <Link
            to={`/products/${product.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-navy hover:text-primary transition-colors py-2"
          >
            View Details <ArrowRight size={15} />
          </Link>
          <button
            onClick={() => onEnquire?.(product)}
            className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-primary bg-primary/6 hover:bg-primary/12 px-3.5 py-2 rounded-lg transition-colors"
            aria-label={`Enquire about ${product.name}`}
          >
            <MessageCircle size={15} />
            <span className="hidden sm:inline">Enquire</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-line/80 overflow-hidden animate-pulse">
      <div className="aspect-[4/4] bg-slate-200" />
      <div className="p-4 space-y-3">
        <div className="h-2.5 w-20 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-200 rounded" />
        <div className="h-4 w-2/3 bg-slate-200 rounded" />
        <div className="h-5 w-24 bg-slate-200 rounded mt-2" />
        <div className="h-9 w-full bg-slate-100 rounded mt-3" />
      </div>
    </div>
  )
}
