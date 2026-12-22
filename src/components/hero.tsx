"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Handshake, Map, ShieldCheck } from "lucide-react"
import { useLanguage } from "@/lib/i18n/LanguageContext"

const HERO_IMAGES = [
  { src: "/images/state-heroes/RJ.webp", alt: "Jaipur artisan painting a blue pottery vessel" },
  { src: "/images/state-heroes/JK.webp", alt: "Kashmiri artisan weaving a pashmina textile" },
  { src: "/images/state-heroes/CT.webp", alt: "Bastar artisan crafting a traditional Dokra metal figure" },
  { src: "/images/state-heroes/ML.webp", alt: "Meghalaya artisan weaving cane and bamboo goods" },
  { src: "/images/state-heroes/UP.webp", alt: "Varanasi artisan weaving Banarasi silk" },
]

const TRUST_ITEMS = [
  { label: "Trusted Sellers", Icon: ShieldCheck },
  { label: "Pan-India Collection", Icon: Map },
  { label: "Support Local Artisans", Icon: Handshake },
]

export function Hero() {
  const { t } = useLanguage()
  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % HERO_IMAGES.length)
    }, 3500)
    return () => window.clearInterval(timer)
  }, [])

  const move = (direction: -1 | 1) => {
    setActiveIndex((index) => (index + direction + HERO_IMAGES.length) % HERO_IMAGES.length)
  }

  const finishTouch = (endX: number) => {
    if (touchStartX.current === null) return
    const distance = endX - touchStartX.current
    if (Math.abs(distance) > 55) move(distance < 0 ? 1 : -1)
    touchStartX.current = null
  }

  return (
    <section className="bg-white px-4 pb-7 pt-4 sm:px-6 lg:pb-9 lg:pt-6" role="region" aria-roledescription="carousel" aria-label="Discover Indian products">
      <div
        className="relative mx-auto max-w-7xl overflow-hidden border-b border-outline-variant bg-on-surface"
        onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null }}
        onTouchEnd={(event) => finishTouch(event.changedTouches[0]?.clientX ?? 0)}
      >
        <div
          className="flex w-full transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {HERO_IMAGES.map((slide, index) => (
            <article
              key={slide.src}
              role="group"
              aria-label={`Banner ${index + 1} of ${HERO_IMAGES.length}`}
              aria-roledescription="slide"
              aria-hidden={index !== activeIndex}
              inert={index !== activeIndex}
              className="relative min-h-[700px] w-full shrink-0 bg-on-surface sm:min-h-[620px] md:min-h-[560px]"
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="(max-width: 767px) 100vw, 90vw"
                className="object-cover object-[62%_center]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-on-surface/35" />

              <div className="relative z-10 flex min-h-[700px] max-w-[760px] flex-col justify-center px-5 pb-14 pt-10 sm:min-h-[620px] sm:px-10 md:min-h-[560px] md:px-12 lg:px-16">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-container drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] sm:text-xs">
                  Handmade and machine-made goods from India
                </p>
                <h1 className="mb-4 text-[clamp(2rem,4.3vw,3.75rem)] font-extrabold leading-[1.05] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  <span className="block">{t("hero.title1")}</span>
                  <span className="block text-primary-container">{t("hero.title2")}</span>
                </h1>
                <p className="mb-6 max-w-[540px] text-sm leading-6 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] sm:text-base sm:leading-7">
                  {t("hero.subtitle")}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link href="/category" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary-container px-5 text-sm font-bold text-on-primary-fixed transition-colors hover:brightness-95">
                    {t("hero.exploreProducts")}
                  </Link>
                  <Link href="/india-map" className="inline-flex min-h-11 items-center justify-center rounded-md border border-white bg-on-surface/40 px-5 text-sm font-semibold text-white transition-colors hover:bg-on-surface/70">
                    {t("hero.chooseState")}
                  </Link>
                </div>
                <div className="mt-7 grid grid-cols-3 divide-x divide-white/45 border-t border-white/45 pt-4 sm:mt-8 md:max-w-[570px]">
                  {TRUST_ITEMS.map(({ label, Icon }) => (
                    <div key={label} className="flex items-center gap-2 px-2 first:pl-0 sm:gap-2.5 sm:px-3">
                      <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary sm:h-6 sm:w-6" strokeWidth={1.7} />
                      <span className="text-[10px] font-semibold leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] sm:text-xs">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pointer-events-none absolute bottom-4 right-4 z-20 flex items-center gap-2 sm:bottom-5 sm:right-5">
          <div role="group" className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 shadow-sm" aria-label="Choose hero slide">
            {HERO_IMAGES.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show banner ${index + 1} of ${HERO_IMAGES.length}`}
                aria-current={activeIndex === index ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${activeIndex === index ? "w-5 bg-primary" : "w-2 bg-on-surface/30 hover:bg-on-surface/60"}`}
              />
            ))}
          </div>
          <div className="pointer-events-auto flex gap-1.5">
            <button type="button" onClick={() => move(-1)} aria-label="Previous banner" className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-white/95 text-on-surface shadow-sm hover:bg-surface-container-low">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Next banner" className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-white/95 text-on-surface shadow-sm hover:bg-surface-container-low">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
