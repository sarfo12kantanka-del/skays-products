export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function formatPrice(amount: number | string | null | undefined, currency = 'GHS') {
  const n = typeof amount === 'string' ? Number(amount) : amount ?? 0
  const prefix = currency === 'GHS' ? 'GH₵' : currency === 'USD' ? '$' : currency + ' '
  return `${prefix}${n.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function truncate(text: string, max = 120) {
  if (text.length <= max) return text
  return text.slice(0, max).trimEnd() + '…'
}

export function getWhatsAppLink(number: string, message: string) {
  const digits = number.replace(/[^\d]/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function getPrimaryImage(
  images: { image_url: string; is_primary: boolean; display_order: number }[] | null | undefined,
  fallback?: string
) {
  if (!images || images.length === 0) return fallback || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop'
  const primary = images.find((i) => i.is_primary) ?? [...images].sort((a, b) => a.display_order - b.display_order)[0]
  return primary?.image_url || fallback || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop'
}

export function parseSpecifications(specs: unknown): { label: string; value: string }[] {
  if (!specs) return []
  if (Array.isArray(specs)) {
    return specs
      .filter((s) => s && typeof s === 'object' && 'label' in (s as any) && 'value' in (s as any))
      .map((s: any) => ({ label: String(s.label), value: String(s.value) }))
  }
  return []
}
