"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronLeft, ChevronRight, FileText, Globe2, ShieldCheck, Store, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"
import { FileUploadZone } from "@/components/ui/file-upload-zone"
import { createClient } from "@/lib/supabase/client"

const steps = ["Contact", "Business", "Location", "Products", "Documents", "Review"]
const categories = [
  "Handicrafts & artisan goods", "Textiles & handloom", "Home decor & lifestyle", "Jewellery & accessories",
  "Traditional & regional products", "Furniture & woodcraft", "Food & pantry", "Other",
]
const states = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi",
]
const businessTypes = ["Individual artisan", "Manufacturer", "Retailer", "Wholesaler", "Brand", "Other"]
const contactMethods = ["Phone call", "WhatsApp", "Email"]
const sourcingOptions = ["I make or manufacture them", "I source them from makers or suppliers", "A mix of both"]

type Application = {
  fullName: string
  email: string
  phone: string
  whatsapp: string
  contactMethod: string
  businessName: string
  businessType: string
  categories: string[]
  description: string
  yearEstablished: string
  website: string
  country: string
  state: string
  city: string
  address: string
  pincode: string
  productDescription: string
  productCount: string
  sourcing: string
  sellsOnline: string
  marketplaceLinks: string
  supportingDocuments: string[]
  productImages: string[]
  acceptTerms: boolean
  confirmAccuracy: boolean
}

const emptyApplication: Application = {
  fullName: "", email: "", phone: "", whatsapp: "", contactMethod: "Phone call",
  businessName: "", businessType: "", categories: [], description: "", yearEstablished: "", website: "",
  country: "India", state: "", city: "", address: "", pincode: "", productDescription: "", productCount: "",
  sourcing: "", sellsOnline: "", marketplaceLinks: "", supportingDocuments: [], productImages: [], acceptTerms: false, confirmAccuracy: false,
}

const benefits = [
  { icon: Globe2, title: "Reach more customers" },
  { icon: BadgeCheck, title: "Showcase authentic products" },
  { icon: Store, title: "Build your brand" },
  { icon: TrendingUp, title: "Grow your business" },
]
const sellerCategories = [
  { title: "Handicrafts", image: "/images/products/nehhdc-lp006.webp", alt: "Longpi black pottery from North East India" },
  { title: "Handlooms & textiles", image: "/images/products/nehhdc-cr003.webp", alt: "Eri silk textile from North East India" },
  { title: "Regional & traditional", image: "/images/products/nehhdc-kg006.webp", alt: "Kauna grass woven bag" },
  { title: "Art, décor & lifestyle", image: "/images/products/nehhdc-bm030.webp", alt: "Handmade bamboo lamp shade" },
]
const processSteps = [
  { icon: FileText, title: "Apply to become a seller", text: "Tell us about your business." },
  { icon: ShieldCheck, title: "Our team reviews your application", text: "We’ll follow up if we need more." },
  { icon: Store, title: "Get started on LoqMart", text: "Set up your seller profile." },
]

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return <label className="block text-sm font-semibold text-on-surface">
    <span>{label}{required && <span className="ml-1 text-primary" aria-hidden="true">*</span>}</span>
    {hint && <span className="mt-1 block text-xs font-normal leading-5 text-on-surface-variant">{hint}</span>}
    <span className="mt-2 block">{children}</span>
  </label>
}

const controlClass = "min-h-11 w-full rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm font-normal text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"

