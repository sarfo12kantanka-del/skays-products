import { useEffect, useState } from "react"
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import { Menu, X, Search, Phone } from "lucide-react"
import { BrandLogo } from "@/components/common/BrandLogo"
import { cn } from "@/utils/format"
import { fetchCategories, fetchSiteSettings } from "@/services/store"
import type { Category, SiteSettings } from "@/types"

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/categories", label: "Categories" },
  { to: "/shop?filter=new", label: "New Arrivals" },
  { to: "/shop?filter=sale", label: "Special Offers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState("")
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [cats, setCats] = useState<Category[]>([])
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => { setOpen(false); setSearchOpen(false) }, [location])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  useEffect(() => {
    fetchSiteSettings().then(setSettings).catch(() => {})
    fetchCategories(true).then(setCats).catch(() => {})
  }, [])

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`)
    setSearchOpen(false)
    setQ("")
  }

  return (
    <header className={cn("sticky top-0 z-50 w-full transition-shadow", scrolled ? "shadow-lg shadow-black/20" : "")}>
      {/* top bar */}
      <div className="bg-[#040c18] text-white/75 text-xs hidden md:block border-b border-white/10">
        <div className="container-page flex items-center justify-between h-9">
          <p className="tracking-wide">Welcome to <span className="text-white font-medium">SKay&apos;s Products</span> ? Quality you can trust</p>
          <div className="flex items-center gap-5">
            {settings?.phone && (
              <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
                <Phone size={13} /> {settings.phone}
              </a>
            )}
            <Link to="/contact" className="hover:text-white transition-colors">Help &amp; Support</Link>
          </div>
        </div>
      </div>

      {/* main nav */}
      <div className="bg-navy/95 backdrop-blur-md border-b border-white/10">
        <div className="container-page flex items-center justify-between h-[72px] gap-4">
          <BrandLogo light />

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            {navLinks.map((l) => {
              const isShopFilter = l.to.includes("?")
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  className={({ isActive }) => cn(
                    "px-3 py-2 text-[14px] font-medium rounded-md transition-colors relative",
                    (isActive && !isShopFilter) ? "text-white" : "text-white/75 hover:text-white hover:bg-white/5"
                  )}
                >
                  {l.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="h-10 w-10 inline-flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Search products"
            >
              <Search size={20} />
            </button>
            <Link
              to="/shop"
              className="hidden sm:inline-flex btn-primary !py-2.5 !px-5 !text-sm !rounded-full"
            >
              Explore Products
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-md text-white hover:bg-white/10"
              aria-label="Open menu"
              aria-expanded={open}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* search bar */}
        {searchOpen && (
          <div className="border-t border-white/10 bg-[#071427]">
            <div className="container-page py-4">
              <form onSubmit={onSearch} className="flex gap-3 max-w-2xl mx-auto">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search for products..."
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-white text-slate-900 text-sm outline-none ring-2 ring-transparent focus:ring-primary"
                  />
                </div>
                <button type="submit" className="btn-primary !py-3">Search</button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* mobile menu */}
      {open && (
        <div className="lg:hidden bg-navy border-t border-white/10 shadow-2xl">
          <nav className="container-page py-4 flex flex-col" aria-label="Mobile">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) => cn(
                  "px-2 py-3 text-[15px] font-medium border-b border-white/5 last:border-0",
                  isActive ? "text-white" : "text-white/75"
                )}
              >
                {l.label}
              </NavLink>
            ))}
            {cats.length > 0 && (
              <div className="pt-3 mt-1">
                <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Top Categories</p>
                <div className="flex flex-wrap gap-2 px-2">
                  {cats.slice(0, 6).map((c) => (
                    <Link key={c.id} to={`/shop?category=${c.slug}`} className="text-xs px-3 py-1.5 rounded-full bg-white/8 text-white/80 hover:bg-white/15">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}

