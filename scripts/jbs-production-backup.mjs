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
const client = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
const { data: seller, error: sellerError } = await client.from("sellers")
  .select("id,business_name,store_name,approval_status,logo_url,banner_url,description")
  .eq("id", sellerId).maybeSingle();
if (sellerError || !seller || seller.business_name !== "Jaipur Billiards") {
  throw new Error(`Seller identity check failed: ${sellerError?.message ?? "expected seller was not found"}`);
}

const { data: products, error: productsError } = await client.from("products").select("*").eq("seller_id", sellerId);
if (productsError) throw new Error(`Product backup query failed: ${productsError.message}`);
const productIds = (products ?? []).map((product) => product.id);
const variants = [];
if (productIds.length) {
  for (let offset = 0; offset < productIds.length; offset += 100) {
    const ids = productIds.slice(offset, offset + 100);
    const { data, error } = await client.from("product_variants").select("*").in("product_id", ids);
    if (error) throw new Error(`Variant backup query failed: ${error.message}`);
    variants.push(...(data ?? []));
  }
}

const backup = {
  created_at: new Date().toISOString(),
  configured_project_host: new URL(url).host,
  seller,
  products: products ?? [],
  variants,
  note: "Read-only pre-import backup. Contains current seller products and their variants; no credentials are included.",
};
const backupDirectory = path.resolve("tmp/jbs-import-backups");
fs.mkdirSync(backupDirectory, { recursive: true });
const backupPath = path.join(backupDirectory, `jbs-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2), { flag: "wx" });
console.log(JSON.stringify({ backupPath, sellerId, productCount: backup.products.length, variantCount: backup.variants.length, databaseWritten: false }, null, 2));
