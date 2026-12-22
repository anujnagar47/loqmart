"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/lib/i18n/LanguageContext"
import { CRAFT_CATEGORIES } from "@/lib/craft-taxonomy"

export function CategoryGrid() {
  const { t } = useLanguage()

  return (
    <section className="bg-white px-4 py-7 sm:px-6 md:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex items-end justify-between gap-4">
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

        <div className="grid grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8">
          {CRAFT_CATEGORIES.map((category, index) => {
            const artworkPosition = `${(index % 6) * 20}% ${Math.floor(index / 6) * 50}%`
            return (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="group flex min-w-0 flex-col items-center gap-2 rounded-md text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAB308]"
              >
                <span
                  aria-hidden="true"
                  className="relative mx-auto flex aspect-square w-full max-w-[76px] items-center justify-center overflow-hidden rounded-full border border-[#e8e4da] bg-[#f2ebd5] transition-all duration-200 group-hover:border-[#EAB308] group-hover:shadow-[0_0_0_3px_rgba(250,204,21,0.24)] sm:max-w-[112px]"
                >
                  <span
                    className="absolute inset-0 bg-no-repeat transition-transform duration-300 group-hover:scale-105"
                    style={{ backgroundImage: "url('/images/categories/loqmart-category-atlas.jpg')", backgroundSize: "600% 300%", backgroundPosition: artworkPosition }}
                  />
                </span>
                <span className="line-clamp-3 min-h-11 text-[11px] font-semibold leading-4 text-[#111827] transition-colors group-hover:text-[#111827]">
                  {category.name}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
