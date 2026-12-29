import { useEffect, useMemo, useState } from "react"
import { Search, Mail, Phone, MessageCircle, Eye, CheckCircle2, Trash2, ExternalLink } from "lucide-react"
import { supabase } from "@/lib/supabase"
import type { Enquiry } from "@/types"
import { PageHeader, EmptyState, Badge, ConfirmDialog, Toast } from "@/components/admin/AdminUI"
import { Seo } from "@/components/common/Seo"
import { getWhatsAppLink } from "@/utils/format"

type Row = Enquiry & { products?: { name: string; slug: string } | null }

export function EnquiriesAdminPage() {
  const [items, setItems] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("")
  const [selected, setSelected] = useState<Row | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [toast, setToast] = useState<{message:string;tone:"success"|"error"}|null>(null)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from("enquiries").select("*, products(name, slug)").order("created_at", { ascending: false })
    if (error) setToast({message:error.message, tone:"error"})
    setItems((data as any[]) || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => items.filter((e) => {
    if (status && e.status !== status) return false
    if (q) {
      const hay = `${e.customer_name} ${e.email} ${e.phone} ${e.message} ${(e as any).products?.name || ""}`.toLowerCase()
      if (!hay.includes(q.toLowerCase())) return false
    }
    return true
  }), [items, q, status])

  const updateStatus = async (id: string, next: "new" | "read" | "resolved") => {
    const { error } = await supabase.from("enquiries").update({ status: next }).eq("id", id)
    if (error) { setToast({message:error.message,tone:"error"}); return }
    setItems((prev) => prev.map((e) => e.id === id ? { ...e, status: next } : e))
    setSelected((prev) => prev && prev.id === id ? { ...prev, status: next } : prev)
  }

  const openEnquiry = async (e: Row) => {
    setSelected(e)
    if (e.status === "new") {
      await updateStatus(e.id, "read")
    }
  }

  const onDelete = async () => {
    if (!confirmId) return
    const { error } = await supabase.from("enquiries").delete().eq("id", confirmId)
    setConfirmId(null)
    if (error) { setToast({message:error.message,tone:"error"}); return }
    setItems((prev) => prev.filter((e) => e.id !== confirmId))
    if (selected?.id === confirmId) setSelected(null)
    setToast({message:"Enquiry deleted.", tone:"success"})
  }

  return (
    <>
      <Seo title="Enquiries | Admin" />
      <PageHeader title="Enquiries" description="View and respond to customer product enquiries." />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 bg-white rounded-2xl border border-line overflow-hidden">
          <div className="p-4 border-b border-line flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search enquiries..." className="input-field !pl-9 !py-2.5" />
            </div>
            <select value={status} onChange={(e)=>setStatus(e.target.value)} className="input-field !py-2.5 sm:w-40">
              <option value="">All statuses</option>
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {loading ? <div className="p-8 text-sm text-slate-500">Loading enquiries...</div> : filtered.length === 0 ? (
            <div className="p-4"><EmptyState title="No enquiries found" description="Customer enquiries submitted from the website will appear here." /></div>
          ) : (
            <div className="divide-y divide-line/70 max-h-[70vh] overflow-y-auto">
              {filtered.map((e) => (
                <button key={e.id} onClick={() => openEnquiry(e)} className={`w-full text-left px-5 py-4 hover:bg-slate-50/70 transition-colors ${selected?.id === e.id ? "bg-primary/[0.04]" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {e.status === "new" && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                        <p className="font-medium text-navy truncate">{e.customer_name}</p>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 truncate">{(e as any).products?.name ? `Re: ${(e as any).products.name}` : "General enquiry"}</p>
                      <p className="text-sm text-slate-600 mt-1 line-clamp-2">{e.message}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge tone={e.status === "new" ? "blue" : e.status === "read" ? "amber" : "green"}>{e.status}</Badge>
                      <p className="text-[11px] text-slate-400 mt-2">{new Date(e.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl border border-line p-5 md:p-6 sticky top-24">
            {!selected ? (
              <div className="py-10 text-center text-slate-500 text-sm">
                <MessageCircle size={28} className="mx-auto text-slate-300 mb-3" />
                Select an enquiry to view details.
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Enquiry</p>
                    <h2 className="font-display text-xl font-bold text-navy mt-1">{selected.customer_name}</h2>
                    <p className="text-xs text-slate-500 mt-1">{new Date(selected.created_at).toLocaleString()}</p>
                  </div>
                  <Badge tone={selected.status === "new" ? "blue" : selected.status === "read" ? "amber" : "green"}>{selected.status}</Badge>
                </div>

                <div className="space-y-3 text-sm">
                  {selected.phone && <div className="flex items-center gap-2 text-slate-700"><Phone size={15} className="text-slate-400" /> <a className="hover:text-primary" href={`tel:${selected.phone}`}>{selected.phone}</a></div>}
                  {selected.email && <div className="flex items-center gap-2 text-slate-700"><Mail size={15} className="text-slate-400" /> <a className="hover:text-primary break-all" href={`mailto:${selected.email}`}>{selected.email}</a></div>}
                  {(selected as any).products?.name && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <ExternalLink size={15} className="text-slate-400" />
                      <a className="hover:text-primary" href={`/products/${(selected as any).products.slug}`} target="_blank" rel="noreferrer">Product: {(selected as any).products.name}</a>
                    </div>
                  )}
                </div>

                <div className="mt-5 p-4 bg-surface rounded-xl border border-line/70">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Message</p>
                  <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{selected.message}</p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {selected.phone && (
                    <a href={getWhatsAppLink(selected.phone, `Hi ${selected.customer_name}, thank you for contacting SKay's Products.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#25D366]/10 text-[#128C4A] text-sm font-semibold hover:bg-[#25D366]/20">
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                  )}
                  {selected.email && (
                    <a href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: Your enquiry - SKay's Products")}`} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200">
                      <Mail size={15} /> Email
                    </a>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-line flex flex-wrap gap-2">
                  {selected.status !== "read" && <button onClick={() => updateStatus(selected.id, "read")} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-line text-sm font-medium hover:bg-slate-50"><Eye size={15}/> Mark read</button>}
                  {selected.status !== "resolved" && <button onClick={() => updateStatus(selected.id, "resolved")} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-line text-sm font-medium hover:bg-slate-50"><CheckCircle2 size={15}/> Resolve</button>}
                  {selected.status !== "new" && <button onClick={() => updateStatus(selected.id, "new")} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-line text-sm font-medium hover:bg-slate-50">Mark unread</button>}
                  <button onClick={() => setConfirmId(selected.id)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 ml-auto"><Trash2 size={15}/> Delete</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog open={!!confirmId} title="Delete enquiry" message="This enquiry will be permanently deleted." onConfirm={onDelete} onCancel={() => setConfirmId(null)} />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </>
  )
}
