import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ sellerId: string }> }) {
  const auth = await requireAdmin()
  if (!auth.authorized) return auth.response
  const { sellerId } = await params
  const db = auth.db

  const [{ data: seller }, { data: products }, { data: orders }, { data: commission }] = await Promise.all([
    db.from("sellers").select("*").eq("id", sellerId).single(),
    db.from("products").select("id, name, approval_status, price, stock, sold_count").eq("seller_id", sellerId),
    db.from("orders").select("id, total, payment_status, order_status").eq("seller_id", sellerId),
    db.from("commission_settings").select("*").eq("seller_id", sellerId).eq("scope", "seller").maybeSingle(),
  ])

  if (auth.role === "sub_admin" && auth.stateScope && seller?.state_code !== auth.stateScope) {
    return NextResponse.json({ error: "Forbidden — seller outside your assigned state" }, { status: 403 })
  }

  const { data: approval } = await db.from("seller_approvals")
    .select("documents")
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  const dossier = Array.isArray(approval?.documents) ? approval.documents : []
  const applicationDetails = dossier.find((document: { doc_type?: string }) => document.doc_type === "seller_application_details")?.data || null
  const documents = await Promise.all(dossier.map(async (document: { doc_type?: string; file_url?: string; data?: unknown }) => {
    const path = document?.file_url
    if (!seller?.user_id || typeof path !== "string" || path.includes("..")) return null
    if (path.startsWith(`${seller.user_id}/kyc/`)) {
      const { data: signedFile } = await db.storage.from("seller-documents").createSignedUrl(path, 15 * 60)
      return signedFile?.signedUrl ? { doc_type: document.doc_type || "seller_document", url: signedFile.signedUrl, name: path.split("/").pop() || "Seller document" } : null
    }
    if (path.startsWith(`${seller.user_id}/portfolio/`)) {
      const { data: publicFile } = db.storage.from("product-images").getPublicUrl(path)
      return publicFile?.publicUrl ? { doc_type: document.doc_type || "product_photo", url: publicFile.publicUrl, name: path.split("/").pop() || "Product photo" } : null
    }
    return null
  }))

  const totalRevenue = orders?.filter(o => o.payment_status === "paid").reduce((s, o) => s + (o.total || 0), 0) || 0
  const activeProducts = products?.filter(p => p.approval_status === "approved").length || 0

  return NextResponse.json({
    seller,
    applicationDetails,
    stats: { totalRevenue, totalOrders: orders?.length || 0, activeProducts, totalProducts: products?.length || 0 },
    products: products?.slice(0, 10) || [],
    commission: commission || null,
    documents: documents.filter(Boolean),
  })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ sellerId: string }> }) {
  const auth = await requireAdmin()
  if (!auth.authorized) return auth.response
  const { sellerId } = await params

  if (auth.role === "sub_admin" && auth.stateScope) {
    const { data: sellerCheck } = await auth.db.from("sellers").select("state_code").eq("id", sellerId).single()
    if (sellerCheck?.state_code !== auth.stateScope) {
      return NextResponse.json({ error: "Forbidden — seller outside your assigned state" }, { status: 403 })
    }
  }

  const { action } = await req.json()
  const newStatus = action === "approve" ? "approved" : "rejected"
  const { error } = await auth.db.from("sellers").update({
    approval_status: newStatus,
    approved_at: action === "approve" ? new Date().toISOString() : null,
    approved_by: action === "approve" ? auth.userId : null,
  }).eq("id", sellerId)
  if (error) { console.error("Admin API error:", error); return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 }) }
  return NextResponse.json({ success: true, status: newStatus })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ sellerId: string }> }) {
  const auth = await requireAdmin()
  if (!auth.authorized) return auth.response
  const { sellerId } = await params

  if (auth.role === "sub_admin" && auth.stateScope) {
    const { data: sellerCheck } = await auth.db.from("sellers").select("state_code").eq("id", sellerId).single()
    if (sellerCheck?.state_code !== auth.stateScope) {
      return NextResponse.json({ error: "Forbidden — seller outside your assigned state" }, { status: 403 })
    }
  }

  const body = await req.json()
  const allowed: Record<string, unknown> = {}
  for (const f of ["swadeshi_rank", "approval_status", "rejection_reason"]) {
    if (f in body) allowed[f] = body[f]
  }
  const { error } = await auth.db.from("sellers").update(allowed).eq("id", sellerId)
  if (error) { console.error("Admin API error:", error); return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 }) }
  return NextResponse.json({ ok: true })
}
