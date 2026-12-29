import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Save, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { uploadImage } from "@/services/storage"
import type { Category } from "@/types"
import { slugify } from "@/utils/format"
import { PageHeader, EmptyState, ConfirmDialog, Toast, Badge } from "@/components/admin/AdminUI"
import { Seo } from "@/components/common/Seo"

type FormState = { id?: string; name: string; slug: string; description: string; image_url: string; is_active: boolean; display_order: number; imageFile?: File | null }

const empty: FormState = { name: "", slug: "", description: "", image_url: "", is_active: true, display_order: 0, imageFile: null }

export function CategoriesAdminPage() {
  const [items, setItems] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<FormState | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [toast, setToast] = useState<{message:string;tone:"success"|"error"}|null>(null)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from("categories").select("*").order("display_order").order("name")
    if (error) setToast({message:error.message,tone:"error"})
    setItems((data as Category[]) || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const startNew = () => setEditing({ ...empty, display_order: items.length })
  const startEdit = (c: Category) => setEditing({ id: c.id, name: c.name, slug: c.slug, description: c.description || "", image_url: c.image_url || "", is_active: c.is_active, display_order: c.display_order || 0, imageFile: null })

  const save = async () => {
    if (!editing) return
    if (!editing.name.trim()) { setToast({message:"Category name is required.", tone:"error"}); return }
    setSaving(true)
    try {
      let image_url = editing.image_url
      if (editing.imageFile) {
        const up = await uploadImage("category-images", editing.imageFile, "categories")
        image_url = up.publicUrl
      }
      const payload = {
        name: editing.name.trim(),
        slug: slugify(editing.slug || editing.name),
        description: editing.description.trim(),
        image_url: image_url || null,
        is_active: editing.is_active,
        display_order: Number(editing.display_order) || 0,
      }
      if (editing.id) {
        const { error } = await supabase.from("categories").update(payload).eq("id", editing.id)
        if (error) throw error
        setToast({message:"Category updated.", tone:"success"})
      } else {
        const { error } = await supabase.from("categories").insert(payload)
        if (error) throw error
        setToast({message:"Category created.", tone:"success"})
      }
      setEditing(null)
      await load()
    } catch (e: any) {
      setToast({message:e?.message || "Failed to save category.", tone:"error"})
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!confirmId) return
    const { error } = await supabase.from("categories").delete().eq("id", confirmId)
    setConfirmId(null)
    if (error) { setToast({message:error.message, tone:"error"}); return }
    setToast({message:"Category deleted.", tone:"success"})
    setItems((prev) => prev.filter((c) => c.id !== confirmId))
  }

  return (
    <>
      <Seo title="Categories | Admin" />
      <PageHeader title="Categories" description="Organize your products into categories." action={<button onClick={startNew} className="btn-primary !py-2.5"><Plus size={16}/> Add category</button>} />

      {editing && (
        <div className="bg-white rounded-2xl border border-line p-5 md:p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-navy">{editing.id ? "Edit category" : "New category"}</h2>
            <button onClick={() => setEditing(null)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Name *</label>
              <input className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.id ? editing.slug : slugify(e.target.value) })} />
            </div>
            <div>
              <label className="label-text">Slug</label>
              <input className="input-field" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Description</label>
              <textarea className="input-field min-h-[90px] resize-y" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Display order</label>
              <input type="number" className="input-field" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 accent-primary" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                Active (visible on website)
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Category image</label>
              <div className="flex items-start gap-4 flex-wrap">
                {(editing.image_url || editing.imageFile) && (
                  <img src={editing.imageFile ? URL.createObjectURL(editing.imageFile) : editing.image_url} alt="Category" className="h-20 w-20 rounded-xl object-cover border border-line bg-slate-50" />
                )}
                <div className="flex-1 min-w-[220px]">
                  <input type="file" accept="image/*" className="block w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary file:font-semibold hover:file:bg-primary/15" onChange={(e) => setEditing({ ...editing, imageFile: e.target.files?.[0] || null })} />
                  <p className="text-xs text-slate-500 mt-2">Optional. JPG/PNG/WEBP, max 5MB.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={save} disabled={saving} className="btn-primary !py-2.5"><Save size={16}/> {saving ? "Saving..." : "Save category"}</button>
            <button onClick={() => setEditing(null)} className="btn-outline-dark !py-2.5">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? <div className="p-8 text-sm text-slate-500">Loading categories...</div> : items.length === 0 ? (
          <div className="p-4"><EmptyState title="No categories yet" description="Create categories to organize your products." action={<button onClick={startNew} className="btn-primary !py-2.5"><Plus size={16}/> Add category</button>} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Category</th>
                  <th className="text-left font-semibold px-4 py-3">Slug</th>
                  <th className="text-left font-semibold px-4 py-3">Order</th>
                  <th className="text-left font-semibold px-4 py-3">Status</th>
                  <th className="text-right font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {items.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {c.image_url ? <img src={c.image_url} alt="" className="h-10 w-10 rounded-lg object-cover bg-slate-100 border border-line" /> : <div className="h-10 w-10 rounded-lg bg-slate-100 border border-line" />}
                        <div>
                          <p className="font-medium text-navy">{c.name}</p>
                          {c.description && <p className="text-xs text-slate-500 line-clamp-1 max-w-[320px]">{c.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.slug}</td>
                    <td className="px-4 py-3 text-slate-600">{c.display_order}</td>
                    <td className="px-4 py-3"><Badge tone={c.is_active ? "green" : "slate"}>{c.is_active ? "Active" : "Hidden"}</Badge></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => startEdit(c)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600"><Pencil size={16}/></button>
                        <button onClick={() => setConfirmId(c.id)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog open={!!confirmId} title="Delete category" message="Deleting a category will not delete products, but products in this category will become uncategorized." onConfirm={onDelete} onCancel={() => setConfirmId(null)} />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </>
  )
}
