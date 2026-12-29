import { useState } from "react"
import { useLocation, useNavigate, Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, Lock, Mail, ArrowLeft } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { BrandLogo } from "@/components/common/BrandLogo"
import { Seo } from "@/components/common/Seo"

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})
type FormValues = z.infer<typeof schema>

export function AdminLoginPage() {
  const { signIn, user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from || "/admin/dashboard"
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [resetMode, setResetMode] = useState(false)
  const [resetEmail, setResetEmail] = useState("")
  const [resetMsg, setResetMsg] = useState("")
  const [resetErr, setResetErr] = useState("")
  const [resetBusy, setResetBusy] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  // If already signed in as admin, bounce.
  if (user && isAdmin) {
    navigate(from, { replace: true })
  }

  const onSubmit = async (values: FormValues) => {
    setError("")
    const { error } = await signIn(values.email, values.password)
    if (error) { setError(error); return }
    navigate(from, { replace: true })
  }

  const onReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setResetErr(""); setResetMsg("")
    if (!resetEmail.trim()) { setResetErr("Enter your email address."); return }
    setResetBusy(true)
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
      redirectTo: `${window.location.origin}/admin/login`,
    })
    setResetBusy(false)
    if (error) setResetErr(error.message)
    else setResetMsg("If an account exists for that email, a password reset link has been sent.")
  }

  return (
    <>
      <Seo title="Admin Login" description="Sign in to manage SKay's Products." />
      <div className="min-h-screen bg-navy flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-blue-400/10 blur-[100px]" />
        <div className="relative w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex justify-center"><BrandLogo light showTagline /></div>
          </div>
          <div className="bg-white rounded-2xl shadow-2xl p-7 md:p-8">
            <div className="mb-6">
              <p className="text-primary font-semibold text-xs tracking-[0.16em] uppercase mb-2">Administration</p>
              <h1 className="font-display text-2xl font-bold text-navy">{resetMode ? "Reset password" : "Sign in"}</h1>
              <p className="text-sm text-slate-600 mt-1">
                {resetMode ? "We'll email you a password reset link." : "Access the SKay's Products dashboard."}
              </p>
            </div>

            {resetMode ? (
              <form onSubmit={onReset} className="space-y-4">
                {resetErr && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{resetErr}</div>}
                {resetMsg && <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm">{resetMsg}</div>}
                <div>
                  <label className="label-text" htmlFor="reset-email">Email address</label>
                  <div className="relative">
                    <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input id="reset-email" type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="input-field !pl-10" placeholder="you@example.com" />
                  </div>
                </div>
                <button type="submit" disabled={resetBusy} className="btn-primary w-full">{resetBusy ? "Sending..." : "Send reset link"}</button>
                <button type="button" onClick={() => { setResetMode(false); setResetMsg(""); setResetErr("") }} className="w-full text-sm font-medium text-slate-600 hover:text-primary">
                  Back to sign in
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
                <div>
                  <label className="label-text" htmlFor="email">Email address</label>
                  <div className="relative">
                    <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input id="email" type="email" autoComplete="email" className="input-field !pl-10" placeholder="admin@skaysproducts.com" {...register("email")} />
                  </div>
                  {errors.email && <p className="text-xs text-sale mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="label-text !mb-0" htmlFor="password">Password</label>
                    <button type="button" onClick={() => setResetMode(true)} className="text-xs font-semibold text-primary hover:underline">Forgot password?</button>
                  </div>
                  <div className="relative">
                    <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input id="password" type={showPw ? "text" : "password"} autoComplete="current-password" className="input-field !pl-10 !pr-10" placeholder="Enter your password" {...register("password")} />
                    <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label={showPw ? "Hide password" : "Show password"}>
                      {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs text-sale mt-1">{errors.password.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3">
                  {isSubmitting ? "Signing in..." : "Sign in"}
                </button>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-line">
              <p className="text-xs text-slate-500 leading-relaxed">
                Admin access is restricted. If you need access, ask an existing administrator to assign the <span className="font-mono bg-slate-100 px-1 rounded">admin</span> role to your account in Supabase.
              </p>
            </div>
          </div>
          <div className="mt-6 text-center">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
              <ArrowLeft size={15} /> Back to website
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
