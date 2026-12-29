import { cn } from "@/utils/format"
import { X } from "lucide-react"

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-navy font-display">{title}</h1>
        {description && <p className="text-sm text-slate-600 mt-1">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, tone = "blue" }: { label: string; value: string | number; icon: any; tone?: "blue"|"green"|"amber"|"red"|"slate" }) {
  const tones: Record<string, string> = {
    blue: "bg-blue-50 text-primary",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    slate: "bg-slate-100 text-slate-600",
  }
  return (
    <div className="bg-white rounded-2xl border border-line p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="mt-2 text-3xl font-bold text-navy">{value}</p>
        </div>
        <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center shrink-0", tones[tone])}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-line p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
        <span className="text-xl">?</span>
      </div>
      <h3 className="font-semibold text-navy">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate"|"green"|"amber"|"red"|"blue" }) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-primary",
  }
  return <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold", tones[tone])}>{children}</span>
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", onConfirm, onCancel, busy }: { open: boolean; title: string; message: string; confirmLabel?: string; onConfirm: () => void; onCancel: () => void; busy?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy/50" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-navy">{title}</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{message}</p>
          </div>
          <button onClick={onCancel} className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"><X size={16} /></button>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg">Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-60">
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Toast({ message, tone = "success", onClose }: { message: string; tone?: "success" | "error"; onClose: () => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-[120]">
      <div className={cn("flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white", tone === "success" ? "bg-[#0f7a45]" : "bg-red-600")}>
        <span>{message}</span>
        <button onClick={onClose} className="text-white/80 hover:text-white"><X size={16} /></button>
      </div>
    </div>
  )
}
