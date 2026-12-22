import fs from "node:fs/promises"
import path from "node:path"
import { createClient } from "@supabase/supabase-js"

const root = process.cwd()
const publicRoot = path.join(root, "public")
const categoryArt = [
  ["heritage-textiles-handlooms", "Heritage Textiles & Handlooms", "#8f303b", "#f3d8a4", "textile"],
  ["artisan-pottery-ceramics", "Artisan Pottery & Ceramic Studio", "#126f91", "#d8c89c", "pottery"],
  ["traditional-fine-art-miniatures", "Traditional Fine Art & Miniatures", "#9b442b", "#efd7a2", "painting"],
  ["master-metalwork-casting", "Master Metalwork & Casting", "#66513b", "#d4ac62", "metal"],
  ["carved-woods-lacquerware", "Hand-Carved Woods & Lacquerware", "#69412d", "#dfb66e", "wood"],
  ["cane-bamboo-natural-fibers", "Cane, Bamboo & Natural Fibers", "#4d733a", "#e5d39d", "bamboo"],
  ["filigree-heritage-adornments", "Filigree & Heritage Adornments", "#7c4f72", "#edce83", "jewellery"],
  ["gourmet-spices-origin-foods", "Gourmet Spices & GI-Tagged Origin Foods", "#a74422", "#edc66c", "spices"],
] as const

const crafts = [
  ["pashmina-weaving", "Kashmir Pashmina weaving", "#486c8d", "#d6c79f", "weaving"],
  ["jaipur-blue-pottery", "Jaipur blue pottery", "#137d9b", "#f3ead4", "pottery"],
  ["bastar-dhokra-metalwork", "Bastar Dhokra metal casting", "#825332", "#dcaf5e", "metal"],
  ["banarasi-silk-weaving", "Varanasi Banarasi silk weaving", "#8f263c", "#edc96f", "silk"],
] as const

function esc(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!)
}

function illustration(title: string, primary: string, accent: string, motif: string, key = "") {
  const safe = esc(title)
  const tray22 = motif === "ball-tray-22"
  const motifMarkup = motif === "cue-clamp"
    ? `<path d="M420 335h360v105H420zM470 440v230h72V440m186 0v230h72V440M435 670h330v82H435z" fill="${accent}" stroke="${primary}" stroke-width="22"/><path d="M600 335V245m-85 0h170" fill="none" stroke="${primary}" stroke-width="24"/><circle cx="600" cy="245" r="34" fill="${accent}" stroke="${primary}" stroke-width="18"/>`
    : motif === "cue-hanger"
      ? `<path d="M420 360v225c0 125 80 205 180 205s180-80 180-205V360" fill="none" stroke="${primary}" stroke-width="62" stroke-linecap="round"/><path d="M450 370h300" stroke="${accent}" stroke-width="22"/><circle cx="600" cy="310" r="42" fill="${accent}" stroke="${primary}" stroke-width="18"/>`
      : motif === "ball-tray" || tray22
        ? `<path d="M320 520h560l-55 220H375z" fill="${primary}"/><path d="M355 505h490l-35 44H390z" fill="${accent}"/>${Array.from({length: tray22 ? 22 : 16}, (_, i) => { const cols = tray22 ? 6 : 4; const x = 405 + (i % cols) * (tray22 ? 68 : 105); const y = 460 + Math.floor(i / cols) * (tray22 ? 56 : 82); const colors = ["#f5d24e", "#d44738", "#3476a8", "#202020", "#f1eee4"]; return `<circle cx="${x}" cy="${y}" r="${tray22 ? 22 : 34}" fill="${colors[i % colors.length]}" stroke="#fff" stroke-width="4"/>` }).join("")}`
        : motif === "billiards-table"
          ? `<path d="M300 350h600v340H300z" fill="#276347" stroke="${primary}" stroke-width="42"/><path d="M355 405h490v230H355z" fill="#286b4c" stroke="${accent}" stroke-width="12"/><path d="M365 690v120m470-120v120" stroke="${primary}" stroke-width="34"/><circle cx="535" cy="500" r="32" fill="#fff"/><circle cx="600" cy="520" r="32" fill="#df3434"/><circle cx="665" cy="500" r="32" fill="#f5d24e"/>`
          : motif === "pottery"
    ? `<path d="M410 190h380l-35 105c-12 36-30 60-55 79l54 283c9 48-20 83-70 83H516c-50 0-79-35-70-83l54-283c-25-19-43-43-55-79z" fill="${accent}" stroke="${primary}" stroke-width="20"/><path d="M454 292h292M490 404h220M515 572h170" fill="none" stroke="${primary}" stroke-width="15"/><circle cx="600" cy="478" r="64" fill="none" stroke="${primary}" stroke-width="14"/>`
    : motif === "metal" || motif === "jewellery"
      ? `<path d="M600 190 812 390 600 740 388 390z" fill="${accent}" stroke="${primary}" stroke-width="22"/><path d="M600 190v550M388 390h424M458 320l284 284M742 320 458 604" fill="none" stroke="${primary}" stroke-width="14"/><circle cx="600" cy="455" r="92" fill="${primary}"/><circle cx="600" cy="455" r="50" fill="${accent}"/>`
      : motif === "painting"
        ? `<rect x="340" y="190" width="520" height="560" rx="12" fill="${accent}" stroke="${primary}" stroke-width="22"/><path d="M390 610c95-150 170-152 230-25 80-205 160-213 240-8M390 330h90m60 0h80m60 0h90" fill="none" stroke="${primary}" stroke-width="20"/><circle cx="600" cy="430" r="68" fill="${primary}"/>`
        : motif === "wood"
          ? `<path d="M410 730V350l190-145 190 145v380z" fill="${accent}" stroke="${primary}" stroke-width="22"/><path d="M500 730V485h200v245M462 386h276M600 230v100" fill="none" stroke="${primary}" stroke-width="18"/><circle cx="600" cy="420" r="38" fill="${primary}"/>`
          : motif === "spices" || motif === "bamboo"
            ? `<path d="M430 360h340l-38 375H468z" fill="${accent}" stroke="${primary}" stroke-width="20"/><path d="M450 430h300M470 515h260M485 600h230" fill="none" stroke="${primary}" stroke-width="16"/><path d="M500 340c-40-110 15-180 95-130 55-110 160-70 120 20 90-30 120 50 30 110" fill="none" stroke="${primary}" stroke-width="23"/>`
            : `<rect x="350" y="270" width="500" height="410" rx="22" fill="${accent}" stroke="${primary}" stroke-width="22"/><path d="M350 390h500M450 270v410M550 270v410M650 270v410M750 270v410" fill="none" stroke="${primary}" stroke-width="13"/><path d="M385 500h430M385 580h430" fill="none" stroke="${primary}" stroke-width="10"/>`
  const hash = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const ornament = `<circle cx="${150 + hash % 900}" cy="${140 + hash % 100}" r="24" fill="${accent}" opacity=".72"/><circle cx="${170 + hash % 850}" cy="850" r="12" fill="${primary}" opacity=".45"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200" role="img" aria-label="${safe}"><rect width="1200" height="1200" fill="#f4efe3"/><path d="M0 0h1200v1200H0z" fill="${primary}" opacity=".06"/><circle cx="600" cy="490" r="360" fill="${accent}" opacity=".24"/>${ornament}<g>${motifMarkup}</g><path d="M90 895h1020" stroke="${primary}" stroke-width="3" opacity=".28"/><text x="600" y="985" text-anchor="middle" font-family="Arial,sans-serif" font-size="42" font-weight="700" fill="${primary}">${safe}</text><text x="600" y="1045" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" letter-spacing="5" fill="${primary}" opacity=".72">LOQMART · MADE IN INDIA</text></svg>`
}

