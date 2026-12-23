import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]]) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}
loadEnvFile(path.resolve(".env.local"));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !serviceKey || !publicKey) throw new Error("Supabase configuration is unavailable.");
const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
const anonymous = createClient(url, publicKey, { auth: { autoRefreshToken: false, persistSession: false } });
const sellerId = "a682f12b-8d1d-4da4-9b7c-196019600001";
const packRoot = path.resolve(process.argv[2] ?? "tmp/jbs-import-inspect/JBS_Loqmart_Import_Pack");
const pack = JSON.parse(fs.readFileSync(path.join(packRoot, "products.json"), "utf8"));

const [{ data: products, error: productError }, { data: privateRows, error: privateError }, { data: seller, error: sellerError }, { data: profile, error: profileError }] = await Promise.all([
  admin.from("products").select("id,sku,name,price,seller_price_inr,category_id,approval_status,images").eq("seller_id", sellerId).not("sku", "is", null),
  admin.from("product_import_private").select("product_id,seller_price_inr,source_status,source_pdf_page,internal_note").in("product_id", (await admin.from("products").select("id").eq("seller_id", sellerId).not("sku", "is", null)).data?.map(row => row.id) ?? []),
  admin.from("sellers").select("id,logo_url,banner_url").eq("id", sellerId).single(),
  admin.from("seller_store_profiles").select("brand,established,location,tagline,story,recognition,policies,owners,awards_images,workshop_images,club_images").eq("seller_id", sellerId).single(),
]);
const ids = (products ?? []).map(row => row.id);
const { data: variants, error: variantError } = await admin.from("product_variants").select("id,product_id,name,sku,price,seller_price_inr").in("product_id", ids);
const { data: variantPrivateRows, error: variantPrivateError } = await admin.from("product_variant_import_private").select("variant_id,seller_price_inr").in("variant_id", (variants ?? []).map(row => row.id));
const [{ data: publicPrivate, error: publicPrivateError }, { data: publicVariantPrivate, error: publicVariantPrivateError }, { data: publicProducts, error: publicProductError }, { error: publicPriceProbeError }, { error: publicVariantPriceProbeError }] = await Promise.all([
  anonymous.from("product_import_private").select("product_id,internal_note").limit(500),
  anonymous.from("product_variant_import_private").select("variant_id,seller_price_inr").limit(500),
  anonymous.from("products").select("id,sku,price").eq("seller_id", sellerId).not("sku", "is", null),
  anonymous.from("products").select("seller_price_inr").limit(1),
  anonymous.from("product_variants").select("seller_price_inr").limit(1),
]);

