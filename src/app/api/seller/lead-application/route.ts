import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/admin"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { escapeEmailHtml, sendEmail } from "@/lib/email"

const MAX_BODY_SIZE = 96 * 1024
const ALLOWED_CATEGORIES = new Set([
  "Handicrafts & artisan goods", "Textiles & handloom", "Home decor & lifestyle", "Jewellery & accessories",
  "Traditional & regional products", "Furniture & woodcraft", "Food & pantry", "Other",
])
const STATE_CODES: Record<string, string> = {
  "andhra pradesh": "AP", "arunachal pradesh": "AR", assam: "AS", bihar: "BR", chhattisgarh: "CT", goa: "GA",
  gujarat: "GJ", haryana: "HR", "himachal pradesh": "HP", jharkhand: "JH", karnataka: "KA", kerala: "KL",
  "madhya pradesh": "MP", maharashtra: "MH", manipur: "MN", meghalaya: "ML", mizoram: "MZ", nagaland: "NL",
  odisha: "OR", punjab: "PB", rajasthan: "RJ", sikkim: "SK", "tamil nadu": "TN", telangana: "TG", tripura: "TR",
  "uttar pradesh": "UP", uttarakhand: "UA", "west bengal": "WB", delhi: "DL",
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : ""
}

function safeUploadPaths(value: unknown, prefix: string, max: number): string[] | null {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > max) return null
  if (!value.every(path => typeof path === "string" && path.startsWith(prefix) && !path.includes("..") && path.length <= 600)) return null
  return [...new Set(value as string[])]
}

