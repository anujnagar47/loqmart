/** Legacy missing-image sentinel emitted by the first JBS import. */
export function isUnavailableImportedImage(src?: string | null): boolean {
  return Boolean(src && /^\/images\/products\/jbs-.*\.png(?:\?.*)?$/i.test(src))
}

export function usableProductImage(images?: string[] | null): string | undefined {
  return images?.find((src) => typeof src === "string" && src.trim() && !isUnavailableImportedImage(src))
}

export function withoutUnavailableProductImages<T extends { images?: string[] | null }>(product: T): T {
  return { ...product, images: (product.images || []).filter((src) => !isUnavailableImportedImage(src)) }
}
import { CRAFT_CATEGORIES } from "@/lib/craft-taxonomy"

export function productFallbackImage(name: string, tags: string[] = []): string {
  const text = `${name} ${tags.join(" ")}`.toLowerCase()
  const productArtwork: Record<string, string> = {
    "cue tip repair clamp": "/images/products/jbs-billiards-accessory-cue-tip-repair-clamp.svg",
    "billiards and pool hanging rubber": "/images/products/jbs-billiards-accessory-billiards-and-pool-hanging-rubber.svg",
    "pool ball tray": "/images/products/jbs-ball-case-and-tray-pool-ball-tray.svg",
    "snooker ball tray": "/images/products/jbs-ball-case-and-tray-snooker-ball-tray.svg",
  }
  const exactProductArtwork = productArtwork[name.toLowerCase()]
  if (exactProductArtwork) return exactProductArtwork
  if (text.match(/billiard|pool|snooker|cue|ball/)) return "/images/products/jbs-billiards-accessory-billiards-table-iron.svg"
  const category = text.match(/potter|ceramic|vase|clay/) ? "artisan-pottery-ceramics"
    : text.match(/metal|brass|bronze|dok(r)?a|table/) ? "master-metalwork-casting"
    : text.match(/wood|carv|furniture|toy/) ? "carved-woods-lacquerware"
    : text.match(/paint|art|miniature|madhubani/) ? "traditional-fine-art-miniatures"
    : text.match(/spice|food|honey|turmeric/) ? "gourmet-spices-origin-foods"
    : text.match(/jewel|filigree|ornament/) ? "filigree-heritage-adornments"
    : text.match(/bamboo|cane|basket|fiber/) ? "cane-bamboo-natural-fibers"
    : CRAFT_CATEGORIES[0].slug
  return `/images/categories/${category}.svg`
}
