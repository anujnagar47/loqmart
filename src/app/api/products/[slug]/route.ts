import { NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase/admin"
import { rankRecommendations, type RecommendationItem } from "@/lib/recommendationEngine"
import { withoutUnavailableProductImages } from "@/lib/product-images"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const supabase = createServiceClient()

    const { data: product, error } = await supabase
      .from("products")
      .select(`
        id, seller_id, category_id, name, slug, description, price, mrp, stock,
        unit, images, mode, approval_status, state_code, tags, specifications,
        rating, review_count, sold_count, is_featured, created_at, updated_at,
        sellers(
          id, business_name, owner_name, description, logo_url,
          state_code, city, gstin, swadeshi_rank, swadeshi_score,
          total_orders, total_products, approval_status, created_at
        ),
        categories(id, name, slug, description)
      `)
      .eq("slug", slug)
      .eq("approval_status", "approved")
      .single()

    if (error || !product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Fetch reviews
    const { data: reviews } = await supabase
      .from("reviews")
      .select("*, users(full_name)")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false })
      .limit(20)

    // Fetch variants (flat list — sort_order then name)
    const { data: variants } = await supabase
      .from("product_variants")
      .select("id, product_id, name, sku, price, mrp, stock, image_url, is_default, sort_order, created_at, updated_at")
      .eq("product_id", product.id)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })

    // Fetch Q&A with nested answers
    const { data: questions } = await supabase
      .from("product_questions")
      .select("*, users(full_name), product_answers(*, users(full_name))")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false })
      .limit(50)

    // Rank a bounded pool across categories using product type, price,
    // review quality, and regional craft signals.
    const { data: relatedPool } = await supabase
      .from("products")
      .select("id, name, slug, price, mrp, stock, images, mode, state_code, rating, review_count, sold_count, tags, category_id, specifications, categories(id, name, slug), sellers(id, business_name, swadeshi_rank, state_code)")
      .eq("approval_status", "approved")
      .neq("id", product.id)
      .order("rating", { ascending: false })
      .limit(120)
    const related = rankRecommendations(product as RecommendationItem, (relatedPool || []) as RecommendationItem[], 8).map(row => row.item)

    // Fetch more from same state (only if state_code is set)
    const sameStateQuery = product.state_code
      ? await supabase
          .from("products")
          .select("id, name, slug, price, mrp, stock, images, mode, state_code, rating, review_count, sold_count, tags, sellers(id, business_name, swadeshi_rank, state_code)")
          .eq("approval_status", "approved")
          .eq("state_code", product.state_code)
          .neq("id", product.id)
          .limit(6)
      : { data: [] }
    const { data: sameState } = sameStateQuery

    return NextResponse.json({
      product: withoutUnavailableProductImages(product),
      reviews: reviews || [],
      relatedProducts: (related || []).map(withoutUnavailableProductImages),
      sameStateProducts: (sameState || []).map(withoutUnavailableProductImages),
      variants: variants || [],
      questions: questions || [],
    })
  } catch (error) {
    console.error("Product detail API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
