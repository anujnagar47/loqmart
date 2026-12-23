# Jaipur Billiards import: production execution report

## Environment and seller

The approved import was applied to the verified Supabase `main PRODUCTION` project on 2026-12-24. The matching seller record was Jaipur Billiards, seller ID `a682f12b-8d1d-4da4-9b7c-196019600001`, approved, owned by Pritpal Singh Ahuja, in Jaipur, Rajasthan. No seller was created.

The source pack is extracted under ignored `tmp/jbs-import-inspect/`. Do not commit it. Product/store images were uploaded to the existing `product-images` bucket under deterministic seller-scoped paths.

## Database mapping and price behavior

| Pack field | Production mapping |
| --- | --- |
| Product SKU | `products.sku`, unique within seller |
| Variant SKU and option | `product_variants.sku` and `name` |
| Title and description | `products.name` and `description` |
| Category | Active `Sports` category for all clear matches; two `3-in-1 Tables` rows stay uncategorized in the approval queue |
| Brand, material, size, colour, specifications, included items | `products.specifications` JSONB |
| Customer price | `products.price` and `product_variants.price`, set to the pack `customer_price_inr` |
| Seller price | `product_import_private.seller_price_inr` and `product_variant_import_private.seller_price_inr`; only a server-side seller-owner API returns these values |
| Missing prices | Null on product and variants for all 124 PRICE NEEDED products |
| Pack status and internal note | Admin-only `product_import_private` table |
| Product images | `products.images`, first pack image remains first |
| Store details | Seller `logo_url`/`banner_url` plus optional `seller_store_profiles` record |

LoqMart did not add a 10% markup in the inspected paths. The importer copied the pack's two prices without recalculation. The database allows null `products.price` for unpublished drafts and has a check preventing approved products from having a null price. New products start with stock zero because the pack contains no stock quantities; existing matched product stock values were preserved.

The supplied listing PDF was visually checked: its printed page 4 shows JBS-DPT-01 and confirms both Krypton price pairs. The pack's `source_pdf_page` says 9 for that product, so source page locators were cleared to null instead of retaining unverified references.

## Category decision

The approved proposal maps 186 products to active machine-made `Sports`. Two `3-in-1 Tables` products have `category_id = NULL` and remain in the approval queue. No category was created or changed.

## Production result

| Check | Result |
| --- | --- |
| Products | 188 total, all pending and unpublished |
| Source statuses | 43 READY, 21 CONFIRM, 124 PRICE NEEDED |
| Existing matches | 37 updated in place, including 16 formerly approved rows now unpublished; 151 new products created |
| Repeatability | Second apply reported 0 creates and 188 updates; final SKU counts remain 188 products and 207 variants |
| Images | 204 product images + 20 store images uploaded; all 224 public URLs passed HTTP HEAD checks |
| Store profile | JBS logo/banner, brand story, 2 owners, 2 awards, 8 workshop photos, 6 club photos; no contact details imported |
| Krypton 8 ft | Seller ₹115,000; customer ₹126,500 |
| Krypton 9 ft | Seller ₹135,000; customer ₹148,500 |
| Anonymous access | 0 private notes and 0 pending JBS products; anon/authenticated cannot select seller-price columns directly |

The migrations `202612230001_jbs_import_support.sql`, `202612230002_private_jbs_prices.sql`, and `202612230003_keep_seller_prices_private.sql` were applied to production. Seller prices are copied to admin-only private tables and the seller-price copies in public product/variant rows are null. This protects against both direct Supabase REST queries and older Vercel service-role handlers that use wildcard selects. Product approval-control columns and seller-price columns are denied to direct anon/authenticated access; customer `price` remains selectable. Only the authenticated, seller-owner dashboard/variant APIs return the private seller prices.

## Backups and repeatable scripts

The pre-import backup is `tmp/jbs-import-backups/jbs-before-import-2026-12-23T19-05-31-762Z.json`. It contains the seller's original 181 products, their original fields, and seller media settings. Keep this local and uncommitted until a separate verified backup exists and the rollback window is closed.

Before moving net prices into private tables, a second local snapshot was taken at `tmp/jbs-import-backups/jbs-2026-12-23T19-35-34-738Z.json` (332 seller products and 207 variants, with the pre-move price values). This is the recovery source for the private-price move.

- `node scripts/jbs-import-dry-run.mjs` checks the pack and local images.
- `node scripts/jbs-db-preflight.mjs` reads production seller, category, duplicate, and migration state.
- `node scripts/jbs-import.mjs` performs the database/file dry run.
- `node scripts/jbs-import.mjs --apply` makes an idempotent import and writes a fresh local backup first.
- `node scripts/jbs-import-verify.mjs` checks production counts, pricing, RLS visibility, and all public image URLs.

If rollback is needed, stop further edits, compare current seller JBS SKUs to the pre-import backup, and restore the 37 original product rows plus seller logo/banner fields from that backup. Remove only the 151 rows whose SKU belongs to this pack and did not exist in the backup; remove the 207 JBS variants and 188 private metadata rows; restore/delete the seller store profile based on the backup (none existed before import); then remove only the deterministic `a682f12b-8d1d-4da4-9b7c-196019600001/products/jbs-import/` storage prefix. Do not run a broad seller-wide delete. The rollback migration must not be run while imported rows depend on the new fields.

## Pending before public launch

- All products remain pending. An authorized administrator must review and separately approve product publication and decide the two category-queue entries.
- The local seller page code changes are not deployed to Vercel. Existing production UI will not render the store story/gallery until code review, commit, and deployment.
- Checkout's current `GST (2%)` label and `tax: 0` behavior were left untouched. Before these products are published, either implement verified dynamic HSN/tax-rate calculations or remove/fix the label. The pack's store policy says GST at 18% extra; no tax treatment was inferred.
- Independent penetration testing, production restoration testing, and company/legal tax review remain outstanding.
