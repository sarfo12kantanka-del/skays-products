import { Link } from "react-router-dom"
import { MapPin, Phone, Mail, ArrowRight, Globe } from "lucide-react"
import { BrandLogo } from "@/components/common/BrandLogo"
import { useEffect, useState } from "react"
import { fetchCategories, fetchSiteSettings } from "@/services/store"
import type { Category, SiteSettings, SocialLinks } from "@/types"

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [cats, setCats] = useState<Category[]>([])

  useEffect(() => {
    fetchSiteSettings().then(setSettings).catch(() => {})
    fetchCategories(true).then((c) => setCats(c.slice(0, 6))).catch(() => {})
  }, [])

  const social = (settings?.social_links || {}) as SocialLinks
  const year = new Date().getFullYear()

  return (
    <footer className="bg-ink text-white">
      <div className="container-page section-pad !pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-10 xl:gap-12">
          <div>
            <BrandLogo light showTagline />
            <p className="mt-5 text-sm leading-7 text-white/65 max-w-xs">
              {settings?.business_description || "Your trusted destination for quality electronics, accessories, and lifestyle essentials."}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {social.facebook && <a aria-label="Facebook" href={social.facebook} target="_blank" rel="noreferrer" className="h-9 w-9 rounded-full bg-white/8 hover:bg-primary flex items-center justify-center text-white/80 hover:text-white transition-colors"><Globe size={16} /></a>}
              {social.instagram && <a aria-label="Instagram" href={social.instagram} target="_blank" rel="noreferrer" className="h-9 w-9 rounded-full bg-white/8 hover:bg-primary flex items-center justify-center text-white/80 hover:text-white transition-colors"><Globe size={16} /></a>}
              {social.x && <a aria-label="X" href={social.x} target="_blank" rel="noreferrer" className="h-9 w-9 rounded-full bg-white/8 hover:bg-primary flex items-center justify-center text-white/80 hover:text-white transition-colors"><Globe size={16} /></a>}
              {social.tiktok && <a aria-label="TikTok" href={social.tiktok} target="_blank" rel="noreferrer" className="h-9 w-9 rounded-full bg-white/8 hover:bg-primary flex items-center justify-center text-white/80 hover:text-white transition-colors"><Globe size={16} /></a>}
              {!social.facebook && !social.instagram && !social.x && !social.tiktok && (
                <>
                  <span className="h-9 w-9 rounded-full bg-white/8 flex items-center justify-center text-white/40"><Globe size={16} /></span>
                  <span className="h-9 w-9 rounded-full bg-white/8 flex items-center justify-center text-white/40"><Globe size={16} /></span>
                  <span className="h-9 w-9 rounded-full bg-white/8 flex items-center justify-center text-white/40"><Globe size={16} /></span>
                </>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.18em] text-white">Quick Links</h4>
            <ul className="mt-5 space-y-3 text-sm text-white/65">
              {[["Home","/"],["Shop","/shop"],["New Arrivals","/shop?filter=new"],["Special Offers","/shop?filter=sale"],["About Us","/about"],["Contact","/contact"]].map(([label,to]) => (
                <li key={to}><Link to={to} className="hover:text-white transition-colors inline-flex items-center gap-2 group"><ArrowRight size={13} className="text-primary opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all" />{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.18em] text-white">Categories</h4>
            <ul className="mt-5 space-y-3 text-sm text-white/65">
              {(cats.length ? cats : [{name:"Electronics",slug:"electronics"},{name:"Mobile Accessories",slug:"mobile-accessories"},{name:"Home & Lifestyle",slug:"home-lifestyle"}]).map((c) => (
                <li key={c.slug}><Link to={`/shop?category=${c.slug}`} className="hover:text-white transition-colors">{c.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.18em] text-white">Contact Us</h4>
            <ul className="mt-5 space-y-4 text-sm text-white/65">
              <li className="flex gap-3"><MapPin size={17} className="text-primary mt-0.5 shrink-0" /><span>{settings?.location || "Accra, Ghana"}</span></li>
              <li className="flex gap-3"><Phone size={17} className="text-primary mt-0.5 shrink-0" />
                {settings?.phone ? <a href={`tel:${settings.phone}`} className="hover:text-white">{settings.phone}</a> : <span>+233 00 000 0000</span>}
              </li>
              <li className="flex gap-3"><Mail size={17} className="text-primary mt-0.5 shrink-0" />
                {settings?.email ? <a href={`mailto:${settings.email}`} className="hover:text-white break-all">{settings.email}</a> : <span>hello@skaysproducts.com</span>}
              </li>
            </ul>
            <div className="mt-6">
              <Link to="/contact" className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-primary-light transition-colors">
                Send an enquiry <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>? {year} {settings?.business_name || "SKay's Products"}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/admin/login" className="hover:text-white/70 transition-colors">Admin</Link>
            <span>Made with care in Ghana</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

