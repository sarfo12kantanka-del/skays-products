import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Sparkles, BadgeDollarSign, Headphones, ShieldCheck, ArrowRight } from "lucide-react"
import { Seo } from "@/components/common/Seo"
import { fetchSiteSettings } from "@/services/store"
import type { SiteSettings } from "@/types"

export function AboutPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  useEffect(() => { fetchSiteSettings().then(setSettings).catch(() => {}) }, [])

  const name = settings?.business_name || "SKay's Products"
  const about = settings?.about_content || `SKay's Products is a customer-focused brand dedicated to bringing you quality electronics, accessories, and everyday essentials at honest prices. We believe shopping should be simple, reliable, and enjoyable.

Our mission is to make quality products accessible across Ghana while delivering the friendly, dependable service you deserve. Every product we offer is selected with care, and every customer matters to us.`

  const values = [
    { icon: Sparkles, title: "Quality First", desc: "We choose products we?d be proud to use ourselves." },
    { icon: BadgeDollarSign, title: "Fair Pricing", desc: "Honest prices with real value ? no surprises." },
    { icon: Headphones, title: "Customer Care", desc: "We listen, we help, and we follow through." },
    { icon: ShieldCheck, title: "Trust & Reliability", desc: "A shopping experience you can count on." },
  ]

  return (
    <>
      <Seo title="About Us" description={`Learn about ${name} ? our mission, values, and commitment to quality products and great service.`} />
      <section className="bg-navy py-12 md:py-16">
        <div className="container-page">
          <p className="text-primary-light font-semibold text-sm tracking-[0.16em] uppercase mb-2">Who we are</p>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white">About {name}</h1>
          <p className="mt-3 text-white/65 max-w-2xl">Quality products, honest service, and a commitment to our customers.</p>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">Our story</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-navy mb-5">Built around what you need</h2>
              <div className="text-slate-700 leading-relaxed space-y-4 whitespace-pre-line text-[15px]">
                {about}
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/shop" className="btn-primary">Explore Products <ArrowRight size={16} /></Link>
                <Link to="/contact" className="btn-outline-dark">Contact Us</Link>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100">
                <img src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1000&q=80&auto=format&fit=crop" alt="Quality products" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-primary text-white p-6 rounded-2xl shadow-xl hidden md:block">
                <p className="font-display text-2xl font-bold">Quality.</p>
                <p className="text-white/80 text-sm mt-1">Value. Trust.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-primary font-semibold text-sm tracking-[0.16em] uppercase mb-2">What we stand for</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-navy">Our Commitment</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => { const Icon = v.icon; return (
              <div key={v.title} className="bg-white rounded-2xl border border-line p-6">
                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4"><Icon size={22} /></div>
                <h3 className="font-semibold text-navy text-lg">{v.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{v.desc}</p>
              </div>
            )})}
          </div>
        </div>
      </section>
    </>
  )
}