function productMotif(name: string, family: string) {
  const text = `${name} ${family}`.toLowerCase()
  if (text.includes("repair clamp")) return "cue-clamp"
  if (text.includes("hanging rubber") || text.includes("cue hanger")) return "cue-hanger"
  if (text.includes("snooker ball tray")) return "ball-tray-22"
  if (text.includes("pool ball tray")) return "ball-tray"
  if (text.includes("billiard") || text.includes("snooker") || text.includes("pool table") || text.includes("cue")) return "billiards-table"
  if (text.includes("pottery") || text.includes("ceramic")) return "pottery"
  if (text.includes("metal") || text.includes("brass") || text.includes("bronze")) return "metal"
  if (text.includes("wood") || text.includes("table") || text.includes("furniture")) return "wood"
  if (text.includes("paint") || text.includes("art")) return "painting"
  if (text.includes("spice") || text.includes("food")) return "spices"
  if (text.includes("bamboo") || text.includes("cane")) return "bamboo"
  return "weaving"
}

async function writeAsset(relativePath: string, svg: string) {
  const absolute = path.join(publicRoot, relativePath.replace(/^\//, ""))
  await fs.mkdir(path.dirname(absolute), { recursive: true })
  await fs.writeFile(absolute, svg)
  return absolute
}

function imageIsMissing(images: unknown) {
  if (!Array.isArray(images) || images.length === 0) return true
  return images.every((image) => typeof image !== "string" || !image.trim() || /\/images\/products\/jbs-.*\.png(?:\?.*)?$/i.test(image))
}

async function loadEnv() {
  try {
    const text = await fs.readFile(path.join(root, ".env.local"), "utf8")
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "")
    }
  } catch { /* Local asset generation remains available without environment config. */ }
}