export async function POST(request: Request) {
  const size = Number(request.headers.get("content-length") || 0)
  if (size > MAX_BODY_SIZE) return NextResponse.json({ error: "The application is too large to submit." }, { status: 413 })

  const sessionClient = await createClient()
  const { data: { user }, error: authError } = await sessionClient.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: "Sign in to submit a seller application." }, { status: 401 })

  if (!(await checkRateLimit(`seller-application:user:${user.id}`, 3, 15 * 60 * 1000)) ||
      !(await checkRateLimit(`seller-application:ip:${getClientIp(request)}`, 10, 15 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many application attempts. Please wait and try again." }, { status: 429 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "The application could not be read. Please try again." }, { status: 400 })
  }

  const fullName = cleanText(body.full_name, 160)
  const email = cleanText(body.email, 254).toLowerCase()
  const phone = cleanText(body.phone, 32)
  const businessName = cleanText(body.business_name, 255)
  const businessType = cleanText(body.business_type, 60)
  const country = cleanText(body.country, 80)
  const state = cleanText(body.state, 100)
  const city = cleanText(body.city, 100)
  const address = cleanText(body.address, 600)
  const pincode = cleanText(body.pincode, 6)
  const productDescription = cleanText(body.product_description, 1600)
  const sourcing = cleanText(body.sourcing, 100)
  const sellsOnline = cleanText(body.sells_online, 10)
  const categories = Array.isArray(body.categories) && body.categories.length <= 8 && body.categories.every(item => typeof item === "string" && ALLOWED_CATEGORIES.has(item))
    ? [...new Set(body.categories as string[])] : null

  if (!fullName || !businessName || !businessType || !country || !state || !city || !address || !productDescription || !sourcing || !["Yes", "No"].includes(sellsOnline) || !categories?.length ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 10 || !/^\d{6}$/.test(pincode)) {
    return NextResponse.json({ error: "Some required application details are missing or invalid. Review the form and try again." }, { status: 400 })
  }

  const supportingDocuments = safeUploadPaths(body.supporting_documents, `${user.id}/kyc/`, 5)
  const productImages = safeUploadPaths(body.product_images, `${user.id}/portfolio/`, 5)
  if (!supportingDocuments || !productImages) return NextResponse.json({ error: "One or more uploaded files are invalid. Please remove them and upload again." }, { status: 400 })

  const website = cleanText(body.website, 500)
  if (website) {
    try {
      const parsed = new URL(website)
      if (!(["http:", "https:"].includes(parsed.protocol))) throw new Error("Unsupported link")
    } catch {
      return NextResponse.json({ error: "Enter a complete website or social link beginning with https://." }, { status: 400 })
    }
  }

  const db = createServiceClient()
  const { data: existingSeller, error: existingSellerError } = await db.from("sellers").select("id, approval_status").eq("user_id", user.id).maybeSingle()
  if (existingSellerError) {
    console.error("Seller application duplicate check failed:", existingSellerError.message)
    return NextResponse.json({ error: "We couldn’t verify whether this account already has an application. Please try again later." }, { status: 500 })
  }
  if (existingSeller) {
    return NextResponse.json({ error: existingSeller.approval_status === "pending" ? "An application for this account is already under review." : "This account already has a seller record. Contact LoqMart if you need help." }, { status: 409 })
  }

  const { data: publicUser } = await db.from("users").select("id").eq("id", user.id).maybeSingle()
  if (!publicUser) {
    const { error: userInsertError } = await db.from("users").insert({
      id: user.id,
      email: user.email || email,
      full_name: fullName,
      phone,
      role: "buyer",
      email_verified: !!user.email_confirmed_at,
    })
    if (userInsertError) {
      console.error("Seller applicant profile creation failed:", userInsertError.message)
      return NextResponse.json({ error: "We couldn’t prepare your LoqMart account for an application. Please contact support." }, { status: 500 })
    }
  }

  const { data: seller, error: sellerError } = await db.from("sellers").insert({
    user_id: user.id,
    business_name: businessName,
    owner_name: fullName,
    business_type: businessType,
    store_name: businessName,
    description: cleanText(body.description, 1200) || null,
    intended_categories: categories,
    address,
    city,
    state,
    state_code: STATE_CODES[state.toLowerCase()] || state.slice(0, 2).toUpperCase(),
    pincode,
    approval_status: "pending",
    swadeshi_rank: 0,
    swadeshi_score: 0,
  }).select("id, created_at").single()

  if (sellerError || !seller) {
    console.error("Seller lead application creation failed:", sellerError?.message)
    return NextResponse.json({ error: "We couldn’t create your seller application. Please try again or contact support." }, { status: 500 })
  }

  const reference = `LQM-${new Date(seller.created_at).getFullYear()}-${seller.id.slice(0, 8).toUpperCase()}`
  const applicationDetails = {
    reference,
    full_name: fullName,
    email,
    phone,
    whatsapp: cleanText(body.whatsapp, 32) || null,
    contact_method: cleanText(body.contact_method, 40),
    year_established: cleanText(body.year_established, 4) || null,
    website: website || null,
    country,
    product_description: productDescription,
    product_count: cleanText(body.product_count, 40) || null,
    sourcing,
    sells_online: sellsOnline,
    marketplace_links: cleanText(body.marketplace_links, 1000) || null,
    submitted_at: seller.created_at,
  }
  const documents = [
    { doc_type: "seller_application_details", data: applicationDetails },
    ...supportingDocuments.map(file_url => ({ doc_type: "seller_supporting_document", file_url })),
    ...productImages.map(file_url => ({ doc_type: "product_photo", file_url })),
  ]
  const { error: approvalError } = await db.from("seller_approvals").insert({ seller_id: seller.id, status: "pending", documents })
  if (approvalError) {
    console.error("Seller application dossier save failed; rolling back seller record:", approvalError.message)
    const { error: rollbackError } = await db.from("sellers").delete().eq("id", seller.id).eq("user_id", user.id)
    if (rollbackError) console.error("Seller application rollback failed:", rollbackError.message)
    return NextResponse.json({ error: "Your application dossier could not be saved. No application was confirmed; please try again." }, { status: 500 })
  }

  const { error: userUpdateError } = await db.from("users").update({ phone }).eq("id", user.id)
  if (userUpdateError) console.error("Seller applicant phone profile update failed:", userUpdateError.message)

  const { data: admins, error: adminLookupError } = await db.from("users").select("id, email").eq("role", "admin")
  if (adminLookupError) console.error("Seller application admin lookup failed:", adminLookupError.message)
  if (admins?.length) {
    const { error: notificationError } = await db.from("notifications").insert(admins.map(admin => ({
      user_id: admin.id,
      type: "new_seller_application",
      title: "New Seller Application",
      message: `${businessName} submitted seller application ${reference}. Review the application in Seller & Catalog Approvals.`,
      data: { seller_id: seller.id, business_name: businessName, reference },
    })))
    if (notificationError) console.error("Seller application admin notification failed:", notificationError.message)
    await Promise.all(admins.filter(admin => typeof admin.email === "string" && admin.email.includes("@")).map(admin => sendEmail({
      to: admin.email,
      subject: `New seller application: ${businessName}`,
      html: `<div style="font-family:Arial,sans-serif;color:#111827;max-width:560px"><p>A new seller application is ready for review.</p><p><strong>Business:</strong> ${escapeEmailHtml(businessName)}<br><strong>Applicant:</strong> ${escapeEmailHtml(fullName)}<br><strong>Reference:</strong> ${reference}<br><strong>Submitted:</strong> ${new Date(seller.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p><p>Sign in to the LoqMart admin dashboard to review the application and any supporting files.</p></div>`,
    })))
  }

  return NextResponse.json({ success: true, seller_id: seller.id, reference, status: "pending" }, { status: 201 })
}
