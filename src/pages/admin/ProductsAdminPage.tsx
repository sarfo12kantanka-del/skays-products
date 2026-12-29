import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Search, Pencil, Trash2, Eye, EyeOff } from "lucide-react"
import { supabase } from "@/lib/supabase"
import type { Product, Category } from "@/types"
import { PageHeader, Badge, ConfirmDialog, EmptyState, Toast } from "@/components/admin/AdminUI"
import { formatPrice } from "@/utils/format"
import { Seo } from "@/components/common/Seo"

type Row = Product & { categories?: { name: string } | null }

export function ProductsAdminPage() {
  const [items, setItems] = useState<Row[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("")
  const [category, setCategory] = useState("")
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{message:string;tone:"success"|"error"}|null>(null)

  const load = async () => {
    setLoading(true)
    const [p, c] = await Promise.all([
      supabase.from("products").select("*, categories(name)").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ])
    if (p.error) setToast({message: p.error.message, tone:"error"})
    setItems((p.data as any[]) || [])
    setCategories((c.data as Category[]) || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return items.filter((p) => {
      if (q && !`${p.name} ${p.slug}`.toLowerCase().includes(q.toLowerCase())) return false
      if (status && p.status !== status) return false
      if (category && p.category_id !== category) return false
      return true
    })
  }, [items, q, status, category])

  const onDelete = async () => {
    if (!confirmId) return
    setBusy(true)
    const { error } = await supabase.from("products").delete().eq("id", confirmId)
    setBusy(false)
    setConfirmId(null)
    if (error) { setToast({message: error.message, tone:"error"}); return }
    setItems((prev) => prev.filter((p) => p.id !== confirmId))
    setToast({message:"Product deleted.", tone:"success"})
  }

  const togglePublish = async (p: Row) => {
    const next = p.status === "published" ? "draft" : "published"
    const { error } = await supabase.from("products").update({ status: next }).eq("id", p.id)
    if (error) { setToast({message: error.message, tone:"error"}); return }
    setItems((prev) => prev.map((x) => x.id === p.id ? { ...x, status: next as any } : x))
    setToast({message: next === "published" ? "Product published." : "Product moved to draft.", tone:"success"})
  }

  return (
    <>
      <Seo title="Products | Admin" />
      <PageHeader title="Products" description="Create and manage your product catalogue." action={<Link to="/admin/products/new" className="btn-primary !py-2.5"><Plus size={16}/> Add product</Link>} />

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="p-4 border-b border-line flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search products..." className="input-field !pl-9 !py-2.5" />
          </div>
          <select value={status} onChange={(e)=>setStatus(e.target.value)} className="input-field !py-2.5 md:w-44">
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <select value={category} onChange={(e)=>setCategory(e.target.value)} className="input-field !py-2.5 md:w-52">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState title="No products found" description="Add your first product or adjust your filters." action={<Link to="/admin/products/new" className="btn-primary !py-2.5"><Plus size={16}/> Add product</Link>} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Product</th>
                  <th className="text-left font-semibold px-4 py-3">Category</th>
                  <th className="text-left font-semibold px-4 py-3">Price</th>
                  <th className="text-left font-semibold px-4 py-3">Stock</th>
                  <th className="text-left font-semibold px-4 py-3">Status</th>
                  <th className="text-right font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-navy truncate max-w-[280px]">{p.name}</p>
                          <p className="text-xs text-slate-500 truncate max-w-[280px]">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{(p as any).categories?.name || "?"}</td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{formatPrice(p.price, p.currency)}</td>
                    <td className="px-4 py-3 text-slate-600">{p.stock_quantity}</td>
                    <td className="px-4 py-3">
                      <Badge tone={p.status === "published" ? "green" : p.status === "draft" ? "amber" : "slate"}>{p.status}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => togglePublish(p)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600" title={p.status === "published" ? "Unpublish" : "Publish"}>
                          {p.status === "published" ? <EyeOff size={16}/> : <Eye size={16}/>}
                        </button>
                        <Link to={`/admin/products/${p.id}/edit`} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600" title="Edit"><Pencil size={16}/></Link>
                        <button onClick={() => setConfirmId(p.id)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-red-50 text-red-600" title="Delete"><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog open={!!confirmId} title="Delete product" message="This will permanently delete the product and its image records. This action cannot be undone." onConfirm={onDelete} onCancel={() => setConfirmId(null)} busy={busy} />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </>
  )
}
