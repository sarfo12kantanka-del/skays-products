import { useEffect, useState } from "react"
import { useNavigate, useParams, Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Upload, X, Plus, Trash2, ImagePlus } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { uploadImage } from "@/services/storage"
import type { Category, ProductImage, ProductSpecification } from "@/types"
import { slugify } from "@/utils/format"
import { PageHeader, Toast } from "@/components/admin/AdminUI"
import { Seo } from "@/components/common/Seo"

const schema = z.object({
  name: z.string().min(2, "Product name is required"),
  slug: z.string().min(2, "Slug is required"),
  category_id: z.string().optional(),
  short_description: z.string().optional(),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be 0 or more"),
  previous_price: z.preprocess((v) => (v === "" || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v)), z.number().min(0).nullable()),
  currency: z.string().min(1),
  stock_quantity: z.coerce.number().int().min(0),
  availability_status: z.enum(["in_stock","out_of_stock","low_stock","pre_order"]),
  status: z.enum(["draft","published","archived"]),
  is_featured: z.boolean(),
  is_bestseller: z.boolean(),
  is_new_arrival: z.boolean(),
  is_on_sale: z.boolean(),
  tags: z.string().optional(),
})
type FormValues = z.input<typeof schema>
type FormParsed = z.output<typeof schema>

type ExistingImage = ProductImage & { markedForDelete?: boolean }

