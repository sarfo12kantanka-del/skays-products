import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Save, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { uploadImage } from "@/services/storage"
import type { Banner } from "@/types"
import { PageHeader, EmptyState, ConfirmDialog, Toast, Badge } from "@/components/admin/AdminUI"
import { Seo } from "@/components/common/Seo"

type FormState = { id?: string; title: string; subtitle: string; image_url: string; button_text: string; button_link: string; is_active: boolean; display_order: number; imageFile?: File | null }
const empty: FormState = { title: "", subtitle: "", image_url: "", button_text: "Shop Now", button_link: "/shop", is_active: true, display_order: 0, imageFile: null }

export function BannersAdminPage() {
  const [items, setItems] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<FormState | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [toast, setToast] = useState<{message:string;tone:"success"|"error"}|null>(null)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from("banners").select("*").order("display_order").order("created_at", { ascending: false })
    if (error) setToast({message:error.message,tone:"error"})
    setItems((data as Banner[]) || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const startNew = () => setEditing({ ...empty, display_order: items.length })
  const startEdit = (b: Banner) => setEditing({ id: b.id, title: b.title, subtitle: b.subtitle || "", image_url: b.image_url || "", button_text: b.button_text || "Shop Now", button_link: b.button_link || "/shop", is_active: b.is_active, display_order: b.display_order || 0, imageFile: null })

  const save = async () => {
    if (!editing) return
    if (!editing.title.trim()) { setToast({message:"Banner title is required.", tone:"error"}); return }
    setSaving(true)
    try {
      let image_url = editing.image_url
      if (editing.imageFile) {
        const up = await uploadImage("banners", editing.imageFile, "banners")
        image_url = up.publicUrl
      }
      const payload = {
        title: editing.title.trim(),
        subtitle: editing.subtitle.trim(),
        image_url: image_url || "",
        button_text: editing.button_text.trim() || "Shop Now",
        button_link: editing.button_link.trim() || "/shop",
        is_active: editing.is_active,
        display_order: Number(editing.display_order) || 0,
      }
      if (editing.id) {
        const { error } = await supabase.from("banners").update(payload).eq("id", editing.id)
        if (error) throw error
        setToast({message:"Banner updated.", tone:"success"})
      } else {
        const { error } = await supabase.from("banners").insert(payload)
        if (error) throw error
        setToast({message:"Banner created.", tone:"success"})
      }
      setEditing(null)
      await load()
    } catch (e: any) {
      setToast({message:e?.message || "Failed to save banner.", tone:"error"})
    } finally { setSaving(false) }
  }

  const onDelete = async () => {
    if (!confirmId) return
    const { error } = await supabase.from("banners").delete().eq("id", confirmId)
    setConfirmId(null)
    if (error) { setToast({message:error.message, tone:"error"}); return }
    setToast({message:"Banner deleted.", tone:"success"})
    setItems((prev) => prev.filter((b) => b.id !== confirmId))
  }

  return (
    <>
      <Seo title="Banners | Admin" />
      <PageHeader title="Banners" description="Manage homepage hero and promotional banners." action={<button onClick={startNew} className="btn-primary !py-2.5"><Plus size={16}/> Add banner</button>} />

      {editing && (
        <div className="bg-white rounded-2xl border border-line p-5 md:p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-navy">{editing.id ? "Edit banner" : "New banner"}</h2>
            <button onClick={() => setEditing(null)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label-text">Title *</label>
              <input className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="e.g. Discover Quality Products You'll Love" />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Subtitle</label>
              <textarea className="input-field min-h-[90px] resize-y" value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} placeholder="Short supporting message" />
            </div>
            <div>
              <label className="label-text">Button text</label>
              <input className="input-field" value={editing.button_text} onChange={(e) => setEditing({ ...editing, button_text: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Button link</label>
              <input className="input-field" value={editing.button_link} onChange={(e) => setEditing({ ...editing, button_link: e.target.value })} placeholder="/shop" />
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
              <label className="label-text">Banner image</label>
              <div className="flex items-start gap-4 flex-wrap">
                {(editing.image_url || editing.imageFile) && (
                  <img src={editing.imageFile ? URL.createObjectURL(editing.imageFile) : editing.image_url} alt="Banner" className="h-28 w-48 rounded-xl object-cover border border-line bg-slate-50" />
                )}
                <div className="flex-1 min-w-[220px]">
                  <input type="file" accept="image/*" className="block w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary file:font-semibold hover:file:bg-primary/15" onChange={(e) => setEditing({ ...editing, imageFile: e.target.files?.[0] || null })} />
                  <p className="text-xs text-slate-500 mt-2">Recommended: wide image (1600x700+). Max 7MB.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={save} disabled={saving} className="btn-primary !py-2.5"><Save size={16}/> {saving ? "Saving..." : "Save banner"}</button>
            <button onClick={() => setEditing(null)} className="btn-outline-dark !py-2.5">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? <div className="p-8 text-sm text-slate-500">Loading banners...</div> : items.length === 0 ? (
          <div className="p-4"><EmptyState title="No banners yet" description="Add a homepage banner to highlight promotions or featured collections." action={<button onClick={startNew} className="btn-primary !py-2.5"><Plus size={16}/> Add banner</button>} /></div>
        ) : (
          <div className="divide-y divide-line/70">
            {items.map((b) => (
              <div key={b.id} className="p-4 md:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                <div className="h-24 w-full sm:w-40 rounded-xl bg-slate-100 border border-line overflow-hidden shrink-0">
                  {b.image_url ? <img src={b.image_url} alt={b.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No image</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-navy">{b.title}</h3>
                    <Badge tone={b.is_active ? "green" : "slate"}>{b.is_active ? "Active" : "Hidden"}</Badge>
                  </div>
                  {b.subtitle && <p className="text-sm text-slate-600 mt-1 line-clamp-2">{b.subtitle}</p>}
                  <p className="text-xs text-slate-500 mt-2">Button: {b.button_text} ? {b.button_link} ? Order: {b.display_order}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => startEdit(b)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600"><Pencil size={16}/></button>
                  <button onClick={() => setConfirmId(b.id)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={16}/></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog open={!!confirmId} title="Delete banner" message="This banner will be removed from the website." onConfirm={onDelete} onCancel={() => setConfirmId(null)} />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </>
  )
}
