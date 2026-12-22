export interface CraftCategory {
  slug: string
  name: string
  summary: string
  subcategories: string[]
  searchTerms: string
  aliases: string[]
}

export const CRAFT_CATEGORIES: CraftCategory[] = [
  {
    slug: "heritage-textiles-handlooms", name: "Heritage Textiles & Handlooms",
    summary: "Sarees, handwoven fabrics, dupattas, stoles, shawls, dress materials and traditional weaves.",
    subcategories: ["Sarees", "Handwoven Fabrics", "Dupattas & Stoles", "Shawls", "Dress Materials", "Traditional Weaves"],
    searchTerms: "handloom", aliases: ["textiles", "handloom", "saree", "fabric"],
  },
  {
    slug: "clothing-apparel", name: "Clothing & Apparel",
    summary: "Men’s wear, women’s wear, ethnic wear, kurtas, shirts, dresses, jackets and children’s clothing.",
    subcategories: ["Men’s Wear", "Women’s Wear", "Ethnic Wear", "Kurtas & Shirts", "Dresses & Jackets", "Children’s Clothing"],
    searchTerms: "clothing apparel", aliases: ["apparel", "clothing", "garments", "kurta", "dress"],
  },
  {
    slug: "home-decor-furnishings", name: "Home Décor & Furnishings",
    summary: "Decorative items, cushions, curtains, rugs, carpets, wall hangings, lamps and handcrafted décor.",
    subcategories: ["Decorative Items", "Cushions & Curtains", "Rugs & Carpets", "Wall Hangings", "Lamps", "Handcrafted Décor"],
    searchTerms: "home decor furnishings", aliases: ["home decor", "home furnishings", "decor", "curtains", "rugs"],
  },
  {
    slug: "carved-woods-lacquerware", name: "Furniture & Woodcraft",
    summary: "Wooden and hand-carved furniture, stools, tables, cabinets, wooden toys and lacquerware.",
    subcategories: ["Wooden Furniture", "Hand-Carved Furniture", "Stools & Tables", "Cabinets", "Wooden Toys", "Lacquerware"],
    searchTerms: "furniture woodcraft", aliases: ["furniture", "woodcraft", "wood", "lacquerware", "wooden toys"],
  },
  {
    slug: "artisan-pottery-ceramics", name: "Artisan Pottery & Ceramics",
    summary: "Clay pots, ceramic vases, planters, dinnerware, mugs, bowls and terracotta products.",
    subcategories: ["Clay Pots", "Ceramic Vases", "Planters", "Dinnerware", "Mugs & Bowls", "Terracotta Products"],
    searchTerms: "pottery ceramics", aliases: ["pottery", "ceramic", "terracotta", "clay"],
  },
  {
    slug: "cane-bamboo-natural-fibers", name: "Cane, Bamboo & Natural Fibres",
    summary: "Baskets, storage products, bamboo furniture, cane lamps and natural fibre products.",
    subcategories: ["Baskets", "Storage Products", "Bamboo Furniture", "Cane Lamps", "Natural Fibre Products"],
    searchTerms: "cane bamboo natural fibres", aliases: ["bamboo", "cane", "basket", "natural fibres"],
  },
  {
    slug: "traditional-fine-art-miniatures", name: "Paintings & Wall Art",
    summary: "Canvas and traditional paintings, Madhubani, Pattachitra, Warli, miniature art and framed artwork.",
    subcategories: ["Canvas Paintings", "Madhubani", "Pattachitra", "Warli", "Miniature Art", "Framed Artwork"],
    searchTerms: "paintings wall art", aliases: ["painting", "wall art", "madhubani", "pattachitra", "warli"],
  },
  {
    slug: "filigree-heritage-adornments", name: "Handcrafted Jewellery",
    summary: "Earrings, necklaces, bracelets, rings, silver, beaded and traditional jewellery.",
    subcategories: ["Earrings", "Necklaces", "Bracelets & Rings", "Silver Jewellery", "Beaded Jewellery", "Traditional Jewellery"],
    searchTerms: "handcrafted jewellery", aliases: ["jewellery", "jewelry", "filigree", "necklace", "earrings"],
  },
  {
    slug: "accessories-lifestyle", name: "Accessories & Lifestyle",
    summary: "Handbags, wallets, purses, belts, scarves, caps and fashion accessories.",
    subcategories: ["Handbags", "Wallets & Purses", "Belts", "Scarves", "Caps", "Fashion Accessories"],
    searchTerms: "accessories lifestyle", aliases: ["accessories", "handbags", "wallets", "scarves", "fashion"],
  },
  {
    slug: "master-metalwork-casting", name: "Handicrafts & Sculptures",
    summary: "Metal crafts, brassware, wooden sculptures, stone crafts and decorative figurines.",
    subcategories: ["Metal Crafts", "Brassware", "Wooden Sculptures", "Stone Crafts", "Decorative Figurines"],
    searchTerms: "handicrafts sculptures metal brass", aliases: ["handicrafts", "sculptures", "metal crafts", "brassware", "figurines"],
  },
  {
    slug: "kitchen-dining", name: "Kitchen & Dining",
    summary: "Handmade utensils, brassware, copperware, serveware, tableware and kitchen accessories.",
    subcategories: ["Handmade Utensils", "Brassware", "Copperware", "Serveware", "Tableware", "Kitchen Accessories"],
    searchTerms: "kitchen dining", aliases: ["kitchen", "dining", "utensils", "serveware", "copperware"],
  },
  {
    slug: "study-stationery", name: "Study & Stationery",
    summary: "Handmade notebooks, journals, diaries, handmade paper, pens and desk accessories.",
    subcategories: ["Notebooks", "Journals & Diaries", "Handmade Paper", "Pens", "Desk Accessories"],
    searchTerms: "study stationery handmade paper", aliases: ["stationery", "notebooks", "journals", "handmade paper", "desk accessories"],
  },
  {
    slug: "lighting-lamps", name: "Lighting & Lamps",
    summary: "Decorative lamps, lanterns, handmade lights, traditional diyas and candle holders.",
    subcategories: ["Decorative Lamps", "Lanterns", "Handmade Lights", "Traditional Diyas", "Candle Holders"],
    searchTerms: "lighting lamps diyas", aliases: ["lighting", "lamps", "lanterns", "diyas", "candle holders"],
  },
  {
    slug: "gifts-collectibles", name: "Gifts & Collectibles",
    summary: "Gift sets, handmade gifts, souvenirs, personalised crafts and collectibles.",
    subcategories: ["Gift Sets", "Handmade Gifts", "Souvenirs", "Personalised Crafts", "Collectibles"],
    searchTerms: "gifts collectibles souvenirs", aliases: ["gifts", "collectibles", "souvenirs", "gift sets"],
  },
  {
    slug: "natural-sustainable-products", name: "Natural & Sustainable Products",
    summary: "Jute products, eco-friendly goods, natural fibre items and reusable products.",
    subcategories: ["Jute Products", "Eco-Friendly Goods", "Natural Fibre Goods", "Reusable Products"],
    searchTerms: "natural sustainable eco friendly jute", aliases: ["sustainable", "eco friendly", "jute", "reusable products"],
  },
  {
    slug: "traditional-footwear", name: "Traditional Footwear",
    summary: "Mojaris, juttis, handcrafted sandals, leather footwear and ethnic footwear.",
    subcategories: ["Mojaris", "Juttis", "Handcrafted Sandals", "Leather Footwear", "Ethnic Footwear"],
    searchTerms: "traditional footwear mojaris juttis", aliases: ["footwear", "mojaris", "juttis", "sandals", "shoes"],
  },
  {
    slug: "toys-games", name: "Toys & Games",
    summary: "Wooden toys, handmade dolls, traditional games and educational toys.",
    subcategories: ["Wooden Toys", "Handmade Dolls", "Traditional Games", "Educational Toys"],
    searchTerms: "toys games dolls", aliases: ["toys", "games", "dolls", "educational toys"],
  },
  {
    slug: "festivals-celebrations", name: "Festivals & Celebrations",
    summary: "Festive decorations, pooja décor, diyas, torans and festive gifting.",
    subcategories: ["Festive Decorations", "Pooja Décor", "Diyas", "Torans", "Festive Gifting"],
    searchTerms: "festivals celebrations pooja diya toran", aliases: ["festivals", "celebrations", "pooja", "torans", "festive gifting"],
  },
]