await loadEnv()
const localOnly = process.argv.includes("--local-only")
const categoryDir = path.join(publicRoot, "images/categories")
await fs.mkdir(categoryDir, { recursive: true })
for (const [slug, name, primary, accent, motif] of categoryArt) {
  await writeAsset(`/images/categories/${slug}.svg`, illustration(name, primary, accent, motif, slug))
}
for (const [slug, name, primary, accent, motif] of crafts) {
  await writeAsset(`/images/crafts/${slug}.svg`, illustration(name, primary, accent, motif, slug))
}

// Give every imported/local product its own stable image URL. These polished
// catalog illustrations are explicit fallback artwork; they are never presented
// as seller photography or as a verified photo of an individual SKU.
for (const catalogName of ["catalog-import.json", "jbs-catalog-import.json"]) {
  const file = path.join(publicRoot, catalogName)
  let catalog: any
  try { catalog = JSON.parse(await fs.readFile(file, "utf8")) } catch { continue }
  if (!Array.isArray(catalog.products)) continue
  for (const product of catalog.products) {
    const slug = String(product.slug || product.name).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "")
    if (imageIsMissing(product.images) || product.images?.[0]?.endsWith(".svg")) {
      const family = String(product.specifications?.craft_family || product.category || product.name || "Craft product")
      const hash = [...slug].reduce((sum, char) => sum + char.charCodeAt(0), 0)
      const primary = ["#725c00", "#554232", "#23647a", "#804238", "#426139"][hash % 5]
      const accent = ["#fcd020", "#e8d4a0", "#d7e8e4", "#e7c5a4", "#c6d7a2"][hash % 5]
      const imageName = `${slug}.svg`
      await writeAsset(`/images/products/${imageName}`, illustration(`${family}: ${product.name}`, primary, accent, productMotif(product.name, family), slug))
      product.images = [`/images/products/${imageName}`]
    }
  }
  await fs.writeFile(file, `${JSON.stringify(catalog, null, 2)}\n`)
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (localOnly || !supabaseUrl || !serviceKey) {
  console.log("Generated local category, craft and catalog fallback artwork. Supabase credentials are not configured; database sync skipped.")
} else {
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })
  const { error: bucketError } = await supabase.storage.updateBucket("product-images", { public: true, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"] })
  if (bucketError) console.warn(`Could not ensure product-images is public: ${bucketError.message}`)

  let uploaded = 0
  let updated = 0
  const { data: categoryRows, error: categoriesError } = await supabase.from("categories").select("id,slug,name,image_url").eq("is_active", true)
  if (categoriesError) throw categoriesError
  for (const category of categoryRows || []) {
    const taxonomy = categoryArt.find(([slug, name]) => category.slug === slug || category.name.toLowerCase() === name.toLowerCase())
    if (!taxonomy) continue
    const [slug, name, primary, accent, motif] = taxonomy
    const asset = await fs.readFile(path.join(publicRoot, `images/categories/${slug}.svg`))
    const objectPath = `catalog/categories/${slug}.svg`
    const { error: uploadError } = await supabase.storage.from("product-images").upload(objectPath, asset, { contentType: "image/svg+xml", upsert: true })
    if (uploadError) throw uploadError
    uploaded++
    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(objectPath)
    const { error: updateError } = await supabase.from("categories").update({ image_url: urlData.publicUrl }).eq("id", category.id)
    if (updateError) throw updateError
    updated++
  }

  let offset = 0
  while (true) {
    const { data: rows, error } = await supabase.from("products").select("id,slug,name,images,specifications").range(offset, offset + 499)
    if (error) throw error
    if (!rows?.length) break
    for (const row of rows) {
      const slug = String(row.slug || row.id).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "")
      const alreadyGenerated = Array.isArray(row.images) && row.images.some((image: string) => image.includes(`/catalog/products/${slug}.svg`))
      if (!imageIsMissing(row.images) && !alreadyGenerated) continue
      const family = String(row.specifications?.craft_family || row.name || "Craft product")
      const hash = [...slug].reduce((sum, char) => sum + char.charCodeAt(0), 0)
      const primary = ["#725c00", "#554232", "#23647a", "#804238", "#426139"][hash % 5]
      const accent = ["#fcd020", "#e8d4a0", "#d7e8e4", "#e7c5a4", "#c6d7a2"][hash % 5]
      const assetPath = `/images/products/${slug}.svg`
      const svg = illustration(`${family}: ${row.name}`, primary, accent, productMotif(row.name, family), slug)
      await writeAsset(assetPath, svg)
      const objectPath = `catalog/products/${slug}.svg`
      const { error: uploadError } = await supabase.storage.from("product-images").upload(objectPath, Buffer.from(svg), { contentType: "image/svg+xml", upsert: true })
      if (uploadError) throw uploadError
      uploaded++
      const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(objectPath)
      const { error: updateError } = await supabase.from("products").update({ images: [urlData.publicUrl] }).eq("id", row.id)
      if (updateError) throw updateError
      updated++
    }
    offset += rows.length
    if (rows.length < 500) break
  }
  console.log(`Uploaded ${uploaded} image assets and updated ${updated} Supabase category/product records.`)
}
