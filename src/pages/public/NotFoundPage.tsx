import { Link } from "react-router-dom"
import { Seo } from "@/components/common/Seo"

export function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" />
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-20 bg-surface">
        <div className="text-center max-w-md">
          <p className="text-primary font-bold text-sm tracking-[0.2em] uppercase">404</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-navy">Page not found</h1>
          <p className="mt-3 text-slate-600">The page you&apos;re looking for doesn&apos;t exist or may have been moved.</p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link to="/" className="btn-primary">Go home</Link>
            <Link to="/shop" className="btn-outline-dark">Browse products</Link>
          </div>
        </div>
      </div>
    </>
  )
}
