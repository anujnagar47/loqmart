import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { findJbsProductMatch } from "./jbs-import-policy.mjs";

const sellerId = "a682f12b-8d1d-4da4-9b7c-196019600001";
const packArgument = process.argv.slice(2).find(argument => !argument.startsWith("--"));
const packRoot = path.resolve(packArgument ?? "tmp/jbs-import-inspect/JBS_Loqmart_Import_Pack");
const apply = process.argv.includes("--apply");
const clearUnverifiedPages = process.argv.includes("--clear-unverified-pages");
const publicMaxImageSize = 5 * 1024 * 1024;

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
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) throw new Error("Supabase server configuration is unavailable.");

const pack = JSON.parse(fs.readFileSync(path.join(packRoot, "products.json"), "utf8"));
const store = JSON.parse(fs.readFileSync(path.join(packRoot, "store.json"), "utf8"));
const proposals = JSON.parse(fs.readFileSync(path.resolve("data/jbs-category-proposals.json"), "utf8"));
const client = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
const slugify = value => String(value).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const errors = [];

const [sellerResult, categoriesResult, productsResult, variantResult, tableResult] = await Promise.all([
  client.from("sellers").select("id,business_name,owner_name,approval_status,state_code,logo_url,banner_url").eq("id", sellerId).maybeSingle(),
  client.from("categories").select("id,name,mode,is_active").eq("is_active", true),
  client.from("products").select("id,seller_id,category_id,name,slug,approval_status,sku,stock").eq("seller_id", sellerId),
  client.from("product_variants").select("id,product_id,name,sku").limit(1),
  client.from("seller_store_profiles").select("seller_id").limit(1),
]);

for (const [label, result] of [["seller", sellerResult], ["categories", categoriesResult], ["products", productsResult], ["variants", variantResult], ["store profile", tableResult]]) {
  if (result.error) errors.push(`${label} query failed: ${result.error.message}`);
}
const seller = sellerResult.data;
const categories = categoriesResult.data ?? [];
const existingProducts = productsResult.data ?? [];
if (!seller || seller.business_name !== "Jaipur Billiards" || seller.approval_status !== "approved") errors.push("The expected approved Jaipur Billiards seller was not found; aborting.");
const categoryByName = new Map(categories.map(category => [category.name, category]));
const categoryTarget = new Map(proposals.proposals.map(item => [item.source, item.target]));

const matches = new Map();
const sourceSku = new Set();
const variantSku = new Set();
const statusCounts = { READY: 0, CONFIRM: 0, "PRICE NEEDED": 0 };
let variants = 0;
let images = 0;
const mappedCounts = {};
const pendingCategoryCount = { "3-in-1 Tables": 0 };

