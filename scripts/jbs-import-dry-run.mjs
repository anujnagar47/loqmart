import fs from "node:fs";
import path from "node:path";

const packRoot = path.resolve(process.argv[2] ?? "tmp/jbs-import-inspect/JBS_Loqmart_Import_Pack");
const productsPath = path.join(packRoot, "products.json");
const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));
const categoryProposalPath = path.resolve("data/jbs-category-proposals.json");
const categoryProposal = JSON.parse(fs.readFileSync(categoryProposalPath, "utf8"));

const expectedCounts = { READY: 43, CONFIRM: 21, "PRICE NEEDED": 124 };
const counts = Object.fromEntries(Object.keys(expectedCounts).map((status) => [status, 0]));
const productSkus = new Set();
const variantSkus = new Set();
const categories = new Set();
const errors = [];
let variantCount = 0;
let pricedVariants = 0;
let imageCount = 0;
let missingImages = 0;
let sellerPriceTotal = 0;
let customerPriceTotal = 0;

for (const [index, product] of products.entries()) {
  const label = `product ${index + 1}${product.sku ? ` (${product.sku})` : ""}`;
  if (!(product.status in counts)) errors.push(`${label}: unknown status ${product.status}`);
  else counts[product.status] += 1;

  if (!product.sku) errors.push(`${label}: missing product SKU`);
  else if (productSkus.has(product.sku)) errors.push(`${label}: duplicate product SKU ${product.sku}`);
  else productSkus.add(product.sku);

  if (product.category) categories.add(product.category);
  if (!Array.isArray(product.variants) || product.variants.length === 0) {
    errors.push(`${label}: missing variants`);
  }

  for (const variant of product.variants ?? []) {
    variantCount += 1;
    if (!variant.variant_sku) errors.push(`${label}: variant missing SKU`);
    else if (variantSkus.has(variant.variant_sku)) errors.push(`${label}: duplicate variant SKU ${variant.variant_sku}`);
    else variantSkus.add(variant.variant_sku);

    const sellerPrice = variant.seller_price_inr;
    const customerPrice = variant.customer_price_inr;
    if (sellerPrice == null || customerPrice == null) {
      if (product.status !== "PRICE NEEDED") errors.push(`${label}: priced status has a missing variant price`);
      continue;
    }

    pricedVariants += 1;
    sellerPriceTotal += sellerPrice;
    customerPriceTotal += customerPrice;
    const expectedCustomer = Math.round(sellerPrice * 1.1);
    if (customerPrice !== expectedCustomer) {
      errors.push(`${label}: ${variant.option ?? variant.variant_sku} customer price ${customerPrice} differs from 10% price ${expectedCustomer}`);
    }
  }

  for (const image of product.images ?? []) {
    imageCount += 1;
    const imagePath = path.resolve(packRoot, image);
    if (!imagePath.startsWith(`${packRoot}${path.sep}`) || !fs.existsSync(imagePath)) missingImages += 1;
  }
}

const countMismatches = Object.entries(expectedCounts)
  .filter(([status, expected]) => counts[status] !== expected)
  .map(([status, expected]) => `${status}: expected ${expected}, found ${counts[status]}`);
errors.push(...countMismatches);

const proposedSources = new Set(categoryProposal.proposals.map((proposal) => proposal.source));
for (const category of categories) {
  if (!proposedSources.has(category)) errors.push(`category has no mapping proposal or approval-queue entry: ${category}`);
}
for (const source of proposedSources) {
  if (!categories.has(source)) errors.push(`mapping proposal references category absent from pack: ${source}`);
}
for (const category of categoryProposal.approvalQueue) {
  if (!proposedSources.has(category)) errors.push(`approval-queue category has no proposal row: ${category}`);
}

const result = {
  mode: "read-only local pack validation; no Supabase connection or writes",
  packRoot,
  products: products.length,
  productSkuCount: productSkus.size,
  variants: variantCount,
  variantSkuCount: variantSkus.size,
  statusCounts: counts,
  categoryCount: categories.size,
  categories: [...categories].sort(),
  categoryProposalRows: categoryProposal.proposals.length,
  categoriesHeldForApproval: categoryProposal.approvalQueue,
  images: imageCount,
  missingImages,
  pricedVariants,
  priceTotals: { seller: sellerPriceTotal, customer: customerPriceTotal },
  errors,
  passed: errors.length === 0 && missingImages === 0,
};

console.log(JSON.stringify(result, null, 2));
if (!result.passed) process.exitCode = 1;
