"use client"

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { ArrowRight, MapPin, MessageSquareText, X } from "lucide-react"
import { regionalProducts, regionalRegions, regionForState, type RegionalProduct, type RegionalRegion } from "@/data/regionalProducts"

function RegionalInquiry({ product, onClose }: { product: RegionalProduct; onClose: () => void }) {
  const [fullName, setFullName] = useState("")
  const [contact, setContact] = useState("")
  const [note, setNote] = useState("")
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    return () => { document.body.style.overflow = oldOverflow; window.removeEventListener("keydown", onKey) }
  }, [onClose])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage("")
    if (!fullName.trim() || !contact.trim()) { setMessage("Please add your name and email or phone number."); return }
    if (!consent) { setMessage("Please agree to receive one availability update."); return }
    setBusy(true)
    try {
      const response = await fetch("/api/demand-requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: [product.name, fullName.trim(), note.trim()].filter(Boolean).join(" | ").slice(0, 140), stateCode: product.stateCode, contact: contact.trim(), contactConsent: consent, source: "homepage" }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "We could not record your interest. Please try again.")
      setSubmitted(true)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not record your interest. Please try again.")
    } finally { setBusy(false) }
  }

  return <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0f172a]/55 p-0 sm:items-center sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section role="dialog" aria-modal="true" aria-labelledby="regional-inquiry-title" className="relative grid max-h-[92dvh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-t-xl bg-white shadow-2xl sm:grid-cols-2 sm:rounded-xl">
      <button type="button" onClick={onClose} aria-label="Close regional craft details" className="absolute right-3 top-3 z-10 rounded-full bg-white/95 p-2 text-[#111827] shadow-sm"><X size={19}/></button>
      <div className="relative min-h-64 bg-[#f6f3ec] sm:min-h-[470px]">
        <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" unoptimized onError={event => { event.currentTarget.src = "/images/crafts/pashmina-weaving.svg" }}/>
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-sm bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#111827]"><MapPin size={13}/>{product.city}, {product.state}</span>
      </div>
      <div className="flex flex-col p-6 sm:p-8">
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#725c00]">{product.category}</p>
        <h2 id="regional-inquiry-title" className="mt-2 text-2xl font-bold tracking-tight text-[#111827]">{product.name}</h2>
        <span className="mt-3 w-fit border border-[#d0c6ac] px-2.5 py-1 text-[10px] font-semibold text-[#725c00]">{product.badge}</span>
        <p className="mt-4 text-sm leading-6 text-[#4d4632]">{product.shortDescription}</p>
        <p className="mt-5 border-l-2 border-[#f5c518] bg-[#f6f3ec] px-3 py-3 text-sm font-semibold leading-5 text-[#111827]">Coming Soon — Soon it will be available on LoqMart.</p>
        {submitted ? <div role="status" className="mt-6 rounded-md bg-[#f6f3ec] p-4"><p className="font-semibold text-[#111827]">Your interest is noted.</p><p className="mt-1 text-sm leading-5 text-[#4d4632]">We’ll use this request to guide our regional artisan onboarding.</p><button type="button" onClick={onClose} className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#0f172a] px-4 py-2.5 text-sm font-semibold text-white">Continue browsing<ArrowRight size={15}/></button></div> : <form onSubmit={submit} className="mt-6 space-y-3">
          <div><h3 className="text-sm font-semibold text-[#111827]">Inquire Now</h3><p className="mt-1 text-xs leading-5 text-[#4d4632]">Register your interest in this craft. We’ll use your details for one availability update.</p></div>
          <label className="block text-xs font-medium text-[#4d4632]">Name<input required value={fullName} onChange={event => setFullName(event.target.value)} maxLength={40} autoComplete="name" placeholder="Your name" className="mt-1.5 h-11 w-full rounded-sm border border-[#d0c6ac] px-3 text-sm text-[#111827] outline-none focus:border-[#725c00]"/></label>
          <label className="block text-xs font-medium text-[#4d4632]">Email or phone<input required value={contact} onChange={event => setContact(event.target.value)} maxLength={180} autoComplete="email" placeholder="Email address or phone number" className="mt-1.5 h-11 w-full rounded-sm border border-[#d0c6ac] px-3 text-sm text-[#111827] outline-none focus:border-[#725c00]"/></label>
          <label className="block text-xs font-medium text-[#4d4632]">Message <span className="font-normal">(optional)</span><textarea value={note} onChange={event => setNote(event.target.value)} maxLength={50} rows={2} placeholder="Add a note" className="mt-1.5 w-full resize-y rounded-sm border border-[#d0c6ac] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#725c00]"/></label>
          <label className="flex items-start gap-2 text-xs leading-5 text-[#4d4632]"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-1 accent-[#725c00]"/>I agree to receive one availability update about this craft.</label>
          {message && <p role="alert" className="text-xs text-red-700">{message}</p>}
          <button type="submit" disabled={busy || (!!contact && !consent)} className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0f172a] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#f5c518] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-60"><MessageSquareText size={16}/>{busy ? "Sending request…" : "Inquire Now"}</button>
        </form>}
      </div>
    </section>
  </div>
}

