import { describe, expect, it } from "vitest"
import { resolveJbsVariantPrices } from "../scripts/jbs-import-pricing.mjs"
import { findJbsProductMatch } from "../scripts/jbs-import-policy.mjs"

describe("JBS import price preservation", () => {
  it("keeps pack seller and customer prices unchanged", () => {
    expect(resolveJbsVariantPrices({ seller_price_inr: 115000, customer_price_inr: 126500 }, "READY"))
      .toEqual({ seller_price_inr: 115000, price: 126500 })
    expect(resolveJbsVariantPrices({ seller_price_inr: 135000, customer_price_inr: 148500 }, "READY"))
      .toEqual({ seller_price_inr: 135000, price: 148500 })
  })

  it("keeps PRICE NEEDED values null rather than inventing a price", () => {
    expect(resolveJbsVariantPrices({}, "PRICE NEEDED"))
      .toEqual({ seller_price_inr: null, price: null })
  })

  it("rejects missing prices for statuses that are supposed to be priced", () => {
    expect(() => resolveJbsVariantPrices({ seller_price_inr: null, customer_price_inr: null }, "CONFIRM"))
      .toThrow("Priced JBS variants need positive seller and customer prices")
  })

  it("rejects partially missing price pairs", () => {
    expect(() => resolveJbsVariantPrices({ seller_price_inr: 100, customer_price_inr: null }, "READY"))
      .toThrow("Priced JBS variants need positive seller and customer prices")
  })
})

describe("JBS import idempotent product matching", () => {
  it("updates an existing seller product by SKU before considering the title", () => {
    const bySku = { id: "existing-sku", sku: "JBS-DPT-01", name: "Legacy name" }
    const byTitle = { id: "same-title", sku: null, name: "JBS Krypton Designer Pool Table" }
    expect(findJbsProductMatch({ sku: "JBS-DPT-01", title: "JBS Krypton Designer Pool Table" }, [byTitle, bySku]))
      .toMatchObject({ existing: bySku, kind: "update", matchedBy: "seller-and-sku" })
  })

  it("attaches a SKU to one exact normalized legacy title match", () => {
    const existing = { id: "legacy", sku: null, name: "  JBS   Krypton Designer Pool Table " }
    expect(findJbsProductMatch({ sku: "JBS-DPT-01", title: "JBS Krypton Designer Pool Table" }, [existing]))
      .toMatchObject({ existing, kind: "update", matchedBy: "exact-normalized-title" })
  })

  it("creates only when neither SKU nor exact normalized title exists", () => {
    expect(findJbsProductMatch({ sku: "JBS-DPT-01", title: "JBS Krypton Designer Pool Table" }, []))
      .toEqual({ existing: null, kind: "create", matchedBy: "none" })
  })

  it("aborts when a legacy title maps to multiple existing products", () => {
    const duplicates = [{ id: "one", name: "Krypton", sku: null }, { id: "two", name: " Krypton ", sku: null }]
    expect(() => findJbsProductMatch({ sku: "JBS-DPT-01", title: "Krypton" }, duplicates))
      .toThrow("Multiple existing title matches for JBS-DPT-01")
  })
})
