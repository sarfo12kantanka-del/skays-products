import { useEffect, useState } from "react"
import { Save } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { uploadImage } from "@/services/storage"
import type { SiteSettings, SocialLinks } from "@/types"
import { PageHeader, Toast } from "@/components/admin/AdminUI"
import { Seo } from "@/components/common/Seo"

const defaultSettings: Partial<SiteSettings> = {
  business_name: "SKay's Products",
  business_description: "Your trusted destination for quality electronics, accessories, and lifestyle essentials in Ghana.",
  logo_url: "",
  phone: "",
  whatsapp: "",
  email: "",
  location: "Accra, Ghana",
  currency: "GHS",
  about_content: "",
  social_links: { facebook: "", instagram: "", x: "", tiktok: "" } as any,
}

export function SettingsAdminPage() {
  const [settings, setSettings] = useState<Partial<SiteSettings>>(defaultSettings)
  const [rowId, setRowId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{message:string;tone:"success"|"error"}|null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle()
      if (!mounted) return
      if (error) setToast({message:error.message, tone:"error"})
      if (data) { setSettings({ ...defaultSettings, ...(data as any) }); setRowId((data as any).id) }
      setLoading(false)
    }
    load()
    return () => { mounted = false }
  }, [])

  const setSocial = (key: keyof SocialLinks, value: string) => {
    setSettings((prev) => ({ ...prev, social_links: { ...((prev.social_links as any) || {}), [key]: value } }))
  }

  const save = async () => {
    setSaving(true)
    try {
      let logo_url = settings.logo_url || ""
      if (logoFile) {
        const up = await uploadImage("branding", logoFile, "logo")
        logo_url = up.publicUrl
      }
      const payload = {
        business_name: settings.business_name || "SKay's Products",
        business_description: settings.business_description || "",
        logo_url: logo_url || null,
        phone: settings.phone || "",
        whatsapp: settings.whatsapp || "",
        email: settings.email || "",
        location: settings.location || "",
        currency: settings.currency || "GHS",
        social_links: (settings.social_links as any) || {},
        about_content: settings.about_content || "",
      }
      if (rowId) {
        const { error } = await supabase.from("site_settings").update(payload).eq("id", rowId)
        if (error) throw error
      } else {
        const { data, error } = await supabase.from("site_settings").insert(payload).select("id").single()
        if (error) throw error
        setRowId((data as any).id)
      }
      setSettings((prev) => ({ ...prev, logo_url }))
      setLogoFile(null)
      setToast({message:"Settings saved.", tone:"success"})
    } catch (e: any) {
      setToast({message:e?.message || "Failed to save settings.", tone:"error"})
    } finally { setSaving(false) }
  }

  const social = (settings.social_links || {}) as SocialLinks

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading settings...</div>

  return (
    <>
      <Seo title="Settings | Admin" />
      <PageHeader title="Settings" description="Manage your business details and website content." action={<button onClick={save} disabled={saving} className="btn-primary !py-2.5"><Save size={16}/> {saving ? "Saving..." : "Save settings"}</button>} />

      <div className="space-y-6 max-w-5xl">
        <div className="bg-white rounded-2xl border border-line p-5 md:p-6">
          <h2 className="font-semibold text-navy mb-4">Business information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Business name</label>
              <input className="input-field" value={settings.business_name || ""} onChange={(e) => setSettings({ ...settings, business_name: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Default currency</label>
              <input className="input-field" value={settings.currency || "GHS"} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} placeholder="GHS" />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Business description</label>
              <textarea className="input-field min-h-[90px] resize-y" value={settings.business_description || ""} onChange={(e) => setSettings({ ...settings, business_description: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Logo</label>
              <div className="flex items-center gap-4 flex-wrap">
                {(logoFile || settings.logo_url) && <img src={logoFile ? URL.createObjectURL(logoFile) : (settings.logo_url as string)} alt="Logo preview" className="h-16 w-16 rounded-xl object-contain bg-slate-50 border border-line p-1" />}
                <input type="file" accept="image/*" className="block w-full max-w-sm text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary file:font-semibold hover:file:bg-primary/15" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5 md:p-6">
          <h2 className="font-semibold text-navy mb-4">Contact details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Phone number</label>
              <input className="input-field" value={settings.phone || ""} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} placeholder="+233 XX XXX XXXX" />
            </div>
            <div>
              <label className="label-text">WhatsApp number (international format, no +)</label>
              <input className="input-field" value={settings.whatsapp || ""} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} placeholder="233XXXXXXXXX" />
            </div>
            <div>
              <label className="label-text">Email address</label>
              <input className="input-field" type="email" value={settings.email || ""} onChange={(e) => setSettings({ ...settings, email: e.target.value })} placeholder="hello@skaysproducts.com" />
            </div>
            <div>
              <label className="label-text">Location</label>
              <input className="input-field" value={settings.location || ""} onChange={(e) => setSettings({ ...settings, location: e.target.value })} placeholder="Accra, Ghana" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5 md:p-6">
          <h2 className="font-semibold text-navy mb-4">Social media links</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Facebook URL</label>
              <input className="input-field" value={social.facebook || ""} onChange={(e) => setSocial("facebook", e.target.value)} placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label className="label-text">Instagram URL</label>
              <input className="input-field" value={social.instagram || ""} onChange={(e) => setSocial("instagram", e.target.value)} placeholder="https://instagram.com/..." />
            </div>
            <div>
              <label className="label-text">X (Twitter) URL</label>
              <input className="input-field" value={social.x || ""} onChange={(e) => setSocial("x", e.target.value)} placeholder="https://x.com/..." />
            </div>
            <div>
              <label className="label-text">TikTok URL</label>
              <input className="input-field" value={social.tiktok || ""} onChange={(e) => setSocial("tiktok", e.target.value)} placeholder="https://tiktok.com/@..." />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5 md:p-6">
          <h2 className="font-semibold text-navy mb-4">About page content</h2>
          <label className="label-text">About content</label>
          <textarea className="input-field min-h-[220px] resize-y" value={settings.about_content || ""} onChange={(e) => setSettings({ ...settings, about_content: e.target.value })} placeholder="Tell customers about SKay's Products..." />
          <p className="text-xs text-slate-500 mt-2">This content appears on the About page. Use blank lines to separate paragraphs.</p>
        </div>

        <div className="flex justify-end">
          <button onClick={save} disabled={saving} className="btn-primary"><Save size={16}/> {saving ? "Saving..." : "Save settings"}</button>
        </div>
      </div>

      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </>
  )
}

