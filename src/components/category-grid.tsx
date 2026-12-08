"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/lib/i18n/LanguageContext"
import { CRAFT_CATEGORIES, categoryHref } from "@/lib/craft-taxonomy"

export function CategoryGrid() {
  const { t } = useLanguage()
  const [availableCategories, setAvailableCategories] = useState<Array<{ id: string; name: string; slug: string; image_url: string | null }>>([])

  useEffect(() => {
    const controller = new AbortController()

    fetch("/api/categories", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Categories unavailable")
        return response.json()
      })
      .then((data) => {
        setAvailableCategories((data.categories || []) as Array<{ id: string; name: string; slug: string; image_url: string | null }>)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [])

  return (
    <section className="bg-white px-4 py-7 sm:px-6 md:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex items-end justify-between gap-4 sm:mb-9">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#111827]">
              {t("categoryGrid.eyebrow")}
            </p>
            <h2 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
              {t("categoryGrid.titleLine1")}{" "}{t("categoryGrid.titleLine2")}
            </h2>
          </div>
          <Link
            href="/category"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-semibold text-[#4B5563] transition-colors hover:text-[#111827]"
          >
            {t("common.viewAll")}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10">
          {CRAFT_CATEGORIES.map((category) => {
            const href = categoryHref(category, availableCategories)
            const artwork = category.image
            return (
              <Link
                key={category.slug}
                href={href}
                className="group flex min-w-0 flex-col items-start rounded-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#725c00]"
              >
                <span className="relative mb-3 block aspect-[18/13] w-full overflow-hidden">
                  <Image src={artwork} alt={`${category.name} artisan craft study`} fill sizes="(max-width: 640px) 46vw, (max-width: 1024px) 22vw, 280px" className="object-contain transition-transform duration-500 ease-out group-hover:-translate-y-1" />
                </span>
                <span className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806a31]">{String(CRAFT_CATEGORIES.indexOf(category) + 1).padStart(2, "0")} / Craft study</span>
                <span className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-[#1a1c1c] transition-colors group-hover:text-[#725c00] sm:text-sm">
                  {category.name}
                </span>
                <span className="line-clamp-2 text-[11px] leading-4 text-[#625e53] sm:text-xs">{category.summary}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
