import { Hero } from "@/components/hero"
import { TrustBar } from "@/components/trust-bar"
import { CategoryGrid } from "@/components/category-grid"
import { HomeProductRow } from "@/components/home-product-row"
import { RecentlyViewedRow } from "@/components/recently-viewed-row"
import { StateFeed } from "@/components/state-feed"
import { BlogPreview } from "@/components/blog-preview"
import { fetchProductsList } from "@/lib/products"
import { CraftShowcase, RegionalProductMarquee } from "@/components/craft-showcase"
import { IndiaMap } from "@/components/map/IndiaMap"
import { SponsoredSlot } from "@/components/sponsored-slot"
import type { Product } from "@/types/database"
import { usableProductImage } from "@/lib/product-images"

function uniqueStorefrontProducts(candidates: Product[], seenIds: Set<string>, seenNames: Set<string>, seenImages: Set<string>, sellerCounts = new Map<string, number>()) {
  const selected: Product[] = []
  for (const product of candidates) {
    const cleanName = product.name.toLowerCase().replace(/\s*\([^)]*\)\s*$/, "").replace(/[^a-z0-9]+/g, " ").trim()
    const image = usableProductImage(product.images)
    const imageKey = image ? (() => { try { const url = new URL(image, "https://loqmart.local"); return `${url.pathname}${url.search}` } catch { return image } })() : ""
    const sellerId = product.seller_id || product.sellers?.id || "unknown"
    const sellerCount = sellerCounts.get(sellerId) || 0
    if (/\b(test|demo|sample|placeholder)\b/i.test(product.name) || seenIds.has(product.id) || (cleanName && seenNames.has(cleanName)) || (imageKey && seenImages.has(imageKey)) || sellerCount >= 2) continue
    selected.push(product)
    seenIds.add(product.id)
    if (cleanName) seenNames.add(cleanName)
    if (imageKey) seenImages.add(imageKey)
    sellerCounts.set(sellerId, sellerCount + 1)
    if (selected.length === 8) break
  }
  return selected
}

// Without this, Next.js bakes getHeroStats()'s result into the static HTML
// at build time and never refreshes it — real numbers that go stale the
// moment they're deployed are worse than an honest static placeholder.
export const revalidate = 3600 // 1 hour

export default async function HomePage() {
  const [bestSellers, highlights, newArrivals] = await Promise.all([
    fetchProductsList({ sort: "sold_desc", limit: 48 }),
    fetchProductsList({ mode: "handmade", sort: "rating_desc", limit: 48 }),
    fetchProductsList({ sort: "created_at_desc", limit: 48 }),
  ])

  const seenProductIds = new Set<string>()
  const seenNames = new Set<string>()
  const seenImages = new Set<string>()
  const sellerCounts = new Map<string, number>()
  const bestsellerProducts = uniqueStorefrontProducts(bestSellers.products, seenProductIds, seenNames, seenImages, sellerCounts)
  const highlightProducts = uniqueStorefrontProducts(highlights.products, seenProductIds, seenNames, seenImages, sellerCounts)
  const newArrivalProducts = uniqueStorefrontProducts(newArrivals.products, seenProductIds, seenNames, seenImages, sellerCounts)


  return (
    <>
      <SponsoredSlot placement="home_hero" />
      <Hero />
      <TrustBar />
      <CategoryGrid />
      <CraftShowcase />
      <HomeProductRow
        preset="bestSellers"
        href="/best-sellers"
        products={bestsellerProducts}
        badge="rank"
      />
      <HomeProductRow
        eyebrow="Selected Pieces"
        title="A closer look at regional craft"
        subtitle="Explore selected products from across India"
        href="/deals"
        hrefLabel="Explore highlights"
        products={highlightProducts}
        tone="dark"
      />
      <HomeProductRow
        preset="newArrivals"
        href="/new"
        products={newArrivalProducts}
        tone="dark"
        badge="new"
      />
      <RecentlyViewedRow />
      <StateFeed excludeIds={[...seenProductIds]} />
      <IndiaMap />
      <BlogPreview />
      <RegionalProductMarquee />
    </>
  )
}