for (const [index, item] of pack.entries()) {
  const label = `product ${index + 1} (${item.sku ?? "no SKU"})`;
  if (!item.sku || sourceSku.has(item.sku)) errors.push(`${label}: missing or duplicate product SKU`);
  sourceSku.add(item.sku);
  if (!(item.status in statusCounts)) errors.push(`${label}: invalid source status`);
  else statusCounts[item.status]++;
  try {
    matches.set(item.sku, findJbsProductMatch(item, existingProducts));
  } catch (error) {
    errors.push(`${label}: ${error instanceof Error ? error.message : "ambiguous product match"}`);
  }

  const target = categoryTarget.get(item.category);
  if (!target) errors.push(`${label}: category has no proposal`);
  else if (target === "approval_queue") pendingCategoryCount[item.category] = (pendingCategoryCount[item.category] ?? 0) + 1;
  else if (!categoryByName.has(target)) errors.push(`${label}: mapped active category ${target} is unavailable`);
  else {
    mappedCounts[target] = (mappedCounts[target] ?? 0) + 1;
    if (categoryByName.get(target).mode !== "machine_made") errors.push(`${label}: mapped category mode does not match JBS machine-made products`);
  }

  if (!Array.isArray(item.variants) || !item.variants.length) errors.push(`${label}: no variants`);
  for (const option of item.variants ?? []) {
    variants++;
    if (!option.variant_sku || variantSku.has(option.variant_sku)) errors.push(`${label}: missing or duplicate variant SKU`);
    variantSku.add(option.variant_sku);
    if (item.status === "PRICE NEEDED" && (option.seller_price_inr != null || option.customer_price_inr != null)) errors.push(`${label}: PRICE NEEDED must stay null`);
    if (item.status !== "PRICE NEEDED" && (!Number.isFinite(option.seller_price_inr) || !Number.isFinite(option.customer_price_inr) || Math.round(option.seller_price_inr * 1.1) !== option.customer_price_inr)) errors.push(`${label}: invalid seller/customer price pair`);
  }
  if (item.sku === "JBS-DPT-01") {
    const expected = [[115000, 126500], [135000, 148500]];
    for (const [variantIndex, [sellerPrice, customerPrice]] of expected.entries()) {
      const source = item.variants[variantIndex];
      if (!source || source.seller_price_inr !== sellerPrice || source.customer_price_inr !== customerPrice) errors.push(`${label}: Krypton price check failed at option ${variantIndex + 1}`);
    }
  }
  for (const rel of item.images ?? []) {
    images++;
    const file = path.resolve(packRoot, rel);
    if (!file.startsWith(`${packRoot}${path.sep}`) || !fs.existsSync(file)) errors.push(`${label}: missing/unsafe image ${rel}`);
    else if (fs.statSync(file).size > publicMaxImageSize) errors.push(`${label}: image exceeds the existing 5MB upload limit (${rel})`);
  }
}

const storeRefs = [store.logo, store.banner, ...store.owners.map(row => row.image), ...store.awards_images, ...store.workshop_images, ...store.club_images.map(row => typeof row === "string" ? row : row.image)];
for (const rel of storeRefs) {
  const file = path.resolve(packRoot, rel);
  if (!file.startsWith(`${packRoot}${path.sep}`) || !fs.existsSync(file)) errors.push(`Missing/unsafe store image ${rel}`);
  else if (fs.statSync(file).size > publicMaxImageSize) errors.push(`Store image exceeds the existing 5MB upload limit (${rel})`);
}

const counts = [...matches.values()].reduce((acc, match) => { acc[match.kind]++; return acc; }, { create: 0, update: 0 });
if (pack.length !== 188 || variants !== 207 || statusCounts.READY !== 43 || statusCounts.CONFIRM !== 21 || statusCounts["PRICE NEEDED"] !== 124) errors.push("Pack totals differ from approved import scope (188 products/207 variants/43 READY/21 CONFIRM/124 PRICE NEEDED)");
if (matches.size !== pack.length) errors.push("Not all source products have a one-to-one create/update mapping");

const report = {
  mode: clearUnverifiedPages ? "clear unverified private PDF page locators" : apply ? "production apply requested" : "read-only database and local-file dry run",
  seller: seller ? { id: seller.id, business_name: seller.business_name, approval_status: seller.approval_status } : null,
  totalProducts: pack.length,
  planned: { ...counts, skipped: 0, failed: errors.length, variants, productImages: images, storeImages: storeRefs.length, sourceStatuses: statusCounts, categoryMappings: mappedCounts, categoryApprovalQueue: pendingCategoryCount },
  errors,
};
if (clearUnverifiedPages && !errors.length) {
  const ids = existingProducts.filter(row => sourceSku.has(row.sku)).map(row => row.id);
  const { error, count } = await client.from("product_import_private").update({ source_pdf_page: null, updated_at: new Date().toISOString() }).in("product_id", ids).select("product_id", { count: "exact", head: true });
  if (error) throw new Error(`Could not clear unverified source page locators: ${error.message}`);
  console.log(JSON.stringify({ ...report, mode: "unverified source PDF page locators cleared", rowsUpdated: count }, null, 2));
  process.exit();
}
if (!apply || errors.length) {
  console.log(JSON.stringify(report, null, 2));
  if (errors.length) process.exitCode = 1;
  process.exit();
}