export function SellerAcquisitionPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<Application>(emptyApplication)
  const [userId, setUserId] = useState<string | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [reference, setReference] = useState("")

  useEffect(() => {
    let active = true
    const supabase = createClient()
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return
      const user = data.user
      setUserId(user?.id || null)
      if (user?.email) setForm(current => ({ ...current, email: current.email || user.email || "" }))
      try {
        const draft = sessionStorage.getItem("loqmart-seller-application-draft")
        if (draft) {
          const parsed = JSON.parse(draft) as Partial<Application>
          setForm(current => ({ ...current, ...parsed, email: user?.email || parsed.email || current.email }))
          sessionStorage.removeItem("loqmart-seller-application-draft")
          setStep(5)
        }
      } catch { /* Ignore an invalid local draft. */ }
      setAuthReady(true)
    })
    return () => { active = false }
  }, [])

  const update = <K extends keyof Application>(key: K, value: Application[K]) => setForm(current => ({ ...current, [key]: value }))
  const toggleCategory = (category: string) => update("categories", form.categories.includes(category) ? form.categories.filter(item => item !== category) : [...form.categories, category])

  const validateStep = () => {
    if (step === 0 && (!form.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) || form.phone.replace(/\D/g, "").length < 10)) return "Enter your name, a valid business email and a valid mobile number."
    if (step === 1 && (!form.businessName.trim() || !form.businessType || form.categories.length === 0)) return "Add your business name, choose a business type and select at least one category."
    if (step === 2 && (!form.country || !form.state || !form.city.trim() || !form.address.trim() || !/^\d{6}$/.test(form.pincode))) return "Complete your location details and enter a 6-digit PIN code."
    if (step === 3 && (!form.productDescription.trim() || !form.sourcing || !form.sellsOnline)) return "Describe your products and answer the product sourcing and online selling questions."
    return ""
  }

  const next = () => {
    const message = validateStep()
    if (message) { setError(message); return }
    setError("")
    setStep(current => Math.min(current + 1, 5))
  }

  const submit = async () => {
    if (!form.acceptTerms || !form.confirmAccuracy) { setError("Please accept the seller terms and confirm that your information is accurate."); return }
    if (!userId) {
      try { sessionStorage.setItem("loqmart-seller-application-draft", JSON.stringify(form)) } catch { /* The form remains available if storage is blocked. */ }
      router.push("/auth?next=%2Fsellers%23application")
      return
    }
    setSubmitting(true)
    setError("")
    try {
      const response = await fetch("/api/seller/lead-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.fullName, email: form.email, phone: form.phone, whatsapp: form.whatsapp,
          contact_method: form.contactMethod, business_name: form.businessName, business_type: form.businessType,
          categories: form.categories, description: form.description, year_established: form.yearEstablished,
          website: form.website, country: form.country, state: form.state, city: form.city,
          address: form.address, pincode: form.pincode, product_description: form.productDescription,
          product_count: form.productCount, sourcing: form.sourcing, sells_online: form.sellsOnline,
          marketplace_links: form.marketplaceLinks, supporting_documents: form.supportingDocuments,
          product_images: form.productImages,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "We couldn’t submit your application. Please try again.")
      setReference(result.reference || result.seller_id)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "We couldn’t submit your application. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return <>
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="LoqMart home" className="inline-flex items-center">
          <Image src="/loqmart-logo.png" alt="LoqMart" width={158} height={40} priority className="h-9 w-auto object-contain" />
        </Link>
        <a href="#application" className="inline-flex min-h-10 items-center justify-center gap-2 bg-primary-container px-4 text-sm font-bold text-on-primary-fixed transition-colors hover:brightness-95 sm:px-5">Start Selling <ArrowRight className="h-4 w-4" /></a>
      </div>
    </header>

    <section className="bg-white px-4 py-8 sm:px-6 md:py-12 lg:py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[.9fr_1.1fr] md:gap-12 lg:gap-16">
        <div className="max-w-xl py-2 md:py-8">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Made across India</p>
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-on-surface sm:text-5xl lg:text-6xl">Bring Your Craft to the World.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-on-surface-variant sm:text-lg">Join LoqMart and showcase authentic Indian crafts, handlooms and regional products.</p>
          <a href="#application" className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 bg-primary-container px-6 text-sm font-bold text-on-primary-fixed transition-colors hover:brightness-95">Become a Seller <ArrowRight className="h-4 w-4" /></a>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-container-low md:aspect-[1.15/1]">
          <Image src="/images/state-heroes/RJ.webp" alt="An Indian craftsperson at work" fill priority sizes="(max-width: 767px) 100vw, 55vw" className="object-cover" />
        </div>
      </div>
    </section>

    <section className="bg-surface-container-low px-4 py-12 sm:px-6 md:py-16" aria-labelledby="seller-benefits-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-xl"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Why LoqMart</p><h2 id="seller-benefits-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">Room to grow your business.</h2></div>
        <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title }) => <li key={title} className="flex items-center gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center bg-white text-primary"><Icon className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" /></span><span className="text-sm font-semibold text-on-surface">{title}</span></li>)}
        </ul>
      </div>
    </section>

    <section className="bg-white px-4 py-12 sm:px-6 md:py-16" aria-labelledby="seller-categories-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">What you can sell</p><h2 id="seller-categories-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">A place for what you make.</h2></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {sellerCategories.map((category) => <figure key={category.title} className="min-w-0"><div className="relative aspect-[4/3] overflow-hidden bg-surface-container-low"><Image src={category.image} alt={category.alt} fill sizes="(max-width: 767px) 50vw, 25vw" className="object-cover transition-transform duration-300 hover:scale-[1.03]" /></div><figcaption className="pt-3 text-sm font-semibold leading-5 text-on-surface">{category.title}</figcaption></figure>)}
        </div>
      </div>
    </section>

    <section className="bg-surface-container-low px-4 py-12 sm:px-6 md:py-16" aria-labelledby="selling-steps-title">
      <div className="mx-auto max-w-7xl"><div className="mb-8 max-w-xl"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">How it works</p><h2 id="selling-steps-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">Three steps to get started.</h2></div>
        <ol className="grid gap-8 border-t border-outline-variant pt-6 md:grid-cols-3 md:gap-10">
          {processSteps.map(({ icon: Icon, title, text }, index) => <li key={title} className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center bg-white text-primary"><Icon className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" /></span><div><p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Step 0{index + 1}</p><h3 className="mt-1 text-sm font-bold text-on-surface">{title}</h3><p className="mt-1 text-xs leading-5 text-on-surface-variant">{text}</p></div></li>)}
        </ol>
      </div>
    </section>

    <section className="bg-white px-4 py-12 sm:px-6 md:py-16" aria-labelledby="seller-cta-title">
      <div className="mx-auto grid max-w-7xl overflow-hidden bg-on-surface md:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-9 sm:px-10 md:px-12 lg:px-16"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary-container">For makers and businesses across India</p><h2 id="seller-cta-title" className="mt-3 max-w-lg text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">Your products deserve a wider audience.</h2><p className="mt-4 max-w-md text-sm leading-6 text-white/80">Showcase your collection on LoqMart.</p><a href="#application" className="mt-6 inline-flex min-h-11 w-fit items-center justify-center gap-2 bg-primary-container px-5 text-sm font-bold text-on-primary-fixed transition-colors hover:brightness-95">Start Selling <ArrowRight className="h-4 w-4" /></a></div>
        <div className="relative min-h-[250px] md:min-h-[360px]"><Image src="/images/products/nehhdc-bm030.webp" alt="Handmade bamboo lamp shade" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" /></div>
      </div>
    </section>

    <section id="application" className="scroll-mt-16 bg-surface-container-low px-4 py-16 sm:px-6 md:py-20" aria-labelledby="application-title">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Seller application</p>
          <h2 id="application-title" className="mt-2 text-3xl font-bold tracking-tight text-on-surface sm:text-4xl">Tell us about your business.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-on-surface-variant">A few details help our team understand your business and review your application.</p>
        </div>

        <div className="border border-outline-variant bg-white">
          {reference ? <div className="px-5 py-10 text-center sm:px-10 sm:py-14"><div className="mx-auto flex h-12 w-12 items-center justify-center border border-primary-container bg-primary-container/30"><Check className="h-6 w-6 text-primary" /></div><p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Application received</p><h3 className="mt-2 text-2xl font-bold tracking-tight text-on-surface">Thank you, {form.fullName.split(" ")[0]}.</h3><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-on-surface-variant">Your application is pending review. The LoqMart team will contact you using your preferred contact method if we need more information.</p><p className="mt-5 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Application reference</p><p className="mt-1 font-mono text-base font-bold text-on-surface">{reference}</p><Link href="/" className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary-container px-5 text-sm font-bold text-on-primary-fixed">Return to LoqMart <ArrowRight className="h-4 w-4" /></Link></div> : <>
            <div className="border-b border-outline-variant px-5 py-5 sm:px-7"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-bold text-on-surface">Business details</p><p className="mt-1 text-xs text-on-surface-variant">Fields marked with * are required.</p></div><span className="text-xs font-semibold text-on-surface-variant">{step + 1} of {steps.length}</span></div><ol className="mt-5 grid grid-cols-6 gap-1.5" aria-label="Application progress">{steps.map((label, index) => <li key={label}><div className={`h-1.5 ${index <= step ? "bg-primary-container" : "bg-surface-container-highest"}`} /><span className={`mt-2 hidden text-[10px] font-semibold sm:block ${index === step ? "text-on-surface" : "text-on-surface-variant"}`}>{label}</span></li>)}</ol></div>
            <div className="px-5 py-6 sm:px-7 sm:py-7" aria-live="polite">
              {step === 0 && <div><h3 className="text-lg font-bold tracking-tight text-on-surface">How can we reach you?</h3><p className="mt-1 text-sm text-on-surface-variant">Use a business contact where possible.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Full name" required><input className={controlClass} autoComplete="name" value={form.fullName} onChange={event => update("fullName", event.target.value)} /></Field><Field label="Business email" required><input className={controlClass} type="email" autoComplete="email" value={form.email} onChange={event => update("email", event.target.value)} /></Field><Field label="Mobile number" required><input className={controlClass} type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={event => update("phone", event.target.value)} /></Field><Field label="WhatsApp number" hint="Optional, if different from your mobile number."><input className={controlClass} type="tel" value={form.whatsapp} onChange={event => update("whatsapp", event.target.value)} /></Field><Field label="Preferred contact method"><select className={controlClass} value={form.contactMethod} onChange={event => update("contactMethod", event.target.value)}>{contactMethods.map(item => <option key={item}>{item}</option>)}</select></Field></div></div>}
              {step === 1 && <div><h3 className="text-lg font-bold tracking-tight text-on-surface">Tell us about your business.</h3><p className="mt-1 text-sm text-on-surface-variant">This helps us understand your brand and what you make or offer.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Business or brand name" required><input className={controlClass} value={form.businessName} onChange={event => update("businessName", event.target.value)} /></Field><Field label="Business type" required><select className={controlClass} value={form.businessType} onChange={event => update("businessType", event.target.value)}><option value="">Select business type</option>{businessTypes.map(item => <option key={item}>{item}</option>)}</select></Field><div className="sm:col-span-2"><fieldset><legend className="text-sm font-semibold text-on-surface">Business categories <span className="text-primary">*</span></legend><p className="mt-1 text-xs text-on-surface-variant">Select all that apply.</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{categories.map(item => <label key={item} className="flex min-h-11 items-center gap-3 border border-outline-variant px-3 py-2 text-sm text-on-surface hover:bg-surface-container-low"><input type="checkbox" className="h-4 w-4 accent-[#EAB308]" checked={form.categories.includes(item)} onChange={() => toggleCategory(item)} />{item}</label>)}</div></fieldset></div><div className="sm:col-span-2"><Field label="Business description" hint="A short introduction is enough for the first review."><textarea className={`${controlClass} min-h-24 resize-y`} maxLength={1200} value={form.description} onChange={event => update("description", event.target.value)} /></Field></div><Field label="Year established" hint="Optional."><input className={controlClass} type="number" min="1900" max={new Date().getFullYear()} value={form.yearEstablished} onChange={event => update("yearEstablished", event.target.value)} /></Field><Field label="Website or social link" hint="Optional."><input className={controlClass} type="url" placeholder="https://" value={form.website} onChange={event => update("website", event.target.value)} /></Field></div></div>}
              {step === 2 && <div><h3 className="text-lg font-bold tracking-tight text-on-surface">Where is your business based?</h3><p className="mt-1 text-sm text-on-surface-variant">We currently onboard businesses located in India.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Country" required><select className={controlClass} value={form.country} onChange={event => update("country", event.target.value)}><option>India</option></select></Field><Field label="State or Union Territory" required><select className={controlClass} value={form.state} onChange={event => update("state", event.target.value)}><option value="">Select a state</option>{states.map(item => <option key={item}>{item}</option>)}</select></Field><Field label="City" required><input className={controlClass} autoComplete="address-level2" value={form.city} onChange={event => update("city", event.target.value)} /></Field><Field label="PIN code" required><input className={controlClass} inputMode="numeric" autoComplete="postal-code" maxLength={6} value={form.pincode} onChange={event => update("pincode", event.target.value.replace(/\D/g, "").slice(0, 6))} /></Field><div className="sm:col-span-2"><Field label="Business address" required><textarea className={`${controlClass} min-h-20 resize-y`} autoComplete="street-address" value={form.address} onChange={event => update("address", event.target.value)} /></Field></div></div></div>}
              {step === 3 && <div><h3 className="text-lg font-bold tracking-tight text-on-surface">What products do you offer?</h3><p className="mt-1 text-sm text-on-surface-variant">Share a little about your current collection and how it is made or sourced.</p><div className="mt-5 grid gap-4"><Field label="Product description" required hint="Include the main products, materials or craft traditions where relevant."><textarea className={`${controlClass} min-h-28 resize-y`} maxLength={1600} value={form.productDescription} onChange={event => update("productDescription", event.target.value)} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Approximate number of products" hint="Optional."><select className={controlClass} value={form.productCount} onChange={event => update("productCount", event.target.value)}><option value="">Select a range</option><option>1–10</option><option>11–50</option><option>51–200</option><option>More than 200</option></select></Field><Field label="How are your products made or sourced?" required><select className={controlClass} value={form.sourcing} onChange={event => update("sourcing", event.target.value)}><option value="">Select one</option>{sourcingOptions.map(item => <option key={item}>{item}</option>)}</select></Field></div><fieldset><legend className="text-sm font-semibold text-on-surface">Do you currently sell online? <span className="text-primary">*</span></legend><div className="mt-2 flex gap-3">{["Yes", "No"].map(item => <label key={item} className="flex min-h-11 items-center gap-2 border border-outline-variant px-4 text-sm"><input type="radio" name="sells-online" value={item} checked={form.sellsOnline === item} onChange={() => update("sellsOnline", item)} className="accent-[#EAB308]" />{item}</label>)}</div></fieldset><Field label="Existing marketplace links" hint="Optional. Add links separated by commas."><textarea className={`${controlClass} min-h-20 resize-y`} value={form.marketplaceLinks} onChange={event => update("marketplaceLinks", event.target.value)} /></Field></div></div>}
              {step === 4 && <div><h3 className="text-lg font-bold tracking-tight text-on-surface">Supporting information</h3><p className="mt-1 text-sm leading-6 text-on-surface-variant">These uploads are optional for the initial application. Please share only what is relevant; we’ll request any required verification documents later.</p>{authReady && !userId && <div className="mt-4 border-l-2 border-primary-container bg-surface-container-low px-3 py-2 text-xs leading-5 text-on-surface-variant">Sign in to attach files. You can continue the application without uploads.</div>}<div className="mt-5 space-y-5"><Field label="Business logo or supporting documents" hint="Optional. Logo, product catalogue, GST or business registration documents where applicable. PDF, JPG or PNG, up to 15 MB each."><FileUploadZone value={form.supportingDocuments} onChange={files => update("supportingDocuments", files)} purpose="seller-document" maxFiles={5} disabled={!userId} label="Add optional files" /></Field><Field label="Product photographs" hint="Optional. Photos are stored in LoqMart’s public product image bucket. Please upload product images only, not personal or identity documents."><FileUploadZone value={form.productImages} onChange={files => update("productImages", files)} purpose="seller-portfolio" maxFiles={5} disabled={!userId} label="Add product photos" /></Field><div className="flex gap-2 border-t border-outline-variant pt-4 text-xs leading-5 text-on-surface-variant"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p>Supporting documents use private seller storage and are available to authorised admins for review. Product photos use the public product image bucket.</p></div></div></div>}
              {step === 5 && <div><h3 className="text-lg font-bold tracking-tight text-on-surface">Review your application.</h3><p className="mt-1 text-sm text-on-surface-variant">Check your details before sending them to the LoqMart team.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{[["Contact", `${form.fullName} · ${form.email} · ${form.phone}`], ["Business", `${form.businessName} · ${form.businessType}`], ["Categories", form.categories.join(", ")], ["Location", `${form.city}, ${form.state} ${form.pincode}`], ["Products", form.productDescription], ["Uploads", `${form.supportingDocuments.length} supporting file(s), ${form.productImages.length} product photo(s)`]].map(([label, value]) => <div key={label} className="border border-outline-variant bg-surface-container-low p-3"><p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{label}</p><p className="mt-1 break-words text-sm leading-5 text-on-surface">{value || "Not provided"}</p></div>)}</div><div className="mt-5 space-y-3 border-t border-outline-variant pt-4"><label className="flex items-start gap-3 text-sm leading-5 text-on-surface"><input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#EAB308]" checked={form.acceptTerms} onChange={event => update("acceptTerms", event.target.checked)} /><span>I agree to the <Link href="/seller/terms" target="_blank" className="font-semibold underline underline-offset-2">Seller Terms</Link> and have read the <Link href="/privacy" target="_blank" className="font-semibold underline underline-offset-2">Privacy Policy</Link>.</span></label><label className="flex items-start gap-3 text-sm leading-5 text-on-surface"><input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#EAB308]" checked={form.confirmAccuracy} onChange={event => update("confirmAccuracy", event.target.checked)} /><span>I confirm that the information provided is accurate to the best of my knowledge.</span></label></div></div>}

              {error && <p role="alert" className="mt-5 border border-error/30 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{error}</p>}
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-outline-variant pt-5 sm:flex-row sm:justify-between">{step > 0 ? <button type="button" onClick={() => { setError(""); setStep(current => current - 1) }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-outline-variant px-4 text-sm font-semibold text-on-surface hover:bg-surface-container-low"><ChevronLeft className="h-4 w-4" /> Back</button> : <span />}{step < 5 ? <button type="button" onClick={next} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary-container px-5 text-sm font-bold text-on-primary-fixed hover:brightness-95">Continue <ChevronRight className="h-4 w-4" /></button> : <button type="button" onClick={submit} disabled={submitting} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary-container px-5 text-sm font-bold text-on-primary-fixed disabled:cursor-wait disabled:opacity-60">{submitting ? "Submitting…" : userId ? "Submit seller application" : "Sign in to submit"} <ArrowRight className="h-4 w-4" /></button>}</div>
            </div>
          </>}
        </div>
      </div>
    </section>

  </>
}