const failures = [];
for (const [label, error] of [["product", productError], ["private", privateError], ["seller", sellerError], ["store profile", profileError], ["variant", variantError], ["private variant", variantPrivateError]]) if (error) failures.push(`${label} query failed: ${error.message}`);
const statuses = Object.fromEntries(["READY", "CONFIRM", "PRICE NEEDED"].map(status => [status, (privateRows ?? []).filter(row => row.source_status === status).length]));
const krypton = (products ?? []).find(row => row.sku === "JBS-DPT-01");
const kryptonVariants = (variants ?? []).filter(row => row.product_id === krypton?.id).sort((a, b) => a.name.localeCompare(b.name));
const productBySku = new Map((products ?? []).map(row => [row.sku, row]));
const variantBySku = new Map((variants ?? []).map(row => [row.sku, row]));
const privateProductPriceById = new Map((privateRows ?? []).map(row => [row.product_id, row.seller_price_inr]));
const privateVariantPriceById = new Map((variantPrivateRows ?? []).map(row => [row.variant_id, row.seller_price_inr]));
for (const source of pack) {
  const product = productBySku.get(source.sku);
  if (!product) { failures.push(`missing imported product ${source.sku}`); continue; }
  const firstVariant = source.variants[0];
  if (product.price !== (firstVariant?.customer_price_inr ?? null) || privateProductPriceById.get(product.id) !== (firstVariant?.seller_price_inr ?? null)) failures.push(`parent price mismatch for ${source.sku}`);
  for (const sourceVariant of source.variants) {
    const stored = variantBySku.get(sourceVariant.variant_sku);
    if (!stored || stored.product_id !== product.id || stored.name !== sourceVariant.option || stored.price !== (sourceVariant.customer_price_inr ?? null) || privateVariantPriceById.get(stored.id) !== (sourceVariant.seller_price_inr ?? null)) failures.push(`variant price/data mismatch for ${sourceVariant.variant_sku}`);
  }
}
const mediaUrls = [
  ...(products ?? []).flatMap(row => row.images ?? []),
  seller?.logo_url,
  seller?.banner_url,
  ...(profile?.owners ?? []).map(row => row.image),
  ...(profile?.awards_images ?? []),
  ...(profile?.workshop_images ?? []),
  ...(profile?.club_images ?? []).map(row => typeof row === "string" ? row : row.image),
].filter(Boolean);
const mediaFailures = [];
let nextMediaIndex = 0;
async function checkMediaWorker() {
  while (true) {
    const mediaUrl = mediaUrls[nextMediaIndex++];
    if (!mediaUrl) return;
    try {
      const response = await fetch(mediaUrl, { method: "HEAD", signal: AbortSignal.timeout(15000) });
      if (!response.ok) mediaFailures.push({ url: mediaUrl, status: response.status });
    } catch (error) {
      mediaFailures.push({ url: mediaUrl, error: error instanceof Error ? error.message : "fetch failed" });
    }
  }
}
await Promise.all(Array.from({ length: 8 }, () => checkMediaWorker()));
if ((products ?? []).length !== 188) failures.push(`expected 188 JBS products, found ${products?.length ?? 0}`);
if ((variants ?? []).length !== 207) failures.push(`expected 207 JBS variants, found ${variants?.length ?? 0}`);
if ((variantPrivateRows ?? []).length !== 207) failures.push(`expected 207 private JBS variant price rows, found ${variantPrivateRows?.length ?? 0}`);
if ((products ?? []).some(row => row.approval_status !== "pending")) failures.push("one or more JBS products are not pending");
if (statuses.READY !== 43 || statuses.CONFIRM !== 21 || statuses["PRICE NEEDED"] !== 124) failures.push(`source status mismatch: ${JSON.stringify(statuses)}`);
if ((privateRows ?? []).some(row => row.source_pdf_page != null)) failures.push("unverified source page locator remained populated");
if ((products ?? []).some(row => row.seller_price_inr != null) || (variants ?? []).some(row => row.seller_price_inr != null)) failures.push("seller price remains in an API-visible product or variant row");
if ((products ?? []).filter(row => privateProductPriceById.get(row.id) == null && row.price == null).length !== 124) failures.push("expected 124 unpriced products with both private seller and public customer prices null");
if (!krypton || kryptonVariants.length !== 2 || privateVariantPriceById.get(kryptonVariants[0].id) !== 115000 || kryptonVariants[0].price !== 126500 || privateVariantPriceById.get(kryptonVariants[1].id) !== 135000 || kryptonVariants[1].price !== 148500) failures.push("Krypton 8 ft/9 ft seller and customer price verification failed");
if (!publicPrivateError && (publicPrivate ?? []).length !== 0) failures.push("private product import notes or seller prices are visible to anonymous users");
if (!publicVariantPrivateError && (publicVariantPrivate ?? []).length !== 0) failures.push("private variant seller prices are visible to anonymous users");
if (publicProductError) failures.push(`anonymous JBS product query errored: ${publicProductError.message}`);
if ((publicProducts ?? []).length !== 0) failures.push("pending JBS products are visible to anonymous table access");
if (!publicPriceProbeError || !publicVariantPriceProbeError) failures.push("anonymous role can select a seller-price column directly");
if (mediaFailures.length) failures.push(`${mediaFailures.length} of ${mediaUrls.length} media URLs failed HEAD verification`);

const result = {
  seller: seller ? { id: seller.id, logoConfigured: Boolean(seller.logo_url), bannerConfigured: Boolean(seller.banner_url) } : null,
  products: products?.length ?? 0,
  variants: variants?.length ?? 0,
  pendingProducts: (products ?? []).filter(row => row.approval_status === "pending").length,
  sourceStatuses: statuses,
  unverifiedSourcePageLocators: (privateRows ?? []).filter(row => row.source_pdf_page != null).length,
  unpricedProductsWithNullPrices: (products ?? []).filter(row => privateProductPriceById.get(row.id) == null && row.price == null).length,
  unpricedVariantsWithNullPrices: (variants ?? []).filter(row => privateVariantPriceById.get(row.id) == null && row.price == null).length,
  kryptonVariantPrices: kryptonVariants.map(row => ({ option: row.name, seller_price_inr: privateVariantPriceById.get(row.id), customer_price_inr: row.price })),
  categoryAssignments: Object.fromEntries([...new Set((products ?? []).map(row => row.category_id ?? "approval_queue_unassigned"))].map(id => [id, (products ?? []).filter(row => (row.category_id ?? "approval_queue_unassigned") === id).length])),
  storeProfile: profile ? { brand: profile.brand, ownerCount: profile.owners?.length ?? 0, awardImageCount: profile.awards_images?.length ?? 0, workshopImageCount: profile.workshop_images?.length ?? 0, clubImageCount: profile.club_images?.length ?? 0 } : null,
  publicMedia: { checked: mediaUrls.length, failures: mediaFailures.length },
  anonymousPrivateRows: publicPrivateError ? "denied" : publicPrivate?.length ?? null,
  anonymousVariantPrivateRows: publicVariantPrivateError ? "denied" : publicVariantPrivate?.length ?? null,
  anonymousPendingJbsRows: publicProducts?.length ?? null,
  anonymousSellerPriceColumnsDenied: Boolean(publicPriceProbeError && publicVariantPriceProbeError),
  failures,
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
