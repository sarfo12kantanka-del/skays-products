import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Package, PackageCheck, PackageX, FolderTree, MessageSquare, MailWarning, Plus, ArrowRight } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { PageHeader, StatCard } from "@/components/admin/AdminUI"
import { formatPrice } from "@/utils/format"
import type { Product, Enquiry } from "@/types"
import { Seo } from "@/components/common/Seo"

export function DashboardPage() {
  const [stats, setStats] = useState({ products: 0, published: 0, outOfStock: 0, categories: 0, enquiries: 0, unread: 0 })
  const [recentProducts, setRecentProducts] = useState<Product[]>([])
  const [recentEnquiries, setRecentEnquiries] = useState<(Enquiry & { products?: { name: string } | null })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [pAll, pPub, pOos, cats, enqAll, enqUnread, recentP, recentE] = await Promise.all([
          supabase.from("products").select("id", { count: "exact", head: true }),
          supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "published"),
          supabase.from("products").select("id", { count: "exact", head: true }).eq("availability_status", "out_of_stock"),
          supabase.from("categories").select("id", { count: "exact", head: true }),
          supabase.from("enquiries").select("id", { count: "exact", head: true }),
          supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
          supabase.from("products").select("*").order("created_at", { ascending: false }).limit(5),
          supabase.from("enquiries").select("*, products(name)").order("created_at", { ascending: false }).limit(5),
        ])
        if (!mounted) return
        setStats({
          products: pAll.count || 0,
          published: pPub.count || 0,
          outOfStock: pOos.count || 0,
          categories: cats.count || 0,
          enquiries: enqAll.count || 0,
          unread: enqUnread.count || 0,
        })
        setRecentProducts((recentP.data as Product[]) || [])
        setRecentEnquiries((recentE.data as any[]) || [])
      } catch (e) {
        console.error(e)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  return (
    <>
      <Seo title="Dashboard | Admin" />
      <PageHeader
        title="Dashboard"
        description="Overview of your catalogue and customer enquiries."
        action={<Link to="/admin/products/new" className="btn-primary !py-2.5"><Plus size={16} /> Add product</Link>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total products" value={loading ? "?" : stats.products} icon={Package} tone="blue" />
        <StatCard label="Published products" value={loading ? "?" : stats.published} icon={PackageCheck} tone="green" />
        <StatCard label="Out of stock" value={loading ? "?" : stats.outOfStock} icon={PackageX} tone="amber" />
        <StatCard label="Categories" value={loading ? "?" : stats.categories} icon={FolderTree} tone="slate" />
        <StatCard label="Total enquiries" value={loading ? "?" : stats.enquiries} icon={MessageSquare} tone="blue" />
        <StatCard label="Unread enquiries" value={loading ? "?" : stats.unread} icon={MailWarning} tone="red" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="font-semibold text-navy">Recent products</h2>
            <Link to="/admin/products" className="text-sm font-semibold text-primary inline-flex items-center gap-1">All products <ArrowRight size={14} /></Link>
          </div>
          <div className="divide-y divide-line/70">
            {loading ? <div className="p-6 text-sm text-slate-500">Loading...</div> : recentProducts.length === 0 ? <div className="p-6 text-sm text-slate-500">No products yet.</div> : recentProducts.map((p) => (
              <div key={p.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <Link to={`/admin/products/${p.id}/edit`} className="font-medium text-navy hover:text-primary truncate block">{p.name}</Link>
                  <p className="text-xs text-slate-500 mt-0.5">{formatPrice(p.price, p.currency)} ? {p.status}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${p.status === "published" ? "bg-green-50 text-green-700" : p.status === "draft" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{p.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="font-semibold text-navy">Recent enquiries</h2>
            <Link to="/admin/enquiries" className="text-sm font-semibold text-primary inline-flex items-center gap-1">All enquiries <ArrowRight size={14} /></Link>
          </div>
          <div className="divide-y divide-line/70">
            {loading ? <div className="p-6 text-sm text-slate-500">Loading...</div> : recentEnquiries.length === 0 ? <div className="p-6 text-sm text-slate-500">No enquiries yet.</div> : recentEnquiries.map((e) => (
              <div key={e.id} className="px-5 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-navy truncate">{e.customer_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{(e as any).products?.name ? `Re: ${(e as any).products.name}` : "General enquiry"} ? {new Date(e.created_at).toLocaleDateString()}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${e.status === "new" ? "bg-blue-50 text-primary" : e.status === "read" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"}`}>{e.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
