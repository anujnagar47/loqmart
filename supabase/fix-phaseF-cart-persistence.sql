-- ================================================================
-- LoqMart Phase F: Server-side cart persistence
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/azwrehborbnfkigsappg/sql
--
-- Re-introduces cart_items (dropped in fix-phase2-drop-unused-cart-tables.sql
-- when the cart was client-only) — now with variant awareness and no
-- separate `carts` wrapper table, since each user has exactly one
-- live cart (no multi-cart / saved-cart feature requested).
-- ================================================================

CREATE TABLE IF NOT EXISTS cart_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    -- variant_id is nullable, and NULL <> NULL means a plain UNIQUE
    -- constraint on (user_id, product_id, variant_id) would let the
    -- same no-variant product be added as two separate rows — this
    -- generated column collapses NULL to a sentinel so the constraint
    -- actually enforces "one line per product+variant per user".
    variant_key UUID GENERATED ALWAYS AS (COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid)) STORED,
    UNIQUE(user_id, product_id, variant_key)
);

-- The original base schema created cart_items with cart_id instead of
-- user_id. CREATE TABLE IF NOT EXISTS does not update an existing table, so
-- upgrade that shape in place before the API starts querying it.
ALTER TABLE cart_items
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'cart_items' AND column_name = 'cart_id'
    ) THEN
        UPDATE cart_items AS item
        SET user_id = carts.user_id
        FROM carts
        WHERE item.cart_id = carts.id
          AND item.user_id IS NULL;
    END IF;
END $$;

-- Replace the old product-only uniqueness rule with product + variant.
ALTER TABLE cart_items DROP CONSTRAINT IF EXISTS cart_items_cart_id_product_id_key;
ALTER TABLE cart_items
    ADD COLUMN IF NOT EXISTS variant_key UUID GENERATED ALWAYS AS (
        COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) STORED;
CREATE UNIQUE INDEX IF NOT EXISTS idx_cart_items_user_product_variant
    ON cart_items(user_id, product_id, variant_key)
    WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own cart" ON cart_items;
CREATE POLICY "Users can manage their own cart"
    ON cart_items FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ── VERIFY ────────────────────────────────────────────────────────
SELECT 'cart_items' AS table_name, count(*) FROM cart_items;
