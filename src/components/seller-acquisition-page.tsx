"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Boxes, Building2, Check, ChevronLeft, ChevronRight, CircleHelp, FileCheck2, Globe2, HandHeart, MapPin, PackageCheck, ShieldCheck, Store, Truck, UsersRound } from "lucide-react"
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
  { icon: Globe2, title: "Reach more customers", text: "Introduce your products to customers beyond your local market." },
  { icon: Store, title: "Showcase your brand", text: "Present your business and collections through a dedicated seller profile." },
  { icon: HandHeart, title: "Support Indian craftsmanship", text: "Bring regional products and authentic creations to a wider audience." },
  { icon: Boxes, title: "Manage your business", text: "Use seller tools to maintain your business information and product listings." },
  { icon: UsersRound, title: "A focused marketplace", text: "Build your presence alongside businesses offering products made across India." },
]
const sellerTypes = [
  { icon: HandHeart, title: "Independent artisans", text: "Makers bringing their own craft and practice to customers." },
  { icon: Building2, title: "Handicraft manufacturers", text: "Workshops and production units making Indian craft goods." },
  { icon: MapPin, title: "Regional businesses", text: "Businesses rooted in a place, tradition or regional product." },
  { icon: Store, title: "Home and lifestyle brands", text: "Thoughtful products for everyday living and gifting." },
  { icon: PackageCheck, title: "Textile and handloom", text: "Weavers, textile makers and apparel businesses." },
  { icon: BadgeCheck, title: "Jewellery and accessories", text: "Independent labels and makers with distinctive collections." },
  { icon: Globe2, title: "Authentic product brands", text: "Brands sharing products made or sourced in India." },
  { icon: Truck, title: "Small and medium businesses", text: "Growing businesses ready to build their online presence." },
]
const process = [
  { icon: FileCheck2, title: "Register your business", text: "Share your contact details and a short introduction to your business." },
  { icon: Building2, title: "Complete your profile", text: "Tell us about your products, categories and location. Add supporting information when relevant." },
  { icon: ShieldCheck, title: "Verification and review", text: "The LoqMart team reviews the application and may contact you for more information." },
  { icon: PackageCheck, title: "Start selling", text: "After approval, access your seller dashboard and manage your product listings." },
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
    <section id="application" className="scroll-mt-20 bg-surface-container-low px-4 py-14 sm:px-6 md:py-20" aria-labelledby="application-title">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.72fr_1.28fr] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Seller application</p><h2 id="application-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">Tell us about your business.</h2><p className="mt-3 text-sm leading-6 text-on-surface-variant">Start with the basics. The LoqMart team will review your application and contact you if more information is needed.</p>
          <ul className="mt-6 space-y-3 text-sm text-on-surface-variant"><li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />No identity or bank documents at this stage</li><li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Your application is reviewed before approval</li><li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Your seller account is linked to your LoqMart sign-in</li></ul>
          <div className="mt-7 border-l-2 border-primary-container pl-4"><p className="text-xs leading-5 text-on-surface-variant">Questions before applying?</p><Link href="/contact" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-on-surface hover:underline">Contact the LoqMart team <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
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

    <section className="bg-surface-container-low px-4 pb-10 pt-20 sm:px-6 sm:pb-14 md:pt-24">
      <div className="mx-auto grid max-w-7xl overflow-hidden border border-outline-variant bg-on-surface md:min-h-[560px] md:grid-cols-[1.02fr_.98fr]">
        <div className="relative min-h-[330px] md:order-2 md:min-h-full">
          <Image src="/images/state-heroes/RJ.webp" alt="A craftsperson working on a traditional Indian product" fill priority sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-on-surface/70 via-on-surface/10 to-transparent" />
          <p className="absolute bottom-5 left-5 right-5 text-xs font-semibold tracking-wide text-white sm:bottom-7 sm:left-7">Made across India. Shared with care.</p>
        </div>
        <div className="flex flex-col justify-center px-5 py-9 sm:px-9 md:order-1 md:px-12 lg:px-16">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-container">For makers and businesses across India</p>
          <h1 className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[3.15rem]">Bring your craft to a marketplace that values authenticity.</h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/80 sm:text-base">Partner with LoqMart and introduce your authentic products, regional craftsmanship and unique collections to customers across India.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#application" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary-container px-5 text-sm font-bold text-on-primary-fixed transition-colors hover:brightness-95">Start selling on LoqMart <ArrowRight className="h-4 w-4" /></a>
            <a href="#how-it-works" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-white/65 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10">How it works <ArrowDown className="h-4 w-4" /></a>
          </div>
          <a href="#current-sellers" className="mt-5 inline-flex w-fit items-center gap-1 text-xs font-semibold text-white/80 underline decoration-white/40 underline-offset-4 hover:text-white">Explore current sellers <ArrowUpRight className="h-3.5 w-3.5" /></a>
          <p className="mt-6 text-xs leading-5 text-white/70">For Indian artisans, manufacturers, regional businesses and product brands.</p>
        </div>
      </div>
    </section>

    <section className="bg-white px-4 py-14 sm:px-6 md:py-20" aria-labelledby="seller-benefits-title">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Why LoqMart</p><h2 id="seller-benefits-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">Build your business presence with us.</h2><p className="mt-3 text-sm leading-6 text-on-surface-variant">A place to introduce your business, your products and the work behind them.</p></div>
        <div className="mt-8 grid gap-px border border-outline-variant bg-outline-variant sm:grid-cols-2 lg:grid-cols-5">
          {benefits.map(({ icon: Icon, title, text }) => <article key={title} className="bg-white p-5 sm:p-6"><Icon className="h-6 w-6 text-primary" strokeWidth={1.7} aria-hidden="true" /><h3 className="mt-4 text-sm font-bold text-on-surface">{title}</h3><p className="mt-2 text-sm leading-6 text-on-surface-variant">{text}</p></article>)}
        </div>
      </div>
    </section>

    <section className="bg-surface-container-low px-4 py-14 sm:px-6 md:py-20" aria-labelledby="seller-fit-title">
      <div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Who can sell</p><h2 id="seller-fit-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">There’s room for many kinds of makers.</h2></div><p className="max-w-lg text-sm leading-6 text-on-surface-variant">We welcome businesses with distinctive products and a clear connection to the work they offer.</p></div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{sellerTypes.map(({ icon: Icon, title, text }) => <article key={title} className="border border-outline-variant bg-white p-5 transition-colors hover:border-primary"><div className="flex h-10 w-10 items-center justify-center border border-outline-variant bg-surface-container-low"><Icon className="h-5 w-5 text-primary" strokeWidth={1.7} aria-hidden="true" /></div><h3 className="mt-4 text-sm font-bold text-on-surface">{title}</h3><p className="mt-2 text-sm leading-6 text-on-surface-variant">{text}</p></article>)}</div>
      </div>
    </section>

    <section id="how-it-works" className="bg-white px-4 py-14 sm:px-6 md:py-20" aria-labelledby="selling-steps-title">
      <div className="mx-auto max-w-7xl"><div className="max-w-2xl"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">How selling works</p><h2 id="selling-steps-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">A clear path from application to your store.</h2></div>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">{process.map(({ icon: Icon, title, text }, index) => <li key={title} className="relative border-t-2 border-primary-container bg-surface-container-low p-5 sm:p-6"><div className="flex items-center justify-between"><span className="text-xs font-bold tracking-widest text-on-surface-variant">STEP 0{index + 1}</span><Icon className="h-5 w-5 text-primary" strokeWidth={1.7} aria-hidden="true" /></div><h3 className="mt-6 text-base font-bold text-on-surface">{title}</h3><p className="mt-2 text-sm leading-6 text-on-surface-variant">{text}</p></li>)}</ol>
      </div>
    </section>

    <section className="bg-white px-4 py-12 sm:px-6 md:py-16" aria-labelledby="seller-trust-title">
      <div className="mx-auto grid max-w-7xl gap-8 border-y border-outline-variant py-8 md:grid-cols-[.7fr_1.3fr] md:items-center md:py-10"><div><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Built on care and clarity</p><h2 id="seller-trust-title" className="mt-2 text-2xl font-bold tracking-tight text-on-surface">A considered seller review.</h2></div><div className="grid gap-5 sm:grid-cols-3">{[{ icon: ShieldCheck, title: "Seller verification", text: "Applications are reviewed before a seller is approved." }, { icon: BadgeCheck, title: "Authentic product focus", text: "We’re interested in the story and source behind each collection." }, { icon: CircleHelp, title: "Support when needed", text: "The LoqMart team can contact you about your application." }].map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-3"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.7} /><div><h3 className="text-sm font-bold text-on-surface">{title}</h3><p className="mt-1 text-xs leading-5 text-on-surface-variant">{text}</p></div></div>)}</div></div>
    </section>
  </>
}
