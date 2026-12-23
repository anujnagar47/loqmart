/**
 * Preserve the two price values supplied by the JBS pack. `price` remains the
 * customer-facing field already used by LoqMart. No markup or tax is computed.
 */
export function resolveJbsVariantPrices(variant, productStatus) {
  const sellerPrice = variant?.seller_price_inr ?? null;
  const customerPrice = variant?.customer_price_inr ?? null;

  if (productStatus === "PRICE NEEDED") {
    if (sellerPrice !== null || customerPrice !== null) {
      throw new Error("PRICE NEEDED variants must keep both prices null");
    }
    return { seller_price_inr: null, price: null };
  }

  if (!Number.isFinite(sellerPrice) || sellerPrice <= 0 || !Number.isFinite(customerPrice) || customerPrice <= 0) {
    throw new Error("Priced JBS variants need positive seller and customer prices");
  }

  return { seller_price_inr: sellerPrice, price: customerPrice };
}
