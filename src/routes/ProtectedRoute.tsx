import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

export function ProtectedRoute() {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f5f8] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="mt-4 text-sm text-slate-600">Checking your access...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  // If profile loaded but not admin, block. If profile is null (missing row), also block.
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f3f5f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-line p-8 text-center shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl font-bold">!</div>
          <h1 className="mt-4 text-xl font-bold text-navy font-display">Access denied</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            This account is signed in but does not have administrator access. If you just created this account, an existing administrator must assign the <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">admin</span> role to your profile in Supabase.
          </p>
          <p className="mt-3 text-xs text-slate-500 break-all">{user.email}</p>
          <a href="/admin/login" className="inline-flex mt-6 text-sm font-semibold text-primary hover:underline">Back to sign in</a>
        </div>
      </div>
    )
  }

  return <Outlet />
}