// Backup the exact affected seller rows before mutating them.
const priorProducts = existingProducts;
const existingIds = priorProducts.map(row => row.id);
const existingVariantIds = existingIds.length
  ? await client.from("product_variants").select("id").in("product_id", existingIds)
  : { data: [], error: null };
if (existingVariantIds.error) throw new Error(`Variant ID backup query failed: ${existingVariantIds.error.message}`);
const [fullProducts, fullVariants, privateRows, variantPrivateRows, priorStore, priorSeller] = await Promise.all([
  existingIds.length ? client.from("products").select("*").in("id", existingIds) : Promise.resolve({ data: [], error: null }),
  existingIds.length ? client.from("product_variants").select("*").in("product_id", existingIds) : Promise.resolve({ data: [], error: null }),
  existingIds.length ? client.from("product_import_private").select("*").in("product_id", existingIds) : Promise.resolve({ data: [], error: null }),
  existingVariantIds.data?.length ? client.from("product_variant_import_private").select("*").in("variant_id", existingVariantIds.data.map(row => row.id)) : Promise.resolve({ data: [], error: null }),
  client.from("seller_store_profiles").select("*").eq("seller_id", sellerId).maybeSingle(),
  client.from("sellers").select("id,logo_url,banner_url,updated_at").eq("id", sellerId).single(),
]);
for (const [label, result] of [["product backup", fullProducts], ["variant backup", fullVariants], ["private backup", privateRows], ["variant private backup", variantPrivateRows], ["profile backup", priorStore], ["seller media backup", priorSeller]]) {
  if (result.error) throw new Error(`${label} failed: ${result.error.message}`);
}
const backupDir = path.resolve("tmp/jbs-import-backups");
fs.mkdirSync(backupDir, { recursive: true });
const backupPath = path.join(backupDir, `jbs-before-import-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(backupPath, JSON.stringify({ seller: priorSeller.data, products: fullProducts.data, variants: fullVariants.data, privateRows: privateRows.data, variantPrivateRows: variantPrivateRows.data, storeProfile: priorStore.data }, null, 2), { flag: "wx" });

const contentType = file => ({ ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }[path.extname(file).toLowerCase()]);
const uploadedUrl = new Map();
async function upload(rel, key) {
  if (uploadedUrl.has(rel)) return uploadedUrl.get(rel);
  const file = path.resolve(packRoot, rel);
  const bytes = fs.readFileSync(file);
  const type = contentType(file);
  if (!type || bytes.length > publicMaxImageSize) throw new Error(`Unsupported image file for existing upload policy: ${rel}`);
  const objectPath = `${sellerId}/products/jbs-import/${key}/${path.basename(file)}`;
  const bucket = client.storage.from("product-images");
  const { data: existing, error: listError } = await bucket.list(path.posix.dirname(objectPath), { limit: 100, search: path.basename(objectPath) });
  if (listError) throw new Error(`Storage preflight failed for ${rel}: ${listError.message}`);
  if (!existing?.some(entry => entry.name === path.basename(objectPath))) {
    const { error } = await bucket.upload(objectPath, bytes, { contentType: type, cacheControl: "3600", upsert: true });
    if (error) throw new Error(`Upload failed for ${rel}: ${error.message}`);
  }
  const { data } = bucket.getPublicUrl(objectPath);
  uploadedUrl.set(rel, data.publicUrl);
  return data.publicUrl;
}

const productImageTasks = pack.flatMap(item => (item.images ?? []).map(rel => ({ rel, sku: item.sku })));
let nextImageTask = 0;
async function uploadWorker() {
  while (true) {
    const task = productImageTasks[nextImageTask++];
    if (!task) return;
    await upload(task.rel, task.sku);
  }
}
await Promise.all(Array.from({ length: 6 }, () => uploadWorker()));
const storeAsset = async rel => upload(rel, "store");
const logoUrl = await storeAsset(store.logo);
const bannerUrl = await storeAsset(store.banner);
const owners = await Promise.all(store.owners.map(async owner => ({ name: owner.name, role: owner.role, image: await storeAsset(owner.image) })));
const awardsImages = await Promise.all(store.awards_images.map(storeAsset));
const workshopImages = await Promise.all(store.workshop_images.map(storeAsset));
const clubImages = await Promise.all(store.club_images.map(async item => ({ image: await storeAsset(item.image), caption: item.caption })));

await client.from("sellers").update({ logo_url: logoUrl, banner_url: bannerUrl, updated_at: new Date().toISOString() }).eq("id", sellerId).throwOnError();
const categoryIdBySource = new Map(proposals.proposals.map(item => [item.source, item.target === "approval_queue" ? null : categoryByName.get(item.target)?.id ?? null]));
for (const item of pack) {
  const match = matches.get(item.sku);
  const productId = match?.existing?.id ?? crypto.randomUUID();
  const customerBasePrice = item.variants[0]?.customer_price_inr ?? null;
  const sellerBasePrice = item.variants[0]?.seller_price_inr ?? null;
  const imageUrls = await Promise.all((item.images ?? []).map(rel => uploadedUrl.get(rel)));
  const productRow = {
    id: productId, seller_id: sellerId, sku: item.sku, category_id: categoryIdBySource.get(item.category),
    name: item.title, slug: match?.existing?.slug ?? `jbs-${slugify(item.sku)}`,
    description: item.description ?? null, price: customerBasePrice, seller_price_inr: null,
    stock: match?.existing?.stock ?? 0, unit: "piece", images: imageUrls, mode: "machine_made", approval_status: "pending",
    state_code: "RJ", tags: [item.brand, item.category, "Jaipur Billiards"].filter(Boolean),
    specifications: { source_category: item.category, brand: item.brand || null, material: item.material ?? null, size: item.size ?? null, colours: item.colours ?? {}, specifications: item.specifications ?? {}, included: item.included ?? [] },
    updated_at: new Date().toISOString(), approved_at: null, approved_by: null,
  };
  const write = match?.existing
    ? await client.from("products").update(productRow).eq("id", productId).eq("seller_id", sellerId).select("id").single()
    : await client.from("products").insert(productRow).select("id").single();
  if (write.error) throw new Error(`Product ${item.sku} write failed: ${write.error.message}`);
  const existingForProduct = await client.from("product_variants").select("id,sku").eq("product_id", productId);
  if (existingForProduct.error) throw new Error(`Variant lookup failed for ${item.sku}: ${existingForProduct.error.message}`);
  const existingBySku = new Map((existingForProduct.data ?? []).filter(row => row.sku).map(row => [row.sku, row]));
  for (const [sortOrder, variant] of item.variants.entries()) {
    const variantRow = {
      product_id: productId, name: variant.option, sku: variant.variant_sku,
      price: variant.customer_price_inr ?? null, seller_price_inr: null,
      mrp: null, stock: 0, image_url: null, is_default: sortOrder === 0, sort_order: sortOrder,
      updated_at: new Date().toISOString(),
    };
    const priorVariant = existingBySku.get(variant.variant_sku);
    const variantWrite = priorVariant
      ? await client.from("product_variants").update(variantRow).eq("id", priorVariant.id).eq("product_id", productId).select("id").single()
      : await client.from("product_variants").insert(variantRow).select("id").single();
    if (variantWrite.error) throw new Error(`Variant ${variant.variant_sku} write failed: ${variantWrite.error.message}`);
    const variantPrivateWrite = await client.from("product_variant_import_private").upsert({ variant_id: priorVariant?.id ?? variantWrite.data.id, seller_price_inr: variant.seller_price_inr ?? null, updated_at: new Date().toISOString() }, { onConflict: "variant_id" });
    if (variantPrivateWrite.error) throw new Error(`Private seller price write failed for ${variant.variant_sku}: ${variantPrivateWrite.error.message}`);
  }
  // Store the seller price in the admin-only table. Never keep the net price
  // on a product row that a server wildcard serializer could expose.
  const privateWrite = await client.from("product_import_private").upsert({ product_id: productId, seller_price_inr: sellerBasePrice, source_status: item.status, source_pdf_page: null, internal_note: item.internal_note ?? "", updated_at: new Date().toISOString() }, { onConflict: "product_id" });
  if (privateWrite.error) throw new Error(`Private metadata write failed for ${item.sku}: ${privateWrite.error.message}`);
}

const profileWrite = await client.from("seller_store_profiles").upsert({
  seller_id: sellerId, brand: store.brand, established: store.established, location: store.location,
  tagline: store.tagline, story: store.story, recognition: store.recognition, policies: store.policies,
  owners, awards_images: awardsImages, workshop_images: workshopImages, club_images: clubImages,
  updated_at: new Date().toISOString(),
}, { onConflict: "seller_id" });
if (profileWrite.error) throw new Error(`Seller store profile write failed: ${profileWrite.error.message}`);

const finalProducts = await client.from("products").select("id,sku,approval_status").eq("seller_id", sellerId).in("sku", pack.map(item => item.sku));
if (finalProducts.error) throw new Error(`Final product verification failed: ${finalProducts.error.message}`);
const finalProductIds = (finalProducts.data ?? []).map(row => row.id);
const finalVariants = await client.from("product_variants").select("id,product_id,sku").in("product_id", finalProductIds);
if (finalVariants.error) throw new Error(`Final variant verification failed: ${finalVariants.error.message}`);
const finalPrivateProducts = await client.from("product_import_private").select("product_id,seller_price_inr").in("product_id", finalProductIds);
if (finalPrivateProducts.error) throw new Error(`Final private product price verification failed: ${finalPrivateProducts.error.message}`);
const finalPrivateVariants = await client.from("product_variant_import_private").select("variant_id,seller_price_inr").in("variant_id", finalVariants.data?.map(row => row.id) ?? []);
if (finalPrivateVariants.error) throw new Error(`Final private variant price verification failed: ${finalPrivateVariants.error.message}`);
const pendingProductCount = (finalProducts.data ?? []).filter(row => row.approval_status === "pending").length;
const verificationErrors = [];
if (finalProducts.data?.length !== 188) verificationErrors.push(`expected 188 products, found ${finalProducts.data?.length}`);
if (finalVariants.data?.length !== 207) verificationErrors.push(`expected 207 variants, found ${finalVariants.data?.length}`);
if (finalPrivateProducts.data?.length !== 188) verificationErrors.push(`expected 188 private product price rows, found ${finalPrivateProducts.data?.length}`);
if (finalPrivateVariants.data?.length !== 207) verificationErrors.push(`expected 207 private variant price rows, found ${finalPrivateVariants.data?.length}`);
if ((finalProducts.data ?? []).some(row => row.seller_price_inr != null) || (finalVariants.data ?? []).some(row => row.seller_price_inr != null)) verificationErrors.push("seller price remains on an API-visible product row");
if (pendingProductCount !== 188) verificationErrors.push(`expected 188 pending products, found ${pendingProductCount}`);
if (verificationErrors.length) throw new Error(`Import completed with verification mismatch. Backup: ${backupPath}. ${verificationErrors.join("; ")}`);

console.log(JSON.stringify({ ...report, mode: "production apply completed", backupPath, importedProducts: finalProducts.data.length, importedVariants: finalVariants.data.length, allPending: true, uploadedProductAndStoreImages: uploadedUrl.size, sellerStoreProfile: "upserted", verificationErrors }, null, 2));