export const CRAFT_CLUSTERS = [
  { slug: "rajasthan", label: "Rajasthan", state: "RJ", kind: "state" },
  { slug: "uttar-pradesh", label: "Uttar Pradesh", state: "UP", kind: "state" },
  { slug: "odisha", label: "Odisha", state: "OD", kind: "state" },
  { slug: "tamil-nadu", label: "Tamil Nadu", state: "TN", kind: "state" },
  { slug: "west-bengal", label: "West Bengal", state: "WB", kind: "state" },
  { slug: "karnataka", label: "Karnataka", state: "KA", kind: "state" },
  { slug: "jaipur", label: "Jaipur", state: "RJ", kind: "town" },
  { slug: "sanganer", label: "Sanganer", state: "RJ", kind: "town" },
  { slug: "varanasi", label: "Varanasi", state: "UP", kind: "town" },
  { slug: "bastar", label: "Bastar", state: "CT", kind: "town" },
  { slug: "raghurajpur", label: "Raghurajpur", state: "OD", kind: "town" },
  { slug: "cuttack", label: "Cuttack", state: "OD", kind: "town" },
  { slug: "kanchipuram", label: "Kanchipuram", state: "TN", kind: "town" },
] as const

export function craftSearchHref(term: string) {
  return `/category?q=${encodeURIComponent(term)}`
}

export function categoryHref(category: CraftCategory, available: Array<{ id: string; name: string; slug: string }> = []) {
  const exact = available.find((item) => item.slug.toLowerCase() === category.slug.toLowerCase())
  if (exact) return `/category/${exact.slug}`

  const normalize = (value: string) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim()
  const containsPhrase = (value: string, phrase: string) => ` ${normalize(value)} `.includes(` ${normalize(phrase)} `)
  const terms = [...category.aliases].sort((a, b) => b.length - a.length)
  const match = terms.flatMap((term) => available.filter((item) =>
    containsPhrase(item.slug, term) || containsPhrase(item.name, term)
  )).sort((a, b) => (a.name.length - b.name.length))[0]
  return match ? `/category/${match.slug}` : `/category/${category.slug}`
}

export function displayCategoryName(category: { name: string; slug: string }) {
  const match = CRAFT_CATEGORIES.find(item => item.aliases.some(alias => {
    const words = `${category.name} ${category.slug}`.toLowerCase().replace(/[-_]/g, " ").split(/[^a-z0-9]+/).filter(Boolean)
    const aliasWords = alias.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
    return words.some((_word, index) => words.slice(index, index + aliasWords.length).join(" ") === aliasWords.join(" "))
  }))
  return match?.name || category.name
}
