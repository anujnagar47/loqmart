"use client"

import Image from "next/image"

const CRAFTS = [
  { name: "Pashmina weaving", region: "Kashmir", badge: "Artisan Handcrafted", image: "/images/crafts/pashmina-weaving.svg" },
  { name: "Blue pottery", region: "Jaipur, Rajasthan", badge: "GI-Certified Origin", image: "/images/crafts/jaipur-blue-pottery.svg" },
  { name: "Dokra metal casting", region: "Bastar, Chhattisgarh", badge: "Artisan Handcrafted", image: "/images/crafts/bastar-dhokra-metalwork.svg" },
  { name: "Banarasi silk", region: "Varanasi, Uttar Pradesh", badge: "GI-Certified Origin", image: "/images/crafts/banarasi-silk-weaving.svg" },
]

export function CraftShowcase() {
  return <section className="bg-white px-4 py-12 sm:px-6 lg:py-16" aria-labelledby="craft-showcase-title">
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#725c00]">Made across India</p>
          <h2 id="craft-showcase-title" className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">Craft traditions, region by region</h2>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CRAFTS.map(craft => <article key={craft.name} className="overflow-hidden border border-[#E5E7EB] bg-white">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#f3f3f3]">
            <Image src={craft.image} alt={`${craft.name}, traditional craft of ${craft.region}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" />
            <span className="absolute left-3 top-3 bg-white/95 px-2.5 py-1 text-xs font-medium text-[#111827]">{craft.region}</span>
          </div>
          <div className="flex min-h-16 items-center justify-between gap-2 px-3 py-3">
            <h3 className="text-sm font-semibold text-[#111827]">{craft.name}</h3>
            <span className="shrink-0 border border-[#d0c6ac] px-2 py-1 text-[10px] font-medium text-[#725c00]">{craft.badge}</span>
          </div>
        </article>)}
      </div>
    </div>
  </section>
}

