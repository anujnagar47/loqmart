export function normalizeJbsTitle(value) {
  return String(value ?? "").normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

/** Prefer stable seller/SKU identity; use an exact normalized title once to
 * attach SKUs to legacy rows on the first migration run. Ambiguity aborts. */
export function findJbsProductMatch(source, existingProducts) {
  const skuMatch = existingProducts.find(row => row.sku === source.sku && row.sku);
  if (skuMatch) return { existing: skuMatch, kind: "update", matchedBy: "seller-and-sku" };
  const titleMatches = existingProducts.filter(row => normalizeJbsTitle(row.name) === normalizeJbsTitle(source.title));
  if (titleMatches.length > 1) throw new Error(`Multiple existing title matches for ${source.sku}; manual review required`);
  if (titleMatches.length === 1) return { existing: titleMatches[0], kind: "update", matchedBy: "exact-normalized-title" };
  return { existing: null, kind: "create", matchedBy: "none" };
}
