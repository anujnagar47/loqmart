-- Adds LoqMart's 18 proposed browse categories without creating or claiming inventory.
-- Existing category rows keep their IDs and product relationships; their display names
-- and descriptions are aligned with the expanded customer taxonomy.
INSERT INTO categories (name, slug, description, mode, sort_order, is_active) VALUES
  ('Heritage Textiles & Handlooms', 'heritage-textiles-handlooms', 'Sarees, handwoven fabrics, dupattas, stoles, shawls, dress materials and traditional weaves.', 'handmade', 1, TRUE),
  ('Clothing & Apparel', 'clothing-apparel', 'Men''s wear, women''s wear, ethnic wear, kurtas, shirts, dresses, jackets and children''s clothing.', 'handmade', 2, TRUE),
  ('Home Décor & Furnishings', 'home-decor-furnishings', 'Decorative items, cushions, curtains, rugs, carpets, wall hangings, lamps and handcrafted décor.', 'handmade', 3, TRUE),
  ('Furniture & Woodcraft', 'carved-woods-lacquerware', 'Wooden furniture, hand-carved furniture, stools, tables, cabinets, wooden toys and lacquerware.', 'handmade', 4, TRUE),
  ('Artisan Pottery & Ceramics', 'artisan-pottery-ceramics', 'Clay pots, ceramic vases, planters, dinnerware, mugs, bowls and terracotta products.', 'handmade', 5, TRUE),
  ('Cane, Bamboo & Natural Fibres', 'cane-bamboo-natural-fibers', 'Baskets, storage products, bamboo furniture, cane lamps and natural fibre products.', 'handmade', 6, TRUE),
  ('Paintings & Wall Art', 'traditional-fine-art-miniatures', 'Canvas paintings, traditional paintings, Madhubani, Pattachitra, Warli, miniature art and framed artwork.', 'handmade', 7, TRUE),
  ('Handcrafted Jewellery', 'filigree-heritage-adornments', 'Earrings, necklaces, bracelets, rings, silver jewellery, beaded jewellery and traditional jewellery.', 'handmade', 8, TRUE),
  ('Accessories & Lifestyle', 'accessories-lifestyle', 'Handbags, wallets, purses, belts, scarves, caps and fashion accessories.', 'handmade', 9, TRUE),
  ('Handicrafts & Sculptures', 'master-metalwork-casting', 'Metal crafts, brassware, wooden sculptures, stone crafts and decorative figurines.', 'handmade', 10, TRUE),
  ('Kitchen & Dining', 'kitchen-dining', 'Handmade utensils, brassware, copperware, serveware, tableware and kitchen accessories.', 'handmade', 11, TRUE),
  ('Study & Stationery', 'study-stationery', 'Handmade notebooks, journals, diaries, handmade paper, pens and desk accessories.', 'handmade', 12, TRUE),
  ('Lighting & Lamps', 'lighting-lamps', 'Decorative lamps, lanterns, handmade lights, traditional diyas and candle holders.', 'handmade', 13, TRUE),
  ('Gifts & Collectibles', 'gifts-collectibles', 'Gift sets, handmade gifts, souvenirs, personalised crafts and collectibles.', 'handmade', 14, TRUE),
  ('Natural & Sustainable Products', 'natural-sustainable-products', 'Jute products, eco-friendly products, natural fibre goods and reusable products.', 'handmade', 15, TRUE),
  ('Traditional Footwear', 'traditional-footwear', 'Mojaris, juttis, handcrafted sandals, leather footwear and ethnic footwear.', 'handmade', 16, TRUE),
  ('Toys & Games', 'toys-games', 'Wooden toys, handmade dolls, traditional games and educational toys.', 'handmade', 17, TRUE),
  ('Festivals & Celebrations', 'festivals-celebrations', 'Festive decorations, pooja décor, diyas, torans and festive gifting.', 'handmade', 18, TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  mode = EXCLUDED.mode,
  sort_order = EXCLUDED.sort_order,
  is_active = TRUE;
