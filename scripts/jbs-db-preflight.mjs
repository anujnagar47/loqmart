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
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) throw new Error("Supabase server configuration is unavailable; no query was run.");

const sellerId = "a682f12b-8d1d-4da4-9b7c-196019600001";
const packRoot = path.resolve("tmp/jbs-import-inspect/JBS_Loqmart_Import_Pack");
const pack = JSON.parse(fs.readFileSync(path.join(packRoot, "products.json"), "utf8"));
const normalize = (value) => String(value ?? "").normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
const client = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });

const [{ data: seller, error: sellerError }, { data: categories, error: categoryError }, { data: products, error: productsError }] = await Promise.all([
  client.from("sellers").select("id,business_name,store_name,owner_name,approval_status,state_code,city,logo_url,banner_url").eq("id", sellerId).maybeSingle(),
  client.from("categories").select("id,name,slug,mode,is_active").eq("is_active", true),
  client.from("products").select("id,name,slug,approval_status").eq("seller_id", sellerId),
]);

const schemaChecks = await Promise.all([
  client.from("products").select("id,sku,seller_price_inr").limit(1),
  client.from("product_variants").select("id,seller_price_inr").limit(1),
  client.from("product_import_private").select("product_id").limit(1),
  client.from("seller_store_profiles").select("seller_id").limit(1),
]);

const duplicateRows = [];
if (products) {
  const byName = new Map();
  for (const row of products) {
    const key = normalize(row.name);
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(row);
  }
  for (const source of pack) {
    const matches = byName.get(normalize(source.title)) ?? [];
    for (const match of matches) duplicateRows.push({ packSku: source.sku, packTitle: source.title, existingProductId: match.id, existingTitle: match.name, existingStatus: match.approval_status });
  }
}

console.log(JSON.stringify({
  mode: "read-only preflight; no database or storage writes",
  configuredProjectHost: new URL(url).host,
  seller: sellerError ? { error: sellerError.message } : seller,
  categoryError: categoryError?.message ?? null,
  categories: categories ?? [],
  productsError: productsError?.message ?? null,
  existingSellerProductCount: products?.length ?? null,
  exactTitleDuplicates: duplicateRows,
  migrationReadiness: schemaChecks.map(({ error }) => ({ ready: !error, reason: error?.message ?? null })),
}, null, 2));
