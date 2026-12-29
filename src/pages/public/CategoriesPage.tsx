import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Layers } from "lucide-react"
import { Seo } from "@/components/common/Seo"
import { fetchCategories } from "@/services/store"
import type { Category } from "@/types"

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories(true).then(setCategories).catch(() => {}).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Seo title="Categories" description="Browse product categories at SKay's Products." />
      <section className="bg-navy py-12 md:py-16">
        <div className="container-page">
          <p className="text-primary-light font-semibold text-sm tracking-[0.16em] uppercase mb-2">Browse</p>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white">Product Categories</h1>
          <p className="mt-3 text-white/65 max-w-2xl">Find what you&apos;re looking for by exploring our categories.</p>
        </div>
      </section>
      <section className="section-pad bg-surface">
        <div className="container-page">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({length:6}).map((_,i)=>(<div key={i} className="aspect-[4/3] rounded-2xl bg-slate-200 animate-pulse" />))}
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white rounded-2xl border border-line p-12 text-center">
              <Layers size={40} className="mx-auto text-slate-300 mb-3" />
              <h3 className="font-semibold text-navy text-lg">No categories yet</h3>
              <p className="text-sm text-slate-500 mt-2">Categories added in the admin dashboard will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-200 block border border-line/60">
                  <img src={cat.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80&auto=format&fit=crop"} alt={cat.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050b15]/85 via-[#050b15]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <h2 className="text-white font-display text-2xl font-bold">{cat.name}</h2>
                    {cat.description && <p className="text-white/70 text-sm mt-1 line-clamp-2">{cat.description}</p>}
                    <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-white">
                      Browse products <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
