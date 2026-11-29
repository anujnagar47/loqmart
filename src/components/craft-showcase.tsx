"use client"

const CRAFTS = [
  { name: "Pashmina weaving", region: "Kashmir", badge: "Artisan Handcrafted" },
  { name: "Blue pottery", region: "Jaipur, Rajasthan", badge: "GI-Certified Origin" },
  { name: "Dokra metal casting", region: "Bastar, Chhattisgarh", badge: "Artisan Handcrafted" },
  { name: "Banarasi silk", region: "Varanasi, Uttar Pradesh", badge: "GI-Certified Origin" },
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
          <div className="relative aspect-[4/3] overflow-hidden bg-[radial-gradient(ellipse_at_75%_30%,rgba(252,208,32,.3),transparent_40%),linear-gradient(135deg,#f7f1df,#e7ddc2)]" role="img" aria-label={`${craft.name} image pending upload`}>
            <div className="absolute inset-0 flex items-end p-4"><span className="border border-[#725c00]/25 bg-white/75 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-[#725c00]">Craft image pending</span></div>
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