export function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{message:string;tone:"success"|"error"}|null>(null)
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([])
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [newPreviews, setNewPreviews] = useState<string[]>([])
  const [specs, setSpecs] = useState<ProductSpecification[]>([])
  const [slugTouched, setSlugTouched] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormValues, any, FormParsed>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: "", slug: "", category_id: "", short_description: "", description: "",
      price: 0, previous_price: null, currency: "GHS", stock_quantity: 0,
      availability_status: "in_stock", status: "draft",
      is_featured: false, is_bestseller: false, is_new_arrival: false, is_on_sale: false, tags: "",
    }
  })

  const nameValue = watch("name" as any) as string as unknown as string | undefined
  useEffect(() => {
    if (!slugTouched && !isEdit) setValue("slug", slugify(String(nameValue || "")) as any)
  }, [nameValue, slugTouched, isEdit, setValue])

  useEffect(() => {
    supabase.from("categories").select("*").order("name").then(({ data }) => setCategories((data as Category[]) || []))
  }, [])

  useEffect(() => {
    if (!id) return
    let mounted = true
    async function load() {
      setLoading(true)
      const { data, error } = await supabase.from("products").select("*, product_images(*)").eq("id", id as string).maybeSingle()
      if (!mounted) return
      if (error || !data) { setToast({message: error?.message || "Product not found", tone:"error"}); setLoading(false); return }
      const p: any = data
      reset({
        name: p.name, slug: p.slug, category_id: p.category_id || "", short_description: p.short_description || "",
        description: p.description || "", price: Number(p.price), previous_price: p.previous_price ?? null,
        currency: p.currency || "GHS", stock_quantity: p.stock_quantity ?? 0, availability_status: p.availability_status,
        status: p.status, is_featured: !!p.is_featured, is_bestseller: !!p.is_bestseller, is_new_arrival: !!p.is_new_arrival, is_on_sale: !!p.is_on_sale,
        tags: (p.tags || []).join(", "),
      })
      setExistingImages(((p.product_images || []) as ProductImage[]).sort((a,b)=>a.display_order-b.display_order))
      const sp = Array.isArray(p.specifications) ? p.specifications : []
      setSpecs(sp.filter((s:any)=>s && typeof s==="object").map((s:any)=>({label:String(s.label||""), value:String(s.value||"")})))
      setSlugTouched(true)
      setLoading(false)
    }
    load()
    return () => { mounted = false }
  }, [id, reset])

  const onFiles = (files: FileList | null) => {
    if (!files) return
    const accepted: File[] = []
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/")) { setToast({message:`${f.name} is not an image.`, tone:"error"}); continue }
      if (f.size > 5 * 1024 * 1024) { setToast({message:`${f.name} is larger than 5MB.`, tone:"error"}); continue }
      accepted.push(f)
    }
    if (accepted.length === 0) return
    setNewFiles((prev) => [...prev, ...accepted])
    accepted.forEach((f) => {
      const reader = new FileReader()
      reader.onload = () => setNewPreviews((prev) => [...prev, String(reader.result)])
      reader.readAsDataURL(f)
    })
  }

  const removeNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_,i)=>i!==index))
    setNewPreviews((prev) => prev.filter((_,i)=>i!==index))
  }

  const removeExistingImage = (imgId: string) => {
    setExistingImages((prev) => prev.map((img) => img.id === imgId ? { ...img, markedForDelete: true } : img))
  }

  const setPrimaryExisting = (imgId: string) => {
    setExistingImages((prev) => prev.map((img) => ({ ...img, is_primary: img.id === imgId })))
  }

  const addSpec = () => setSpecs((prev) => [...prev, { label: "", value: "" }])
  const updateSpec = (i: number, field: "label"|"value", value: string) => setSpecs((prev) => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s))
  const removeSpec = (i: number) => setSpecs((prev) => prev.filter((_, idx) => idx !== i))

  const onSubmit = async (values: FormParsed) => {
    setSaving(true)
    try {
      const tags = (values.tags || "").split(",").map((t) => t.trim()).filter(Boolean)
      const cleanSpecs = specs.filter((s) => s.label.trim() && s.value.trim())
      const payload: any = {
        name: values.name.trim(),
        slug: slugify(values.slug),
        category_id: values.category_id || null,
        short_description: values.short_description?.trim() || "",
        description: values.description?.trim() || "",
        price: values.price,
        previous_price: values.previous_price === null || values.previous_price === undefined || values.previous_price === ("" as any) ? null : values.previous_price,
        currency: values.currency || "GHS",
        stock_quantity: values.stock_quantity,
        availability_status: values.availability_status,
        status: values.status,
        is_featured: values.is_featured,
        is_bestseller: values.is_bestseller,
        is_new_arrival: values.is_new_arrival,
        is_on_sale: values.is_on_sale,
        specifications: cleanSpecs,
        tags,
      }

      let productId = id
      if (isEdit && id) {
        const { error } = await supabase.from("products").update(payload).eq("id", id)
        if (error) throw error
      } else {
        const { data, error } = await supabase.from("products").insert(payload).select("id").single()
        if (error) throw error
        productId = (data as any).id
      }

      if (!productId) throw new Error("Missing product ID")

      // delete removed existing images
      const toDelete = existingImages.filter((i) => i.markedForDelete)
      for (const img of toDelete) {
        await supabase.from("product_images").delete().eq("id", img.id)
        // storage deletion is best-effort; path may be null
        if (img.storage_path) {
          try { await supabase.storage.from("product-images").remove([img.storage_path]) } catch {}
        }
      }

      // update remaining existing (primary flag/order)
      const remaining = existingImages.filter((i) => !i.markedForDelete)
      for (let i = 0; i < remaining.length; i++) {
        const img = remaining[i]
        await supabase.from("product_images").update({ is_primary: img.is_primary, display_order: i }).eq("id", img.id)
      }

      // upload new images
      let hasPrimary = remaining.some((i) => i.is_primary)
      for (let i = 0; i < newFiles.length; i++) {
        const file = newFiles[i]
        const { publicUrl, path } = await uploadImage("product-images", file, productId)
        const isPrimary = !hasPrimary && i === 0
        if (isPrimary) hasPrimary = true
        const { error: imgErr } = await supabase.from("product_images").insert({
          product_id: productId,
          image_url: publicUrl,
          storage_path: path,
          alt_text: values.name,
          is_primary: isPrimary,
          display_order: remaining.length + i,
        })
        if (imgErr) throw imgErr
      }

      // if no primary but there are remaining, make first primary
      if (!hasPrimary && remaining.length > 0) {
        await supabase.from("product_images").update({ is_primary: true }).eq("id", remaining[0].id)
      }

      setToast({ message: isEdit ? "Product updated." : "Product created.", tone: "success" })
      setTimeout(() => navigate("/admin/products"), 600)
    } catch (e: any) {
      console.error(e)
      setToast({ message: e?.message || "Failed to save product.", tone: "error" })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading product...</div>

  return (
    <>
      <Seo title={isEdit ? "Edit Product | Admin" : "New Product | Admin"} />
      <div className="mb-4">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary"><ArrowLeft size={16} /> Back to products</Link>
      </div>
      <PageHeader title={isEdit ? "Edit product" : "Add product"} description={isEdit ? "Update product details, images, and visibility." : "Create a new product for your catalogue."} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
              <h2 className="font-semibold text-navy">Product details</h2>
              <div>
                <label className="label-text">Product name *</label>
                <input className="input-field" {...register("name")} placeholder="e.g. Wireless Bluetooth Earbuds" />
                {errors.name && <p className="text-xs text-sale mt-1">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Slug *</label>
                  <input className="input-field" {...register("slug")} onChange={(e) => { setSlugTouched(true); setValue("slug", e.target.value) }} placeholder="wireless-bluetooth-earbuds" />
                  {errors.slug && <p className="text-xs text-sale mt-1">{errors.slug.message}</p>}
                </div>
                <div>
                  <label className="label-text">Category</label>
                  <select className="input-field" {...register("category_id")}>
                    <option value="">No category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label-text">Short description</label>
                <input className="input-field" {...register("short_description")} placeholder="A short one-line summary" />
              </div>
              <div>
                <label className="label-text">Full description</label>
                <textarea className="input-field min-h-[160px] resize-y" {...register("description")} placeholder="Describe the product, features, and benefits..." />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold text-navy">Images</h2>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark cursor-pointer">
                  <ImagePlus size={16} /> Add images
                  <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
                </label>
              </div>
              <p className="text-xs text-slate-500">Upload JPG, PNG, WEBP, GIF or AVIF. Max 5MB each. The first image is used as the primary image.</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {existingImages.filter((i) => !i.markedForDelete).map((img) => (
                  <div key={img.id} className="relative group rounded-xl overflow-hidden border border-line bg-slate-50 aspect-square">
                    <img src={img.image_url} alt={img.alt_text || "Product image"} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors" />
                    <div className="absolute top-2 right-2 flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button type="button" onClick={() => removeExistingImage(img.id)} className="h-8 w-8 rounded-full bg-white/95 text-red-600 inline-flex items-center justify-center shadow"><X size={14} /></button>
                    </div>
                    <button type="button" onClick={() => setPrimaryExisting(img.id)} className={`absolute bottom-2 left-2 px-2 py-1 rounded-md text-[10px] font-bold ${img.is_primary ? "bg-primary text-white" : "bg-white/90 text-slate-700 hover:bg-white"}`}>
                      {img.is_primary ? "Primary" : "Set primary"}
                    </button>
                  </div>
                ))}
                {newPreviews.map((src, i) => (
                  <div key={i} className="relative group rounded-xl overflow-hidden border border-dashed border-primary/40 bg-primary/5 aspect-square">
                    <img src={src} alt="New upload preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeNewFile(i)} className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/95 text-red-600 inline-flex items-center justify-center shadow"><X size={14} /></button>
                    <span className="absolute bottom-2 left-2 px-2 py-1 rounded-md text-[10px] font-bold bg-white/90 text-slate-700">New</span>
                  </div>
                ))}
                {existingImages.filter(i=>!i.markedForDelete).length === 0 && newPreviews.length === 0 && (
                  <label className="col-span-2 sm:col-span-3 md:col-span-4 border-2 border-dashed border-line rounded-xl p-8 text-center cursor-pointer hover:border-primary/40 hover:bg-primary/[0.02] transition-colors">
                    <Upload size={24} className="mx-auto text-slate-400 mb-2" />
                    <p className="text-sm font-medium text-slate-700">Click to upload product images</p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP up to 5MB</p>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
                  </label>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold text-navy">Specifications</h2>
                <button type="button" onClick={addSpec} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark"><Plus size={16}/> Add spec</button>
              </div>
              {specs.length === 0 ? (
                <p className="text-sm text-slate-500">No specifications added. Add key details like brand, model, size, or warranty.</p>
              ) : (
                <div className="space-y-3">
                  {specs.map((s, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <input className="input-field" placeholder="Label (e.g. Brand)" value={s.label} onChange={(e) => updateSpec(i, "label", e.target.value)} />
                      <input className="input-field" placeholder="Value (e.g. SKay Audio)" value={s.value} onChange={(e) => updateSpec(i, "value", e.target.value)} />
                      <button type="button" onClick={() => removeSpec(i)} className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
              <h2 className="font-semibold text-navy">Pricing & stock</h2>
              <div>
                <label className="label-text">Price (GH?) *</label>
                <input type="number" step="0.01" min="0" className="input-field" {...register("price")} />
                {errors.price && <p className="text-xs text-sale mt-1">{errors.price.message}</p>}
              </div>
              <div>
                <label className="label-text">Previous price (optional)</label>
                <input type="number" step="0.01" min="0" className="input-field" {...register("previous_price")} />
              </div>
              <div>
                <label className="label-text">Currency</label>
                <input className="input-field" {...register("currency")} />
              </div>
              <div>
                <label className="label-text">Stock quantity</label>
                <input type="number" min="0" className="input-field" {...register("stock_quantity")} />
              </div>
              <div>
                <label className="label-text">Availability</label>
                <select className="input-field" {...register("availability_status")}>
                  <option value="in_stock">In stock</option>
                  <option value="low_stock">Low stock</option>
                  <option value="pre_order">Pre-order</option>
                  <option value="out_of_stock">Out of stock</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
              <h2 className="font-semibold text-navy">Visibility</h2>
              <div>
                <label className="label-text">Status</label>
                <select className="input-field" {...register("status")}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="space-y-3 pt-1">
                {[
                  ["is_featured", "Featured product"],
                  ["is_new_arrival", "New arrival"],
                  ["is_bestseller", "Bestseller"],
                  ["is_on_sale", "On sale"],
                ].map(([name, label]) => (
                  <label key={name} className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                    <input type="checkbox" className="h-4 w-4 accent-primary" {...register(name as any)} />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-line p-5 md:p-6 space-y-4">
              <h2 className="font-semibold text-navy">Tags</h2>
              <div>
                <label className="label-text">Tags (comma separated)</label>
                <input className="input-field" {...register("tags")} placeholder="audio, wireless, earbuds" />
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Saving..." : (isEdit ? "Save changes" : "Create product")}</button>
              <Link to="/admin/products" className="btn-outline-dark">Cancel</Link>
            </div>
          </div>
        </div>
      </form>

      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </>
  )
}










