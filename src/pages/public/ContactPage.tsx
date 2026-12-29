import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2, Clock } from "lucide-react"
import { Seo } from "@/components/common/Seo"
import { fetchSiteSettings, submitEnquiry } from "@/services/store"
import type { SiteSettings } from "@/types"
import { getWhatsAppLink } from "@/utils/format"

const schema = z.object({
  customer_name: z.string().min(2, "Please enter your full name"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email").or(z.literal("")).optional(),
  message: z.string().min(10, "Please enter a message (at least 10 characters)"),
})
type FormValues = z.infer<typeof schema>

export function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [status, setStatus] = useState<"idle"|"submitting"|"success"|"error">("idle")
  const [errorMsg, setErrorMsg] = useState("")
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { customer_name: "", phone: "", email: "", message: "" },
  })

  useEffect(() => { fetchSiteSettings().then(setSettings).catch(() => {}) }, [])

  const onSubmit = async (values: FormValues) => {
    setStatus("submitting"); setErrorMsg("")
    try {
      await submitEnquiry({ product_id: null, customer_name: values.customer_name, phone: values.phone, email: values.email || "", message: values.message })
      setStatus("success"); reset()
    } catch (e: any) {
      setStatus("error"); setErrorMsg(e?.message || "Something went wrong. Please try again.")
    }
  }

  const waNumber = settings?.whatsapp || settings?.phone || ""
  const waLink = waNumber ? getWhatsAppLink(waNumber, "Hi SKay's Products, I'd like to make an enquiry.") : null

  return (
    <>
      <Seo title="Contact Us" description="Get in touch with SKay's Products. Send an enquiry, call us, or message us on WhatsApp." />
      <section className="bg-navy py-12 md:py-16">
        <div className="container-page">
          <p className="text-primary-light font-semibold text-sm tracking-[0.16em] uppercase mb-2">Get in touch</p>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white">Contact Us</h1>
          <p className="mt-3 text-white/65 max-w-2xl">Have a question about a product or need help? We&apos;re here for you.</p>
        </div>
      </section>

      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-5">
              <div className="bg-white rounded-2xl border border-line p-6">
                <h2 className="font-display text-xl font-bold text-navy mb-5">Contact information</h2>
                <div className="space-y-5 text-sm">
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><Phone size={18} /></div>
                    <div>
                      <p className="font-semibold text-navy">Phone</p>
                      {settings?.phone ? <a href={`tel:${settings.phone}`} className="text-slate-600 hover:text-primary">{settings.phone}</a> : <p className="text-slate-500">+233 00 000 0000 <span className="text-xs">(update in admin)</span></p>}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><Mail size={18} /></div>
                    <div>
                      <p className="font-semibold text-navy">Email</p>
                      {settings?.email ? <a href={`mailto:${settings.email}`} className="text-slate-600 hover:text-primary break-all">{settings.email}</a> : <p className="text-slate-500">hello@skaysproducts.com <span className="text-xs">(update in admin)</span></p>}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><MapPin size={18} /></div>
                    <div>
                      <p className="font-semibold text-navy">Location</p>
                      <p className="text-slate-600">{settings?.location || "Accra, Ghana"}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><Clock size={18} /></div>
                    <div>
                      <p className="font-semibold text-navy">Response time</p>
                      <p className="text-slate-600">We usually respond within 24 hours.</p>
                    </div>
                  </div>
                </div>
                {waLink && (
                  <a href={waLink} target="_blank" rel="noreferrer" className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1fb858] text-white font-semibold py-3 px-4 rounded-lg transition-colors">
                    <MessageCircle size={18} /> Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl border border-line p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-navy">Send us a message</h2>
                <p className="text-sm text-slate-600 mt-1 mb-6">Fill out the form below and we&apos;ll get back to you as soon as possible.</p>

                {status === "success" ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto h-14 w-14 rounded-full bg-green-50 text-success flex items-center justify-center mb-4"><CheckCircle2 size={28} /></div>
                    <h3 className="text-xl font-bold text-navy font-display">Message received</h3>
                    <p className="text-slate-600 mt-2 text-sm max-w-sm mx-auto">Thank you for reaching out. We&apos;ll respond to your enquiry shortly.</p>
                    <button onClick={() => setStatus("idle")} className="btn-outline-dark mt-6">Send another message</button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {status === "error" && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{errorMsg}</div>}
                    <div>
                      <label className="label-text" htmlFor="c-name">Full name <span className="text-sale">*</span></label>
                      <input id="c-name" className="input-field" placeholder="Your full name" {...register("customer_name")} />
                      {errors.customer_name && <p className="text-xs text-sale mt-1">{errors.customer_name.message}</p>}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text" htmlFor="c-phone">Phone number <span className="text-sale">*</span></label>
                        <input id="c-phone" className="input-field" placeholder="+233 XX XXX XXXX" {...register("phone")} />
                        {errors.phone && <p className="text-xs text-sale mt-1">{errors.phone.message}</p>}
                      </div>
                      <div>
                        <label className="label-text" htmlFor="c-email">Email <span className="text-slate-400">(optional)</span></label>
                        <input id="c-email" type="email" className="input-field" placeholder="you@example.com" {...register("email")} />
                        {errors.email && <p className="text-xs text-sale mt-1">{errors.email.message}</p>}
                      </div>
                    </div>
                    <div>
                      <label className="label-text" htmlFor="c-msg">Message <span className="text-sale">*</span></label>
                      <textarea id="c-msg" rows={5} className="input-field resize-y min-h-[130px]" placeholder="How can we help you?" {...register("message")} />
                      {errors.message && <p className="text-xs text-sale mt-1">{errors.message.message}</p>}
                    </div>
                    <button type="submit" disabled={status === "submitting"} className="btn-primary">
                      <Send size={16} /> {status === "submitting" ? "Sending..." : "Send message"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
