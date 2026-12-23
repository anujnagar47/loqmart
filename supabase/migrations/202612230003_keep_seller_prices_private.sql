-- Move JBS net/seller prices out of API-visible product rows. Older Vercel
-- handlers use service_role wildcard selects, which bypass table grants.
ALTER TABLE public.product_import_private
  ADD COLUMN IF NOT EXISTS seller_price_inr NUMERIC(12, 2);

CREATE TABLE IF NOT EXISTS public.product_variant_import_private (
  variant_id UUID PRIMARY KEY REFERENCES public.product_variants(id) ON DELETE CASCADE,
  seller_price_inr NUMERIC(12, 2),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.product_variant_import_private ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.product_variant_import_private FROM anon, authenticated;
DROP POLICY IF EXISTS "Admins can read private variant import data" ON public.product_variant_import_private;
CREATE POLICY "Admins can read private variant import data"
  ON public.product_variant_import_private FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ));
DROP POLICY IF EXISTS "Admins can manage private variant import data" ON public.product_variant_import_private;
CREATE POLICY "Admins can manage private variant import data"
  ON public.product_variant_import_private FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ));

DO $$
DECLARE
  jbs_seller CONSTANT UUID := 'a682f12b-8d1d-4da4-9b7c-196019600001';
  product_count INTEGER;
  variant_count INTEGER;
  private_product_count INTEGER;
  private_variant_count INTEGER;
  krypton_8_seller NUMERIC(12, 2);
  krypton_9_seller NUMERIC(12, 2);
BEGIN
  SELECT count(*) INTO product_count
  FROM public.products WHERE seller_id = jbs_seller AND sku LIKE 'JBS-%';
  SELECT count(*) INTO variant_count
  FROM public.product_variants v
  JOIN public.products p ON p.id = v.product_id
  WHERE p.seller_id = jbs_seller AND p.sku LIKE 'JBS-%';
  IF product_count <> 188 OR variant_count <> 207 THEN
    RAISE EXCEPTION 'JBS seller-price move expected 188 products and 207 variants; found % and %', product_count, variant_count;
  END IF;

  UPDATE public.product_import_private i
  SET seller_price_inr = p.seller_price_inr, updated_at = NOW()
  FROM public.products p
  WHERE i.product_id = p.id AND p.seller_id = jbs_seller AND p.sku LIKE 'JBS-%';
  INSERT INTO public.product_variant_import_private (variant_id, seller_price_inr, updated_at)
  SELECT v.id, v.seller_price_inr, NOW()
  FROM public.product_variants v
  JOIN public.products p ON p.id = v.product_id
  WHERE p.seller_id = jbs_seller AND p.sku LIKE 'JBS-%'
  ON CONFLICT (variant_id) DO UPDATE
    SET seller_price_inr = EXCLUDED.seller_price_inr, updated_at = NOW();

  SELECT count(*) INTO private_product_count
  FROM public.product_import_private i
  JOIN public.products p ON p.id = i.product_id
  WHERE p.seller_id = jbs_seller AND p.sku LIKE 'JBS-%';
  SELECT count(*) INTO private_variant_count
  FROM public.product_variant_import_private vp
  JOIN public.product_variants v ON v.id = vp.variant_id
  JOIN public.products p ON p.id = v.product_id
  WHERE p.seller_id = jbs_seller AND p.sku LIKE 'JBS-%';
  SELECT vp.seller_price_inr INTO krypton_8_seller
  FROM public.product_variant_import_private vp
  JOIN public.product_variants v ON v.id = vp.variant_id
  WHERE v.sku = 'JBS-DPT-01-V1';
  SELECT vp.seller_price_inr INTO krypton_9_seller
  FROM public.product_variant_import_private vp
  JOIN public.product_variants v ON v.id = vp.variant_id
  WHERE v.sku = 'JBS-DPT-01-V2';
  IF private_product_count <> 188 OR private_variant_count <> 207
     OR krypton_8_seller IS DISTINCT FROM 115000 OR krypton_9_seller IS DISTINCT FROM 135000 THEN
    RAISE EXCEPTION 'Private seller-price copy verification failed: products %, variants %, Krypton seller prices % / %', private_product_count, private_variant_count, krypton_8_seller, krypton_9_seller;
  END IF;

  -- Public customer prices remain untouched. Null only the seller-price copy
  -- from JBS rows so wildcard responses from older Vercel code cannot leak it.
  UPDATE public.products SET seller_price_inr = NULL
  WHERE seller_id = jbs_seller AND sku LIKE 'JBS-%';
  UPDATE public.product_variants v SET seller_price_inr = NULL
  FROM public.products p
  WHERE p.id = v.product_id AND p.seller_id = jbs_seller AND p.sku LIKE 'JBS-%';
END $$;
