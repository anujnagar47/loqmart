import Link from "next/link"
import { ArrowUpRight, Package } from "lucide-react"
import { CRAFT_CATEGORIES } from "@/lib/craft-taxonomy"

export interface CategoryDirectoryItem {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  mode: string | null
  product_count: number | null
}

const GROUPS = [
  { title: "Handmade & Heritage", mode: "handmade" },
  { title: "Machine-Made Essentials", mode: "machine_made" },
  { title: "Other Categories", mode: "other" },
] as const

export function CategoryDirectory({ categories }: { categories: CategoryDirectoryItem[] }) {
  const curated = CRAFT_CATEGORIES.map((category, index) => {
    const live = categories.find((item) => item.slug === category.slug)
    return {
      id: live?.id || category.slug,
      slug: category.slug,
      name: category.name,
      description: category.summary,
      product_count: live?.product_count ?? 0,
      mode: "handmade",
      index,
      isConfigured: Boolean(live),
    }
  })
  const extras = categories
    .filter((item) => !CRAFT_CATEGORIES.some((category) => category.slug === item.slug))
    .map((item) => ({ ...item, index: -1, isConfigured: true }))
  const allCategories = [...curated, ...extras]

  return (
    <main className="min-h-[60vh] bg-white px-4 py-8 sm:px-6 md:py-12">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Browse the collection</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-on-surface md:text-4xl">Shop by category</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
          Choose a collection to browse only products classified in that category. Product types describe the collection and do not imply current stock.
        </p>

        <div className="mt-8 space-y-10">
          {GROUPS.map((group) => {
            const items = allCategories.filter((category) =>
              group.mode === "other" ? !category.mode : category.mode === group.mode
            )
            if (items.length === 0) return null

            return (
              <section key={group.title} aria-labelledby={`category-group-${group.mode}`}>
                <h2 id={`category-group-${group.mode}`} className="mb-4 text-xl font-bold tracking-tight text-on-surface">
                  {group.title}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {items.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${category.slug}`}
                      className="group overflow-hidden rounded-md border border-outline-variant bg-white transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <div className="relative aspect-square overflow-hidden bg-surface-container-low">
                        {category.index >= 0 ? (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-no-repeat transition-transform duration-200 group-hover:scale-[1.02]"
                            style={{
                              backgroundImage: "url('/images/categories/loqmart-category-atlas.jpg')",
                              backgroundSize: "600% 300%",
                              backgroundPosition: `${(category.index % 6) * 20}% ${Math.floor(category.index / 6) * 50}%`,
                            }}
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center"><Package aria-hidden="true" className="h-8 w-8 text-primary" strokeWidth={1.5} /></div>
                        )}
                      </div>
                      <div className="p-3 sm:p-4">
                        <h3 className="flex items-start justify-between gap-2 text-sm font-bold leading-5 text-on-surface">
                          <span>{category.name}</span>
                          <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-on-surface-variant transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </h3>
                        {category.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-on-surface-variant">{category.description}</p>}
                        <p className="mt-3 text-xs font-semibold text-primary">
                          {category.isConfigured
                            ? (category.product_count ?? 0) > 0 ? `${(category.product_count ?? 0).toLocaleString("en-IN")} listed products` : "No products listed yet"
                            : "Collection being prepared"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </main>
  )
}
