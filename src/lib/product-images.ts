/** The imported JBS catalogue has no matching photos in either supplied PDF. */
export function isUnavailableImportedImage(src?: string | null): boolean {
  return Boolean(src && /^\/images\/products\/jbs-.*\.png(?:\?.*)?$/i.test(src))
}

export function usableProductImage(images?: string[] | null): string | undefined {
  return images?.find((src) => typeof src === "string" && src.trim() && !isUnavailableImportedImage(src))
}

export function withoutUnavailableProductImages<T extends { images?: string[] | null }>(product: T): T {
  return { ...product, images: (product.images || []).filter((src) => !isUnavailableImportedImage(src)) }
}
