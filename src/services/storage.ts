import { supabase } from "@/lib/supabase"

export async function uploadImage(
  bucket: "product-images" | "category-images" | "banners" | "branding",
  file: File,
  folder = ""
) {
  const _ext = file.name.split(".").pop()?.toLowerCase() || "jpg"
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(0, 60)
  const path = `${folder ? folder + "/" : ""}${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  })
  if (error) throw error
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return { publicUrl: data.publicUrl, path }
}

export async function deleteImage(bucket: string, path: string) {
  if (!path) return
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) throw error
}


