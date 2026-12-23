-- Prevent direct Supabase REST clients from selecting the seller-only price
-- columns. RLS still controls row access; these grants control column access.
-- Server-only service_role operations remain unchanged.

REVOKE ALL PRIVILEGES ON TABLE public.products FROM anon, authenticated;
GRANT SELECT (
  id, seller_id, category_id, name, slug, description, price, mrp, stock, unit,
  images, mode, approval_status, state_code, tags, specifications, rating,
  review_count, sold_count, is_featured, rejection_reason, created_at,
  updated_at, sku
) ON TABLE public.products TO anon, authenticated;

GRANT INSERT (
  id, seller_id, category_id, name, slug, description, price, mrp, stock, unit,
  images, mode, state_code, tags, specifications, rating, review_count,
  sold_count, is_featured, created_at, updated_at, sku
) ON TABLE public.products TO authenticated;
GRANT UPDATE (
  seller_id, category_id, name, slug, description, price, mrp, stock, unit,
  images, mode, state_code, tags, specifications, rating, review_count,
  sold_count, is_featured, created_at, updated_at, sku
) ON TABLE public.products TO authenticated;
GRANT DELETE ON TABLE public.products TO authenticated;

REVOKE ALL PRIVILEGES ON TABLE public.product_variants FROM anon, authenticated;
GRANT SELECT (
  id, product_id, name, sku, price, mrp, stock, image_url, is_default,
  sort_order, created_at, updated_at
) ON TABLE public.product_variants TO anon, authenticated;
GRANT INSERT (
  id, product_id, name, sku, price, mrp, stock, image_url, is_default,
  sort_order, created_at, updated_at
) ON TABLE public.product_variants TO authenticated;
GRANT UPDATE (
  product_id, name, sku, price, mrp, stock, image_url, is_default,
  sort_order, created_at, updated_at
) ON TABLE public.product_variants TO authenticated;
GRANT DELETE ON TABLE public.product_variants TO authenticated;
