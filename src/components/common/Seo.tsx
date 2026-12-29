import { useEffect } from "react"

type Props = { title: string; description?: string; image?: string }

export function Seo({ title, description, image }: Props) {
  useEffect(() => {
    const full = title.includes("SKay") ? title : `${title} | SKay's Products`
    document.title = full
    const setMeta = (name: string, content: string, attr: "name" | "property" = "name") => {
      if (!content) return
      let el = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, name); document.head.appendChild(el) }
      el.setAttribute("content", content)
    }
    if (description) {
      setMeta("description", description)
      setMeta("og:description", description, "property")
    }
    setMeta("og:title", full, "property")
    if (image) setMeta("og:image", image, "property")
  }, [title, description, image])
  return null
}
