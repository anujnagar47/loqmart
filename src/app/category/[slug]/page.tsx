import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { createServiceClient } from "@/lib/supabase/admin"
import { fetchProductsList, parseProductListSearchParams } from "@/lib/products"
import { ProductListingClient } from "@/components/product-listing/ProductListingClient"
import { CRAFT_CATEGORIES, displayCategoryName } from "@/lib/craft-taxonomy"

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

async function getCategory(slug: string) {
  const supabase = createServiceClient()
  const { data } = await supabase.from("categories").select("id, name, description").eq("slug", slug).maybeSingle()
  return data
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategory(slug)
  const curated = CRAFT_CATEGORIES.find((item) => item.slug === slug)
  if (!category && !curated) return { title: "Category — LoqMart" }
  const categoryName = category ? displayCategoryName({ name: category.name, slug }) : curated!.name

  const description = category?.description
    || curated?.summary
    || `Explore ${categoryName} and regional craft from sellers across India on LoqMart.`

  return {
    title: `${categoryName} — LoqMart`,
    description,
    openGraph: { title: `${category?.name || categoryName} — LoqMart`, description, type: "website" },
  }
}

type SearchParams = Record<string, string | undefined>

export default async function CategorySlugPage({
  params, searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<SearchParams>
}) {
  const { slug } = await params
  const sp = await searchParams
  const category = await getCategory(slug)
  const curated = CRAFT_CATEGORIES.find((item) => item.slug === slug)
  if (!category && !curated) notFound()
  if (!category) {
    return (
      <main className="min-h-[55vh] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{curated!.name}</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-on-surface">This collection is being prepared</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-on-surface-variant">
            {curated!.summary} No products are listed in this collection yet.
          </p>
          <Link href="/category" className="mt-6 inline-flex min-h-11 items-center rounded-sm bg-primary-container px-5 text-sm font-bold text-on-primary-fixed">
            Browse all categories
          </Link>
        </div>
      </main>
    )
  }
  const categoryName = displayCategoryName({ name: category.name, slug })

  const listParams = parseProductListSearchParams(sp)
  listParams.category = category.id
  listParams.limit = 12
  const result = await fetchProductsList(listParams)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Categories", item: `${BASE_URL}/category` },
      { "@type": "ListItem", position: 3, name: categoryName, item: `${BASE_URL}/category/${slug}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductListingClient
        key={JSON.stringify(sp)}
        title={categoryName}
        subtitle={category.description || undefined}
        anchorCategory={{ id: category.id, name: category.name }}
        initialProducts={result.products}
        initialTotal={result.total}
        initialError={Boolean(result.error)}
      />
    </>
  )
}