function CraftCard({ product, onSelect, compact = false }: { product: RegionalProduct; onSelect: (product: RegionalProduct) => void; compact?: boolean }) {
  return <button type="button" onClick={() => onSelect(product)} className={`group block w-full overflow-hidden border border-[#e7e1d5] bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725c00] ${compact ? "min-w-64 max-w-64 rounded-md" : "rounded-sm"}`}>
    <div className={`relative overflow-hidden bg-[#f6f3ec] ${compact ? "h-32" : "aspect-[4/3]"}`}>
      <Image src={product.imageUrl} alt={product.name} fill sizes={compact ? "256px" : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" unoptimized onError={event => { event.currentTarget.src = "/images/crafts/pashmina-weaving.svg" }}/>
      <span className="absolute left-2.5 top-2.5 rounded-sm bg-white/95 px-2 py-1 text-[10px] font-medium text-[#111827]">{product.city}</span>
    </div>
    <div className="p-3">
      <div className="flex items-start justify-between gap-2"><h3 className="line-clamp-2 text-sm font-semibold leading-5 text-[#111827]">{product.name}</h3><span className="shrink-0 border border-[#d0c6ac] px-1.5 py-1 text-[9px] font-medium leading-3 text-[#725c00]">{product.badge === "GI-Certified Origin" ? "GI Origin" : "Handcrafted"}</span></div>
      <p className="mt-1.5 flex items-center gap-1 text-xs text-[#4d4632]"><MapPin size={12}/>{product.state}</p>
      <p className="mt-2 text-xs font-semibold text-[#725c00]">Inquire Now <span aria-hidden="true">→</span></p>
    </div>
  </button>
}

export function CraftShowcase() {
  const [region, setRegion] = useState<RegionalRegion>("All regions")
  const [selected, setSelected] = useState<RegionalProduct | null>(null)
  const featured = regionalProducts.slice(0, 12)
  const visible = useMemo(() => region === "All regions" ? regionalProducts : regionalProducts.filter(product => regionForState(product.stateCode) === region), [region])

  return <>
    <section className="bg-white px-4 py-12 sm:px-6 lg:py-16" aria-labelledby="craft-showcase-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6"><p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#725c00]">Made across India</p><h2 id="craft-showcase-title" className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">Craft traditions, region by region</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#4d4632]">Discover 54 regional craft traditions and register your interest while our artisan network grows.</p></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{featured.slice(0, 4).map(product => <CraftCard key={product.id} product={product} onSelect={setSelected}/>)}</div>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter crafts by region">{regionalRegions.map(item => <button key={item} type="button" onClick={() => setRegion(item)} aria-pressed={region === item} className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${region === item ? "border-[#111827] bg-[#111827] text-white" : "border-[#d0c6ac] bg-white text-[#4d4632] hover:bg-[#f6f3ec]"}`}>{item}</button>)}</div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{visible.map(product => <CraftCard key={product.id} product={product} onSelect={setSelected}/>)}</div>
      </div>
    </section>
    {selected && <RegionalInquiry product={selected} onClose={() => setSelected(null)}/>}
  </>
}

export function RegionalProductMarquee() {
  const [selected, setSelected] = useState<RegionalProduct | null>(null)
  return <>
    <section className="overflow-hidden border-y border-[#e7e1d5] bg-[#f6f3ec] py-10" aria-labelledby="regional-marquee-title">
      <div className="mx-auto mb-5 max-w-7xl px-4 sm:px-6"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#725c00]">Coming Soon to LoqMart</p><h2 id="regional-marquee-title" className="mt-2 max-w-3xl text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">You will soon see all regional products from across India right here</h2></div>
      <div className="regional-marquee" aria-label="Coming soon regional crafts"><div className="regional-marquee-track">{[...regionalProducts, ...regionalProducts].map((product, index) => <CraftCard key={`${product.id}-${index}`} product={product} onSelect={setSelected} compact/>)}</div></div>
    </section>
    {selected && <RegionalInquiry product={selected} onClose={() => setSelected(null)}/>}
  </>
}
