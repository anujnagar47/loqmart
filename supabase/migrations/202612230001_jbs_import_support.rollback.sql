-- Rollback for 202612230001_jbs_import_support.sql.
-- Do not run until all JBS-imported rows and private metadata have been
-- exported or removed by an authorized operator. This intentionally refuses
-- to restore products.price NOT NULL while any product still has a null price.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.products WHERE price IS NULL) THEN
    RAISE EXCEPTION 'Rollback stopped: products.price contains NULL rows. Export/remove the JBS drafts first.';
  END IF;
END $$;

DROP POLICY IF EXISTS "Admins can manage seller store profiles" ON public.seller_store_profiles;
DROP POLICY IF EXISTS "Anyone can read approved seller store profiles" ON public.seller_store_profiles;
DROP TABLE IF EXISTS public.seller_store_profiles;

DROP POLICY IF EXISTS "Admins can manage private product import data" ON public.product_import_private;
DROP POLICY IF EXISTS "Admins can read private product import data" ON public.product_import_private;
DROP TABLE IF EXISTS public.product_import_private;

DROP INDEX IF EXISTS public.product_variants_product_sku_unique;
ALTER TABLE public.product_variants DROP COLUMN IF EXISTS seller_price_inr;

DROP INDEX IF EXISTS public.products_seller_sku_unique;
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_approved_price_required;
ALTER TABLE public.products ALTER COLUMN price SET NOT NULL;
ALTER TABLE public.products DROP COLUMN IF EXISTS seller_price_inr;
ALTER TABLE public.products DROP COLUMN IF EXISTS sku;
