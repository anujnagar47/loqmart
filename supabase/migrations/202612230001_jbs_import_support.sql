-- JBS import support. Additive and reversible; no existing records are changed.
-- products.price remains the existing customer-facing price. For imported JBS
-- rows it will receive the exact customer_price_inr from the approved pack.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS sku VARCHAR(120),
  ADD COLUMN IF NOT EXISTS seller_price_inr NUMERIC(12, 2);

ALTER TABLE public.products
  ALTER COLUMN price DROP NOT NULL;

ALTER TABLE public.products
  ADD CONSTRAINT products_approved_price_required
  CHECK (approval_status <> 'approved' OR price IS NOT NULL);

CREATE UNIQUE INDEX IF NOT EXISTS products_seller_sku_unique
  ON public.products (seller_id, sku)
  WHERE sku IS NOT NULL;

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS seller_price_inr NUMERIC(12, 2);

CREATE UNIQUE INDEX IF NOT EXISTS product_variants_product_sku_unique
  ON public.product_variants (product_id, sku)
  WHERE sku IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.product_import_private (
  product_id UUID PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  source_status VARCHAR(30) NOT NULL,
  source_pdf_page INTEGER,
  internal_note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT product_import_private_valid_status
    CHECK (source_status IN ('READY', 'CONFIRM', 'PRICE NEEDED')),
  CONSTRAINT product_import_private_valid_page
    CHECK (source_pdf_page IS NULL OR source_pdf_page > 0)
);

ALTER TABLE public.product_import_private ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can read private product import data" ON public.product_import_private;
CREATE POLICY "Admins can read private product import data"
  ON public.product_import_private FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ));
DROP POLICY IF EXISTS "Admins can manage private product import data" ON public.product_import_private;
CREATE POLICY "Admins can manage private product import data"
  ON public.product_import_private FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ));

CREATE TABLE IF NOT EXISTS public.seller_store_profiles (
  seller_id UUID PRIMARY KEY REFERENCES public.sellers(id) ON DELETE CASCADE,
  brand VARCHAR(255),
  established SMALLINT,
  location TEXT,
  tagline TEXT,
  story JSONB NOT NULL DEFAULT '[]'::jsonb,
  recognition JSONB NOT NULL DEFAULT '[]'::jsonb,
  policies JSONB NOT NULL DEFAULT '[]'::jsonb,
  owners JSONB NOT NULL DEFAULT '[]'::jsonb,
  awards_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  workshop_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  club_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT seller_store_profiles_established_range
    CHECK (established IS NULL OR established BETWEEN 1800 AND 2100),
  CONSTRAINT seller_store_profiles_json_arrays
    CHECK (
      jsonb_typeof(story) = 'array' AND
      jsonb_typeof(recognition) = 'array' AND
      jsonb_typeof(policies) = 'array' AND
      jsonb_typeof(owners) = 'array' AND
      jsonb_typeof(awards_images) = 'array' AND
      jsonb_typeof(workshop_images) = 'array' AND
      jsonb_typeof(club_images) = 'array'
    )
);

ALTER TABLE public.seller_store_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read approved seller store profiles" ON public.seller_store_profiles;
CREATE POLICY "Anyone can read approved seller store profiles"
  ON public.seller_store_profiles FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.sellers
    WHERE sellers.id = seller_store_profiles.seller_id
      AND sellers.approval_status = 'approved'
  ));
DROP POLICY IF EXISTS "Admins can manage seller store profiles" ON public.seller_store_profiles;
CREATE POLICY "Admins can manage seller store profiles"
  ON public.seller_store_profiles FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'sub_admin')
  ));

-- No tax columns, tax calculations, labels, or existing prices are modified.
