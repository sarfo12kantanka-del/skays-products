import { ShoppingBag } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/utils/format"

export function BrandLogo({ light = false, className, showTagline = false }: { light?: boolean; className?: string; showTagline?: boolean }) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-2.5 group", className)} aria-label="SKay's Products home">
      <span className={cn(
        "flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
        light ? "bg-primary text-white" : "bg-primary text-white"
      )}>
        <ShoppingBag size={20} strokeWidth={2.2} />
      </span>
      <span className="leading-none">
        <span className={cn("block font-display text-xl font-bold tracking-tight", light ? "text-white" : "text-navy")}>
          SKay&apos;s <span className="text-primary-light">Products</span>
        </span>
        {showTagline && (
          <span className={cn("mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.22em]", light ? "text-white/55" : "text-slate-500")}>
            Quality you can trust
          </span>
        )}
      </span>
    </Link>
  )
}
