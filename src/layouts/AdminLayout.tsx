import { NavLink, Outlet, useNavigate, Link } from "react-router-dom"
import { LayoutDashboard, Package, FolderTree, Image as ImageIcon, MessageSquare, Settings, LogOut, Menu, X, ShoppingBag, ExternalLink } from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { cn } from "@/utils/format"

const nav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/banners", label: "Banners", icon: ImageIcon },
  { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { to: "/admin/settings", label: "Settings", icon: Settings },
]

export function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { profile, signOut, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate("/admin/login")
  }

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={cn("flex flex-col h-full bg-[#08111f] text-white", mobile ? "w-full" : "w-[260px]")}>
      <div className="px-5 h-[72px] flex items-center justify-between border-b border-white/10">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center"><ShoppingBag size={18} /></span>
          <span className="leading-none">
            <span className="block font-display text-lg font-bold text-white">SKay&apos;s</span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-white/45">Admin Panel</span>
          </span>
        </Link>
        {mobile && <button onClick={() => setOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md hover:bg-white/10"><X size={20} /></button>}
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive ? "bg-primary text-white" : "text-white/70 hover:text-white hover:bg-white/6"
              )}
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/6 transition-colors">
          <ExternalLink size={18} /> View website
        </Link>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/6 transition-colors">
          <LogOut size={18} /> Sign out
        </button>
        <div className="px-3 pt-3 pb-1">
          <p className="text-xs text-white/40 truncate">{profile?.full_name || user?.email || "Administrator"}</p>
          <p className="text-[11px] text-white/30 truncate">{user?.email}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f3f5f8] flex">
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0">
        <Sidebar />
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw]">
            <Sidebar mobile />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-[72px] bg-white border-b border-line flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700">
              <Menu size={20} />
            </button>
            <div>
              <p className="text-sm font-semibold text-navy">SKay&apos;s Products</p>
              <p className="text-xs text-slate-500">Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="hidden sm:inline-flex items-center gap-2 text-sm text-slate-600 hover:text-primary font-medium">
              <ExternalLink size={16} /> View site
            </Link>
            <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              {(profile?.full_name || user?.email || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
