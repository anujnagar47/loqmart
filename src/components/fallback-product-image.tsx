"use client"

import Image from "next/image"
import { useState } from "react"
import { isUnavailableImportedImage, productFallbackImage } from "@/lib/product-images"

export function FallbackProductImage({ src, alt, sizes, className = "object-contain", width, height }: { src?: string | null; alt: string; sizes: string; className?: string; width?: number; height?: number }) {
  const [failed, setFailed] = useState(false)
  const usable = src && !isUnavailableImportedImage(src) && !failed ? src : productFallbackImage(alt)
  return <Image src={usable} alt={alt} {...(width && height ? { width, height } : { fill: true })} sizes={sizes} className={className} onError={() => setFailed(true)} />
}
