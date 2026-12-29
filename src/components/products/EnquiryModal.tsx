import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { X, MessageCircle, Send, CheckCircle2, AlertCircle } from "lucide-react"
import type { ProductWithImages, SiteSettings } from "@/types"
import { formatPrice, getPrimaryImage, getWhatsAppLink } from "@/utils/format"
import { submitEnquiry } from "@/services/store"
import { useState } from "react"

const schema = z.object({
  customer_name: z.string().min(2, "Please enter your full name"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email").or(z.literal("")).optional(),
  message: z.string().min(10, "Please add a short message (at least 10 characters)"),
})
type FormValues = z.infer<typeof schema>

export function EnquiryModal({
  product,
  settings,
  onClose,
}: {
  product: ProductWithImages | null
  settings: SiteSettings | null
  onClose: () => void
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { customer_name: "", phone: "", email: "", message: "" },
  })

  useEffect(() => {
    if (product) {
      reset({
        customer_name: "",
        phone: "",
        email: "",
        message: `Hi, I'm interested in "${product.name}". Please share more details about availability and pricing.`,
      })
      setStatus("idle")
      setErrorMsg("")
    }
  }, [product, reset])

  useEffect(() => {
    if (!product) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [product, onClose])

  if (!product) return null

  const onSubmit = async (values: FormValues) => {
    setStatus("submitting")
    setErrorMsg("")
    try {
      await submitEnquiry({
        product_id: product.id,
        customer_name: values.customer_name,
        phone: values.phone,
        email: values.email || "",
        message: values.message,
      })
      setStatus("success")
    } catch (e: any) {
      setStatus("error")
      setErrorMsg(e?.message || "Something went wrong. Please try again.")
    }
  }

  const waNumber = settings?.whatsapp || settings?.phone || ""
  const waMessage = `Hi SKay's Products, I'm interested in "${product.name}" (${formatPrice(product.price, product.currency)}). Please share more details.`
  const waLink = waNumber ? getWhatsAppLink(waNumber, waMessage) : null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Product enquiry">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 p-5 border-b border-line">
          <div className="flex gap-4 min-w-0">
            <img src={getPrimaryImage(product.product_images)} alt={product.name} className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">Product Enquiry</p>
              <h3 className="font-semibold text-navy mt-1 leading-snug line-clamp-2">{product.name}</h3>
              <p className="text-sm text-slate-600 mt-0.5">{formatPrice(product.price, product.currency)}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="h-9 w-9 inline-flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 shrink-0">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {status === "success" ? (
            <div className="py-6 text-center">
              <div className="mx-auto h-14 w-14 rounded-full bg-green-50 text-success flex items-center justify-center mb-4">
                <CheckCircle2 size={28} />
              </div>
              <h4 className="text-xl font-bold text-navy font-display">Enquiry sent!</h4>
              <p className="text-slate-600 mt-2 text-sm leading-relaxed max-w-sm mx-auto">
                Thank you for your interest. We&apos;ve received your enquiry about <span className="font-medium text-navy">{product.name}</span> and will get back to you soon.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                {waLink && (
                  <a href={waLink} target="_blank" rel="noreferrer" className="btn-primary !bg-[#25D366] hover:!bg-[#1fb858]">
                    <MessageCircle size={18} /> Continue on WhatsApp
                  </a>
                )}
                <button onClick={onClose} className="btn-outline-dark">Close</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {status === "error" && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <p>{errorMsg}</p>
                </div>
              )}
              <div>
                <label className="label-text" htmlFor="enq-name">Full name <span className="text-sale">*</span></label>
                <input id="enq-name" className="input-field" placeholder="Your full name" {...register("customer_name")} />
                {errors.customer_name && <p className="text-xs text-sale mt-1">{errors.customer_name.message}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text" htmlFor="enq-phone">Phone number <span className="text-sale">*</span></label>
                  <input id="enq-phone" className="input-field" placeholder="+233 XX XXX XXXX" {...register("phone")} />
                  {errors.phone && <p className="text-xs text-sale mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="label-text" htmlFor="enq-email">Email <span className="text-slate-400">(optional)</span></label>
                  <input id="enq-email" type="email" className="input-field" placeholder="you@example.com" {...register("email")} />
                  {errors.email && <p className="text-xs text-sale mt-1">{errors.email.message}</p>}
                </div>
              </div>
              <div>
                <label className="label-text" htmlFor="enq-message">Message <span className="text-sale">*</span></label>
                <textarea id="enq-message" rows={4} className="input-field resize-y min-h-[100px]" placeholder="Tell us what you'd like to know..." {...register("message")} />
                {errors.message && <p className="text-xs text-sale mt-1">{errors.message.message}</p>}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button type="submit" disabled={status === "submitting"} className="btn-primary flex-1">
                  <Send size={16} /> {status === "submitting" ? "Sending..." : "Send enquiry"}
                </button>
                {waLink && (
                  <a href={waLink} target="_blank" rel="noreferrer" className="btn-outline-dark !text-[#128C4A] !border-[#bfe8d0] hover:!bg-[#f0fbf5]">
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                By submitting, you agree to be contacted by SKay&apos;s Products about this enquiry. Your details are not shared.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
