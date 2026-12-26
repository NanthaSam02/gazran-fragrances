export function getProductSlug(product) {
  const base = (product?.name || product?.id || "fragrance")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || String(product?.id || "fragrance");
}

const rawProducts1 = [
  {
    "id": "gz-01",
    "sku": "GR202600001",
    "name": "Puretta",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Musky",
    "description": "Puretta inspired by Xerjoff Erba Pura",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/01_GAZRAN_PURETTA_1254x1254.png",
    "hoverImage": "/images/products/page-3/01_GAZRAN_PURETTA_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/01_GAZRAN_PURETTA_PAGE_2_1254x1254.png",
    "websiteTitle": "Puretta inspired by Xerjoff Erba Pura",
    "fullDescription": "Puretta is a fruity, musky fragrance inspired by Xerjoff Erba Pura, first released in 2019. A bright opening of orange, bergamot and lemon leads into a colourful heart of sweet, juicy fruit.\n\nSoft white musk, vanilla and amber round out the scent with a smooth, gently powdery warmth. The combination feels vibrant and polished, balancing the freshness of citrus with the richness of ripe fruit. Puretta suits those drawn to expressive fruity scents with a clean, comforting finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-02",
    "sku": "GR202600002",
    "name": "Black Vice",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Floral",
    "description": "Black Vice inspired by Yves Saint Laurent Black Opium",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/02_GAZRAN_BLACK_VICE_1254x1254.png",
    "hoverImage": "/images/products/page-3/02_GAZRAN_BLACK_VICE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/02_GAZRAN_BLACK_VICE_PAGE_2_1254x1254.png",
    "websiteTitle": "Black Vice inspired by Yves Saint Laurent Black Opium",
    "fullDescription": "Black Vice is inspired by Yves Saint Laurent Black Opium, the floral gourmand introduced in 2014. It brings together the roasted character of coffee and the sweetness of vanilla, lifted by pear and a touch of pink pepper.\n\nWhite flowers soften the heart, while patchouli and warm woods give the dry-down depth. Sweet, creamy and gently spicy, Black Vice has a dressed-up character with a darker edge beneath its smooth surface. A fitting choice for lovers of coffee, vanilla and warm floral fragrances.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-03",
    "sku": "GR202600003",
    "name": "Blue Current",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus",
    "description": "Blue Current inspired by Louis Vuitton Afternoon Swim",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/03_GAZRAN_BLUE_CURRENT_1254x1254.png",
    "hoverImage": "/images/products/page-3/03_GAZRAN_BLUE_CURRENT_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/03_GAZRAN_BLUE_CURRENT_PAGE_2_1254x1254.png",
    "websiteTitle": "Blue Current inspired by Louis Vuitton Afternoon Swim",
    "fullDescription": "Blue Current takes its inspiration from Louis Vuitton Afternoon Swim, released in 2019. This citrus-led fragrance captures the brightness of freshly peeled oranges, sparkling bergamot and juicy mandarin.\n\nA hint of ginger-like spice adds definition, while an ambergris-style undertone gives the composition a soft, mineral warmth. The result is crisp, sunny and refreshingly uncomplicated, with the feeling of cool water against warm skin. Blue Current is for those who enjoy natural-smelling citrus impressions and an easy, uplifting fragrance style.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-04",
    "sku": "GR202600004",
    "name": "Maracuj",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Oud",
    "description": "Maracuj inspired by Maison Crivelli Oud Maracujá",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/04_GAZRAN_MARACUJ_1254x1254.png",
    "hoverImage": "/images/products/page-3/04_GAZRAN_MARACUJ_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/04_GAZRAN_MARACUJ_PAGE_2_1254x1254.png",
    "websiteTitle": "Maracuj inspired by Maison Crivelli Oud Maracujá",
    "fullDescription": "Maracuj is a fruity oud fragrance inspired by Maison Crivelli Oud Maracujá, introduced in 2023. Tangy passion fruit provides a vivid opening, meeting the warmth of saffron and the floral richness of rose.\n\nOud, leather and resinous notes bring a darker, textured character beneath the fruit. Vanilla and amber soften the edges without taking away the woody depth. Maracuj explores a striking combination of tropical brightness and rich, leathery woods, making it an expressive choice for those who enjoy bold contrasts in scent.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-05",
    "sku": "GR202600005",
    "name": "Blonde Heat",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Amber / Spicy",
    "description": "Blonde Heat inspired by Clive Christian Blonde Amber",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/05_GAZRAN_BLONDE_HEAT_1254x1254.png",
    "hoverImage": "/images/products/page-3/05_GAZRAN_BLONDE_HEAT_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/05_GAZRAN_BLONDE_HEAT_PAGE_2_1254x1254.png",
    "websiteTitle": "Blonde Heat inspired by Clive Christian Blonde Amber",
    "fullDescription": "Blonde Heat is inspired by Clive Christian Blonde Amber, released in 2022. Its amber-spicy character opens with a rich, rum-like warmth, brightened by citrus and a softly peppered blend of spices.\n\nDried-fruit and tobacco nuances add depth to the heart, while smooth woods, vanilla and resinous amber create a rounded finish. The overall impression is warm, plush and sophisticated, with sweetness woven through a woody structure. Blonde Heat suits those who enjoy richly layered amber fragrances with a gently indulgent character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-06",
    "sku": "GR202600006",
    "name": "Powder Theory",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Woody",
    "description": "Powder Theory inspired by Matiere Premiere Vanilla Powder",
    "outOfStock": true,
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/06_GAZRAN_POWDER_THEORY_1254x1254.png",
    "hoverImage": "/images/products/page-3/06_GAZRAN_POWDER_THEORY_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/06_GAZRAN_POWDER_THEORY_PAGE_2_1254x1254.png",
    "websiteTitle": "Powder Theory inspired by Matiere Premiere Vanilla Powder",
    "fullDescription": "Powder Theory is inspired by the original Matiere Premiere Vanilla Powder Eau de Parfum, released in 2023. Vanilla sits at the centre of this composition, surrounded by a soft, powdery coconut character and a clean musky texture.\n\nDry, palo santo-style woods give the sweetness definition, creating a balance between creamy comfort and airy dryness. The scent feels smooth and enveloping, with a contemporary woody finish beneath the vanilla. Powder Theory is for those who enjoy a softly textured gourmand with a distinctly musky, powdery personality.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-07",
    "sku": "GR202600007",
    "name": "Sugar Flex",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Gourmand",
    "description": "Sugar Flex inspired by Kayali Yum Boujee Marshmallow 81",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/07_GAZRAN_SUGAR_FLEX_1254x1254.png",
    "hoverImage": "/images/products/page-3/07_GAZRAN_SUGAR_FLEX_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/07_GAZRAN_SUGAR_FLEX_PAGE_2_1254x1254.png",
    "websiteTitle": "Sugar Flex inspired by Kayali Yum Boujee Marshmallow 81",
    "fullDescription": "Sugar Flex is a fruity gourmand inspired by Kayali Yum Boujee Marshmallow 81, launched in 2024. Juicy strawberry and soft marshmallow create its playful centre, with touches of fruit and delicate flowers adding freshness around the sweetness.\n\nWhipped-cream, vanilla and musky notes give the dry-down a fluffy, rounded character. The impression is cheerful and creamy, recalling strawberry sweets and a spoonful of vanilla dessert. Sugar Flex suits lovers of light-hearted gourmand fragrances with a fruity opening and a soft, comforting finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-08",
    "sku": "GR202600008",
    "name": "Wolfline",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Aromatic",
    "description": "Wolfline inspired by Dior Sauvage EDT",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/08_GAZRAN_WOLFLINE_1254x1254.png",
    "hoverImage": "/images/products/page-3/08_GAZRAN_WOLFLINE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/08_GAZRAN_WOLFLINE_PAGE_2_1254x1254.png",
    "websiteTitle": "Wolfline inspired by Dior Sauvage EDT",
    "fullDescription": "Wolfline is inspired by Dior Sauvage Eau de Toilette, first released in 2015. Bright bergamot meets a peppery edge in a fresh, energetic opening, followed by aromatic touches of lavender and herbs.\n\nThe scent settles into clean amber woods, with cedar-like dryness and a lightly musky warmth. Its character is crisp, confident and distinctly masculine, bringing together citrus freshness and a smooth woody base. Wolfline is a versatile choice for those who enjoy fresh aromatic fragrances with a sharp, recognisable sense of structure.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-09",
    "sku": "GR202600009",
    "name": "District 21",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Aromatic",
    "description": "District 21 inspired by Xerjoff Torino21",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/09_GAZRAN_DISTRICT_21_1254x1254.png",
    "hoverImage": "/images/products/page-3/09_GAZRAN_DISTRICT_21_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/09_GAZRAN_DISTRICT_21_PAGE_2_1254x1254.png",
    "websiteTitle": "District 21 inspired by Xerjoff Torino21",
    "fullDescription": "District 21 takes inspiration from Xerjoff Torino21, released in 2021. Mint, lemon and green herbs give this fragrance its cool, invigorating opening, with basil and thyme adding a fresh botanical quality.\n\nAromatic florals and a subtle fruity nuance soften the middle, before clean musk gives the scent a smooth finish. The overall impression is green, lively and refreshing, like crushed herbs stirred through chilled citrus. District 21 suits those who enjoy fresh fragrances with a leafy, aromatic character and a clear sense of brightness.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-10",
    "sku": "GR202600010",
    "name": "Roma Noir",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Aromatic",
    "description": "Roma Noir inspired by Valentino Uomo Born in Roma Intense",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/10_GAZRAN_ROMA_NOIR_1254x1254.png",
    "hoverImage": "/images/products/page-3/10_GAZRAN_ROMA_NOIR_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/10_GAZRAN_ROMA_NOIR_PAGE_2_1254x1254.png",
    "websiteTitle": "Roma Noir inspired by Valentino Uomo Born in Roma Intense",
    "fullDescription": "Roma Noir is inspired by Valentino Uomo Born in Roma Intense, the men's fragrance released in 2023. Rich vanilla creates the opening impression, balanced by the clean, aromatic character of lavender.\n\nVetiver gives the dry-down a softly earthy, woody edge, adding definition to the sweetness. The result is smooth and warm, with a confident masculine character and a refined contrast between creamy vanilla and fresh aromatics. Roma Noir suits those who enjoy a modern, vanilla-led fragrance with a polished, dressed-up feel.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-11",
    "sku": "GR202600011",
    "name": "Palm Money",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Woody",
    "description": "Palm Money inspired by Jean Paul Gaultier Le Beau Le Parfum",
    "outOfStock": true,
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/11_GAZRAN_PALM_MONEY_1254x1254.png",
    "hoverImage": "/images/products/page-3/11_GAZRAN_PALM_MONEY_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/11_GAZRAN_PALM_MONEY_PAGE_2_1254x1254.png",
    "websiteTitle": "Palm Money inspired by Jean Paul Gaultier Le Beau Le Parfum",
    "fullDescription": "Palm Money is inspired by Jean Paul Gaultier Le Beau Le Parfum, introduced in 2022. Pineapple and creamy coconut bring a tropical quality to the opening, with a soft floral nuance giving the composition extra smoothness.\n\nWarm tonka and sandalwood shape the dry-down, creating a sweet, woody finish beneath the fruit. The scent feels relaxed yet well dressed, combining a sunlit, holiday-like mood with the richness of creamy woods. Palm Money suits those who enjoy tropical sweetness with a rounded, masculine structure.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-12",
    "sku": "GR202600012",
    "name": "No Man's Land",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Amber / Spicy",
    "description": "No Man's Land inspired by Amouage Outlands",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/12_GAZRAN_NO_MANS_LAND_1254x1254.png",
    "hoverImage": "/images/products/page-3/12_GAZRAN_NO_MAN_S_LAND_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/12_GAZRAN_NO_MAN_S_LAND_PAGE_2_1254x1254.png",
    "websiteTitle": "No Man's Land inspired by Amouage Outlands",
    "fullDescription": "No Man's Land takes inspiration from Amouage Outlands, released in 2024. This amber-spicy fragrance brings together the resinous character of incense with bright citrus, aromatic spices and a softly herbal edge.\n\nAs the scent develops, warm vanilla, amber and rich woods add depth to its smoky, balsamic character. The composition feels layered and contemplative, moving between brightness, spice and a deeply rounded base. No Man's Land is for those who enjoy complex amber fragrances with incense, warm resins and a distinctive woody character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-13",
    "sku": "GR202600013",
    "name": "Crown Boss",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Woody",
    "description": "Crown Boss inspired by Creed Aventus",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/13_GAZRAN_CROWN_BOSS_1254x1254.png",
    "hoverImage": "/images/products/page-3/13_GAZRAN_CROWN_BOSS_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/13_GAZRAN_CROWN_BOSS_PAGE_2_1254x1254.png",
    "websiteTitle": "Crown Boss inspired by Creed Aventus",
    "fullDescription": "Crown Boss is inspired by Creed Aventus, first released in 2010. Pineapple, blackcurrant and citrus give the opening a bright, fruity character, balancing juicy sweetness with a crisp freshness.\n\nSmoky woods and a patchouli-like earthiness add structure beneath the fruit, while musk and mossy nuances soften the finish. The scent feels confident, composed and distinctly masculine, with an appealing contrast between fresh fruit and dry woods. Crown Boss suits those who enjoy a polished fruity-woody fragrance with a touch of smoky depth.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-14",
    "sku": "GR202600014",
    "name": "Silver Peak",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Musky",
    "description": "Silver Peak inspired by Creed Silver Mountain Water",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/14_GAZRAN_SILVER_PEAK_1254x1254.png",
    "hoverImage": "/images/products/page-3/14_GAZRAN_SILVER_PEAK_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/14_GAZRAN_SILVER_PEAK_PAGE_2_1254x1254.png",
    "websiteTitle": "Silver Peak inspired by Creed Silver Mountain Water",
    "fullDescription": "Silver Peak draws inspiration from Creed Silver Mountain Water, introduced in 1995. Fresh bergamot and mandarin lead into a cool green-tea character, accompanied by a tart touch of blackcurrant.\n\nClean musk, soft woods and green nuances give the dry-down a smooth, airy texture. The impression is bright and quietly refined, with a crisp, almost mineral freshness that suggests clear mountain air. Silver Peak suits those who enjoy fresh tea and musk fragrances with a gentle fruity accent and a clean, understated finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-15",
    "sku": "GR202600015",
    "name": "West Coast",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Fruity",
    "description": "West Coast inspired by Louis Vuitton Pacific Chill",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/15_GAZRAN_WEST_COAST_1254x1254.png",
    "hoverImage": "/images/products/page-3/15_GAZRAN_WEST_COAST_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/15_GAZRAN_WEST_COAST_PAGE_2_1254x1254.png",
    "websiteTitle": "West Coast inspired by Louis Vuitton Pacific Chill",
    "fullDescription": "West Coast is inspired by Louis Vuitton Pacific Chill, released in 2023. Bright citrus and mint open the fragrance with a fresh, juicy lift, before apricot and green basil bring a distinctive fruity-herbal character to the heart.\n\nSoft musky and fig-like nuances round out the composition without covering its freshness. The scent feels colourful, relaxed and sunlit, recalling chilled fruit and freshly picked herbs. West Coast is for those who enjoy a lively citrus-fruity fragrance with an easy, refreshing sense of balance.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-16",
    "sku": "GR202600016",
    "name": "District 33",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Leather",
    "description": "District 33 inspired by Le Labo Santal 33",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/16_GAZRAN_DISTRICT_33_1254x1254.png",
    "hoverImage": "/images/products/page-3/16_GAZRAN_DISTRICT_33_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/16_GAZRAN_DISTRICT_33_PAGE_2_1254x1254.png",
    "websiteTitle": "District 33 inspired by Le Labo Santal 33",
    "fullDescription": "District 33 is inspired by Le Labo Santal 33, first released in 2011. Dry sandalwood and papyrus-like woods give it a distinctive opening character, touched by cardamom and the soft floral impression of violet and iris.\n\nLeather adds texture, while amber-like warmth rounds out the woody base. The fragrance feels quietly individual, combining dusty, creamy and gently smoky impressions in one composed blend. District 33 suits those drawn to dry, textured woody scents with a soft leather accent and an understated, contemporary personality.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-17",
    "sku": "GR202600017",
    "name": "Mango Inferno",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Woody",
    "description": "Mango Inferno inspired by Stéphane Humbert Lucas 777 God of Fire",
    "outOfStock": true,
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/17_GAZRAN_MANGO_INFERNO_1254x1254.png",
    "hoverImage": "/images/products/page-3/17_GAZRAN_MANGO_INFERNO_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/17_GAZRAN_MANGO_INFERNO_PAGE_2_1254x1254.png",
    "websiteTitle": "Mango Inferno inspired by Stéphane Humbert Lucas 777 God of Fire",
    "fullDescription": "Mango Inferno is inspired by Stéphane Humbert Lucas 777 God of Fire, introduced in 2022. Juicy mango takes the lead, brightened by citrus and a sparkling touch of ginger, with red-fruit nuances adding extra colour.\n\nThe composition develops into a soft woody, amber and musky base that gives the tropical fruit a smooth foundation. Sweetness stays balanced by freshness and gentle spice. Mango Inferno suits those who enjoy expressive tropical fragrances with a polished woody finish and an uplifting, playful character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-18",
    "sku": "GR202600018",
    "name": "Code 28",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Amber",
    "description": "Code 28 inspired by Kayali Vanilla 28",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/18_GAZRAN_CODE_28_1254x1254.png",
    "hoverImage": "/images/products/page-3/18_GAZRAN_CODE_28_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/18_GAZRAN_CODE_28_PAGE_2_1254x1254.png",
    "websiteTitle": "Code 28 inspired by Kayali Vanilla 28",
    "fullDescription": "Code 28 takes inspiration from Kayali Vanilla 28, launched in 2018. This warm gourmand explores a darker side of vanilla, combining its creamy softness with brown-sugar sweetness and the rounded character of tonka.\n\nAmber, musk and a touch of patchouli add depth to the dry-down, giving the scent a gently resinous warmth. The overall impression is rich and comforting, with a subtly boozy character to its sweetness. Code 28 is for those who enjoy smooth vanilla fragrances with a warm, grown-up finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-19",
    "sku": "GR202600019",
    "name": "Desert Shadow",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Oud / Woody",
    "description": "Desert Shadow inspired by Louis Vuitton Ombre Nomade",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/19_GAZRAN_DESERT_SHADOW_1254x1254.png",
    "hoverImage": "/images/products/page-3/19_GAZRAN_DESERT_SHADOW_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/19_GAZRAN_DESERT_SHADOW_PAGE_2_1254x1254.png",
    "websiteTitle": "Desert Shadow inspired by Louis Vuitton Ombre Nomade",
    "fullDescription": "Desert Shadow is inspired by Louis Vuitton Ombre Nomade, released in 2018. Oud and incense form the centre of its smoky, woody character, while rose and a touch of raspberry add richness and a subtle fruity softness.\n\nSaffron, warm resins and dark woods deepen the composition as it develops. The scent feels textured and enveloping, with a refined balance between floral detail and smoky depth. Desert Shadow suits those who enjoy rich oud fragrances with rose, incense and a dark, resinous finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-20",
    "sku": "GR202600020",
    "name": "Guidon",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Fruity",
    "description": "Guidon inspired by Amouage Guidance",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/20_GAZRAN_GUIDON_1254x1254.png",
    "hoverImage": "/images/products/page-3/20_GAZRAN_GUIDON_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/20_GAZRAN_GUIDON_PAGE_2_1254x1254.png",
    "websiteTitle": "Guidon inspired by Amouage Guidance",
    "fullDescription": "Guidon is inspired by the original Amouage Guidance, introduced in 2023. Pear and hazelnut bring an unusual balance of juicy fruit and creamy, nutty softness to the opening.\n\nA generous floral heart unfolds around rose, jasmine and osmanthus-like nuances, supported by warm spices. Sandalwood, vanilla and amber-like notes create a smooth, rounded base beneath the flowers. Guidon feels rich, softly textured and distinctive, making it a fitting choice for those who enjoy expressive floral-fruity scents with a creamy woody foundation.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-21",
    "sku": "GR202600021",
    "name": "Rouge Code",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Amber / Woody",
    "description": "Rouge Code inspired by Maison Francis Kurkdjian Baccarat Rouge 540",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/21_GAZRAN_ROUGE_CODE_1254x1254.png",
    "hoverImage": "/images/products/page-3/21_GAZRAN_ROUGE_CODE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/21_GAZRAN_ROUGE_CODE_PAGE_2_1254x1254.png",
    "websiteTitle": "Rouge Code inspired by Maison Francis Kurkdjian Baccarat Rouge 540",
    "fullDescription": "Rouge Code is inspired by Maison Francis Kurkdjian Baccarat Rouge 540 Eau de Parfum, released in 2015. Saffron and jasmine give the fragrance a luminous opening, meeting the warm, softly sweet character of amber woods.\n\nThe dry-down brings together cedar-like dryness, resinous warmth and an airy, sugar-like impression. The composition feels both smooth and lightly textured, balancing radiance with a polished woody structure. Rouge Code suits those who enjoy warm amber fragrances with a delicate floral detail and an unmistakably modern character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-22",
    "sku": "GR202600022",
    "name": "Gold Rolla",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Amber",
    "description": "Gold Rolla inspired by Jean Paul Gaultier Le Male Elixir",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/22_GAZRAN_GOLD_ROLLA_1254x1254.png",
    "hoverImage": "/images/products/page-3/22_GAZRAN_GOLD_ROLLA_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/22_GAZRAN_GOLD_ROLLA_PAGE_2_1254x1254.png",
    "websiteTitle": "Gold Rolla inspired by Jean Paul Gaultier Le Male Elixir",
    "fullDescription": "Gold Rolla takes inspiration from Jean Paul Gaultier Le Male Elixir, introduced in 2023. Lavender and mint provide an aromatic lift before the fragrance reveals its rich heart of vanilla and warm resins.\n\nHoney, tonka and tobacco-like nuances give the dry-down a sweet, rounded depth. The scent feels creamy and warmly spiced, with a confident masculine character beneath its gourmand softness. Gold Rolla suits those who enjoy generous vanilla-and-honey fragrances balanced by a fresh aromatic opening and a smooth, tobacco-toned finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-23",
    "sku": "GR202600023",
    "name": "Vanille Cartel",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Amber",
    "description": "Vanille Cartel inspired by Parfums de Marly Althaïr",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/23_GAZRAN_VANILLE_CARTEL_1254x1254.png",
    "hoverImage": "/images/products/page-3/23_GAZRAN_VANILLE_CARTEL_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/23_GAZRAN_VANILLE_CARTEL_PAGE_2_1254x1254.png",
    "websiteTitle": "Vanille Cartel inspired by Parfums de Marly Althaïr",
    "fullDescription": "Vanille Cartel is inspired by Parfums de Marly Althaïr, released in 2023. A warm blend of vanilla, cinnamon and cardamom is lifted by the gentle freshness of orange blossom and citrus.\n\nPraline-like sweetness, soft musk and dry woods give the base a smooth, rounded texture. The composition feels indulgent yet carefully balanced, with enough spice and woody detail to give the creamy vanilla definition. Vanille Cartel is for those who enjoy a refined gourmand fragrance with a warm, elegant character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-24",
    "sku": "GR202600024",
    "name": "Blue Omen",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Musky",
    "description": "Blue Omen inspired by Ex Nihilo Blue Talisman",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/24_GAZRAN_BLUE_OMEN_1254x1254.png",
    "hoverImage": "/images/products/page-3/24_GAZRAN_BLUE_OMEN_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/24_GAZRAN_BLUE_OMEN_PAGE_2_1254x1254.png",
    "websiteTitle": "Blue Omen inspired by Ex Nihilo Blue Talisman",
    "fullDescription": "Blue Omen is inspired by Ex Nihilo Blue Talisman Eau de Parfum, launched in 2023. Juicy pear meets bright bergamot and mandarin, with a touch of ginger adding sparkle to the opening.\n\nOrange blossom softens the heart, while clean musk and smooth woods give the dry-down a polished, airy character. The scent brings together fruity freshness and a softly textured woody base. Blue Omen suits those who enjoy contemporary fruit-and-musk fragrances with a crisp opening and an effortlessly clean finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-25",
    "sku": "GR202600025",
    "name": "Mastermind",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Aromatic",
    "description": "Mastermind inspired by Louis Vuitton Imagination",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/25_GAZRAN_MASTERMIND.PNG",
    "hoverImage": "/images/products/page-3/25_GAZRAN_MASTERMIND_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/25_GAZRAN_MASTERMIND_PAGE_2_1254x1254.png",
    "websiteTitle": "Mastermind inspired by Louis Vuitton Imagination",
    "fullDescription": "Mastermind takes inspiration from Louis Vuitton Imagination, released in 2021. Bright citrus leads into a fresh combination of ginger and neroli, with a subtle spicy warmth adding definition.\n\nBlack-tea nuances and smooth amber woods shape the base, creating a clean, lightly smoky contrast to the opening. The scent feels composed and refreshing, with a sophisticated, freshly washed quality. Mastermind is for those who enjoy citrus-aromatic fragrances that bring together uplifting brightness, soft tea and a refined woody finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-26",
    "sku": "GR202600026",
    "name": "Emir Valley",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Oud",
    "description": "Emir Valley inspired by Gissah Imperial Valley",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/26_GAZRAN_EMIR_VALLEY_1254x1254.png",
    "hoverImage": "/images/products/page-3/26_GAZRAN_EMIR_VALLEY_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/26_GAZRAN_EMIR_VALLEY_PAGE_2_1254x1254.png",
    "websiteTitle": "Emir Valley inspired by Gissah Imperial Valley",
    "fullDescription": "Emir Valley is inspired by Gissah Imperial Valley, introduced in 2021. Bergamot, pink pepper and aromatic davana create a bright, gently fruity opening, before smooth oud and warm amber move into focus.\n\nLeather, musk and vetiver give the dry-down a textured woody character. The composition feels rich and assured, balancing a fresh aromatic surface with a deeper, warmly shaded base. Emir Valley suits those who enjoy oud fragrances with a clean opening, smooth leather details and an elegant woody structure.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-27",
    "sku": "GR202600027",
    "name": "Ivory Oud",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "own-creations",
    "scentFamily": "Woody / Oud",
    "description": "Ivory Oud own creation",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/27_GAZRAN_IVORY_OUD_1254x1254.png",
    "hoverImage": "/images/products/page-3/27_GAZRAN_IVORY_OUD_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/27_GAZRAN_IVORY_OUD_PAGE_2_1254x1254.png",
    "websiteTitle": "Ivory Oud own creation",
    "fullDescription": "Ivory Oud is a Gazran own creation that pairs soft oud with rose, warm spices and smooth woods. Its character is rounded and gently powdery, bringing floral softness into a warm, textured woody composition.\n\nCreamy sandalwood, vanilla and amber-like nuances shape the dry-down, giving the scent a comforting, polished finish. The rose adds an elegant lift, while the oud keeps the composition grounded. Ivory Oud suits those who enjoy a soft floral-woody fragrance with warmth, balance and a quietly distinctive character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-28",
    "sku": "GR202600028",
    "name": "Caramel Oud",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "own-creations",
    "scentFamily": "Gourmand / Spicy",
    "description": "Caramel Oud own creation",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/28_GAZRAN_CARAMEL_OUD_1254x1254.png",
    "hoverImage": "/images/products/page-3/28_GAZRAN_CARAMEL_OUD_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/28_GAZRAN_CARAMEL_OUD_PAGE_2_1254x1254.png",
    "websiteTitle": "Caramel Oud own creation",
    "fullDescription": "Caramel Oud is a Gazran own creation with a rich gourmand and warmly spiced character. Sweet dates and praline-like notes create a caramel-like impression, while cinnamon adds an aromatic warmth around the sweetness.\n\nVanilla, tonka and amber-like notes give the dry-down a smooth, rounded texture. The scent feels indulgent and comforting, bringing together the richness of a spiced dessert with a softly woody finish. Caramel Oud suits those who enjoy sweet, warming fragrances with creamy depth and a gently resinous character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-29",
    "sku": "GR202600029",
    "name": "Rose Riot",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Woody",
    "description": "Rose Riot inspired by Chloé L'Eau de Parfum Intense",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/29_GAZRAN_ROSE_RIOT_1254x1254.png",
    "hoverImage": "/images/products/page-3/29_GAZRAN_ROSE_RIOT_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/29_GAZRAN_ROSE_RIOT_PAGE_2_1254x1254.png",
    "websiteTitle": "Rose Riot inspired by Chloé L'Eau de Parfum Intense",
    "fullDescription": "Rose Riot takes inspiration from Chloé L'Eau de Parfum Intense, released in 2024. Juicy raspberry introduces a rich rose heart, giving the opening a vivid, jammy quality.\n\nSoft cashmere woods and cedar create a smooth foundation, balancing the floral richness with a clean, gently dry texture. The scent feels expressive and feminine, with a warm, contemporary character beneath the rose. Rose Riot is for those who enjoy full, fruity rose fragrances with a polished woody finish and a touch of soft sweetness.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-30",
    "sku": "GR202600030",
    "name": "Driftwood",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Aquatic / Aromatic",
    "description": "Driftwood inspired by Jo Malone London Wood Sage & Sea Salt",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/30_GAZRAN_DRIFTWOOD_1254x1254.png",
    "hoverImage": "/images/products/page-3/30_GAZRAN_DRIFTWOOD_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/30_GAZRAN_DRIFTWOOD_PAGE_2_1254x1254.png",
    "websiteTitle": "Driftwood inspired by Jo Malone London Wood Sage & Sea Salt",
    "fullDescription": "Driftwood is inspired by Jo Malone London Wood Sage & Sea Salt, introduced in 2014. Sea-salt and sage impressions give this fragrance its fresh, windswept character, lifted by a subtle touch of grapefruit.\n\nSoft musky nuances bring warmth and smoothness to the base, creating the feeling of clean skin and coastal air. The composition is quietly aromatic, with a gently mineral quality and an easy sense of calm. Driftwood suits those who enjoy fresh, salty fragrances with herbal detail and an understated, relaxed finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-31",
    "sku": "GR202600031",
    "name": "Pear Silk",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Floral",
    "description": "Pear Silk inspired by Jo Malone London English Pear & Freesia",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/31_GAZRAN_PEAR_SILK_1254x1254.png",
    "hoverImage": "/images/products/page-3/31_GAZRAN_PEAR_SILK_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/31_GAZRAN_PEAR_SILK_PAGE_2_1254x1254.png",
    "websiteTitle": "Pear Silk inspired by Jo Malone London English Pear & Freesia",
    "fullDescription": "Pear Silk takes inspiration from Jo Malone London English Pear & Freesia, released in 2010. Ripe pear and a soft melon-like freshness create the opening, followed by the delicate floral character of freesia and rose.\n\nMusk, amber and a touch of patchouli give the base a smooth, gently earthy balance. The scent feels bright, graceful and lightly sweet, with the freshness of fruit woven through a soft floral heart. Pear Silk is for those who enjoy elegant fruity-floral fragrances with a clean, understated finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-32",
    "sku": "GR202600032",
    "name": "Golden Bloom",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Fruity",
    "description": "Golden Bloom inspired by Dior J'adore",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/32_GAZRAN_GOLDEN_BLOOM_1254x1254.png",
    "hoverImage": "/images/products/page-3/32_GAZRAN_GOLDEN_BLOOM_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/32_GAZRAN_GOLDEN_BLOOM_PAGE_2_1254x1254.png",
    "websiteTitle": "Golden Bloom inspired by Dior J'adore",
    "fullDescription": "Golden Bloom is inspired by the original Dior J'adore, first released in 1999. Fresh fruit and soft floral notes lead into a generous bouquet of jasmine, rose and white flowers.\n\nGentle musk, vanilla and woody nuances create a smooth base beneath the flowers, giving the composition warmth and balance. The overall impression is luminous, polished and distinctly feminine, with a rounded floral richness. Golden Bloom suits those who enjoy classic floral fragrances that combine fresh fruit, graceful flowers and a softly comforting finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-33",
    "sku": "GR202600033",
    "name": "Dark Timber",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Leather / Woody",
    "description": "Dark Timber inspired by Tom Ford Ombré Leather",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/33_GAZRAN_DARK_TIMBER_1254x1254.png",
    "hoverImage": "/images/products/page-3/33_GAZRAN_DARK_TIMBER_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/33_GAZRAN_DARK_TIMBER_PAGE_2_1254x1254.png",
    "websiteTitle": "Dark Timber inspired by Tom Ford Ombré Leather",
    "fullDescription": "Dark Timber draws inspiration from Tom Ford Ombré Leather Eau de Parfum, released in 2018. Smooth leather takes the lead, with cardamom adding a softly spiced opening and jasmine bringing a subtle floral contrast.\n\nAmber, earthy patchouli and mossy nuances give the base a warm, textured character. The scent feels composed and tactile, recalling supple leather against clean, dark woods. Dark Timber is for those who enjoy refined leather fragrances with gentle warmth, a lightly floral detail and a well-defined woody structure.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-34",
    "sku": "GR202600034",
    "name": "Lone Wolf",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Woody",
    "description": "Lone Wolf inspired by Yves Saint Laurent MYSLF",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/34_GAZRAN_LONE_WOLF_1254x1254.png",
    "hoverImage": "/images/products/page-3/34_GAZRAN_LONE_WOLF_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/34_GAZRAN_LONE_WOLF_PAGE_2_1254x1254.png",
    "websiteTitle": "Lone Wolf inspired by Yves Saint Laurent MYSLF",
    "fullDescription": "Lone Wolf is inspired by Yves Saint Laurent MYSLF Eau de Parfum, introduced in 2023. A fresh burst of bergamot leads into orange blossom, giving the fragrance a clean, bright floral character.\n\nPatchouli and smooth amber woods add structure to the dry-down without covering the freshness. The result feels contemporary, polished and quietly confident, with a soft, freshly washed impression. Lone Wolf suits those who enjoy fresh woody-floral scents that bring together crisp citrus, clean flowers and a composed masculine finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-35",
    "sku": "GR202600035",
    "name": "Wild Fleur",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Aromatic",
    "description": "Wild Fleur inspired by Yves Saint Laurent Libre",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/35_GAZRAN_WILD_FLEUR_1254x1254.png",
    "hoverImage": "/images/products/page-3/35_GAZRAN_WILD_FLEUR_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/35_GAZRAN_WILD_FLEUR_PAGE_2_1254x1254.png",
    "websiteTitle": "Wild Fleur inspired by Yves Saint Laurent Libre",
    "fullDescription": "Wild Fleur takes inspiration from the original Yves Saint Laurent Libre, launched in 2019. Aromatic lavender meets bright citrus and orange blossom, creating a distinctive balance between fresh herbs and luminous white flowers.\n\nVanilla and clean musk soften the dry-down, with cedar-like woods adding a touch of dryness beneath the sweetness. The scent feels confident and feminine, with a fresh, expressive opening and a warm floral heart. Wild Fleur is for those who enjoy orange blossom and vanilla with a clear aromatic edge.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-36",
    "sku": "GR202600036",
    "name": "Purple Plush",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Fruity",
    "description": "Purple Plush inspired by Versace Dylan Purple",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/36_GAZRAN_PURPLE_PLUSH_1254x1254.png",
    "hoverImage": "/images/products/page-3/36_GAZRAN_PURPLE_PLUSH_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/36_GAZRAN_PURPLE_PLUSH_PAGE_2_1254x1254.png",
    "websiteTitle": "Purple Plush inspired by Versace Dylan Purple",
    "fullDescription": "Purple Plush is inspired by Versace Dylan Purple, released in 2022. Juicy pear, bergamot and bitter-orange nuances give the opening a fresh, sparkling character.\n\nFreesia-like florals soften the middle, before clean musk and smooth woods create an airy, gently warm finish. The fragrance feels bright and cheerful, balancing fruity sweetness with a clean floral quality. Purple Plush suits those who enjoy fresh fruity-floral scents with a softly musky base and an easy, light-hearted sense of elegance.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-37",
    "sku": "GR202600037",
    "name": "Berry Muse",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Gourmand",
    "description": "Berry Muse inspired by Burberry Her",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/37_GAZRAN_BERRY_MUSE_1254x1254.png",
    "hoverImage": "/images/products/page-3/37_GAZRAN_BERRY_MUSE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/37_GAZRAN_BERRY_MUSE_PAGE_2_1254x1254.png",
    "websiteTitle": "Berry Muse inspired by Burberry Her",
    "fullDescription": "Berry Muse takes inspiration from the original Burberry Her, introduced in 2018. Strawberry, raspberry and darker berry nuances create a colourful opening, bringing a lively sweetness to the fragrance.\n\nSoft violet and jasmine add a delicate floral layer, while vanilla, musk and warm woods round out the base. The scent feels playful and feminine, with a gently creamy character beneath the fruit. Berry Muse is for those who enjoy sweet berry fragrances balanced by soft flowers and a smooth, musky finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-38",
    "sku": "GR202600038",
    "name": "Tonka Crown",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Amber / Oud",
    "description": "Tonka Crown inspired by Montale Arabians Tonka",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/38_GAZRAN_TONKA_CROWN_1254x1254.png",
    "hoverImage": "/images/products/page-3/38_GAZRAN_TONKA_CROWN_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/38_GAZRAN_TONKA_CROWN_PAGE_2_1254x1254.png",
    "websiteTitle": "Tonka Crown inspired by Montale Arabians Tonka",
    "fullDescription": "Tonka Crown is inspired by Montale Arabians Tonka, released in 2019. Saffron and bergamot provide a bright, softly spiced opening before rose and oud introduce a richer, more textured character.\n\nTonka, amber and a sugar-like sweetness shape the warm base, with musk giving the composition a rounded finish. The scent feels generous and richly layered, balancing floral detail, smooth woods and deep sweetness. Tonka Crown suits those who enjoy sweet amber-oud fragrances with a warm, softly spiced character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-39",
    "sku": "GR202600039",
    "name": "Midnight Y",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Aromatic",
    "description": "Midnight Y inspired by Yves Saint Laurent Y",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/39_GAZRAN_MIDNIGHT_Y_1254x1254.png",
    "hoverImage": "/images/products/page-3/39_GAZRAN_MIDNIGHT_Y_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/39_GAZRAN_MIDNIGHT_Y_PAGE_2_1254x1254.png",
    "websiteTitle": "Midnight Y inspired by Yves Saint Laurent Y",
    "fullDescription": "Midnight Y takes inspiration from Yves Saint Laurent's Y fragrance line, first introduced in 2017. Its woody-aromatic character brings together bright citrus, a gently spicy freshness and clean green-herbal nuances.\n\nA smooth woody base gives the scent definition, while a soft fruity touch keeps the composition rounded and approachable. The overall impression is fresh, modern and distinctly masculine. Midnight Y suits those who enjoy a clean aromatic fragrance with crisp brightness and a polished finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-40",
    "sku": "GR202600040",
    "name": "White Garden",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Fruity",
    "description": "White Garden inspired by Gucci Flora Gorgeous Gardenia",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/40_GAZRAN_WHITE_GARDEN_1254x1254.png",
    "hoverImage": "/images/products/page-3/40_GAZRAN_WHITE_GARDEN_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/40_GAZRAN_WHITE_GARDEN_PAGE_2_1254x1254.png",
    "websiteTitle": "White Garden inspired by Gucci Flora Gorgeous Gardenia",
    "fullDescription": "White Garden is inspired by Gucci Flora Gorgeous Gardenia Eau de Parfum, released in 2021. Fresh pear-blossom and berry nuances introduce a generous white-floral heart, built around the creamy character of gardenia and jasmine.\n\nA touch of brown-sugar sweetness softens the base, while patchouli gives the flowers a gentle earthy balance. The scent feels cheerful, feminine and warmly inviting, with an appealing contrast between fresh fruit and rounded flowers. White Garden is for those who enjoy softly sweet white-floral fragrances with a bright, approachable character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-41",
    "sku": "GR202600041",
    "name": "Burning Heart",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Amber",
    "description": "Burning Heart inspired by Emporio Armani Stronger With You Intensely",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/41_GAZRAN_BURNING_HEART_1254x1254.png",
    "hoverImage": "/images/products/page-3/41_GAZRAN_BURNING_HEART_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/41_GAZRAN_BURNING_HEART_PAGE_2_1254x1254.png",
    "websiteTitle": "Burning Heart inspired by Emporio Armani Stronger With You Intensely",
    "fullDescription": "Burning Heart takes inspiration from Emporio Armani Stronger With You Intensely, launched in 2019. Pink pepper and aromatic nuances bring a lively opening before toffee, cinnamon and vanilla reveal the fragrance's warm gourmand centre.\n\nTonka, amber and a softly suede-like texture add depth to the dry-down. The scent feels rich, comforting and distinctly masculine, with sweetness balanced by spice and a gentle woody warmth. Burning Heart suits those who enjoy creamy amber-gourmand fragrances with a smooth, warmly spiced finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-42",
    "sku": "GR202600042",
    "name": "Uptown",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Musky",
    "description": "Uptown inspired by Maison Francis Kurkdjian 724",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/42_GAZRAN_UPTOWN_1254x1254.png",
    "hoverImage": "/images/products/page-3/42_GAZRAN_UPTOWN_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/42_GAZRAN_UPTOWN_PAGE_2_1254x1254.png",
    "websiteTitle": "Uptown inspired by Maison Francis Kurkdjian 724",
    "fullDescription": "Uptown is inspired by Maison Francis Kurkdjian 724, introduced in 2022. Fresh aldehydic notes and bergamot give the fragrance a crisp, luminous opening, followed by a soft bouquet of white flowers.\n\nClean musk and sandalwood-like warmth shape the base, creating a smooth, freshly laundered impression. The composition feels polished and airy, with a quietly refined character that suggests crisp fabric and fresh city mornings. Uptown is for those who enjoy clean floral-musk fragrances with bright freshness and a soft woody finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-43",
    "sku": "GR202600043",
    "name": "Blue Abyss",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Aquatic / Aromatic",
    "description": "Blue Abyss inspired by Giorgio Armani Acqua di Giò Profondo",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/43_GAZRAN_BLUE_ABYSS_1254x1254.png",
    "hoverImage": "/images/products/page-3/43_GAZRAN_BLUE_ABYSS_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/43_GAZRAN_BLUE_ABYSS_PAGE_2_1254x1254.png",
    "websiteTitle": "Blue Abyss inspired by Giorgio Armani Acqua di Giò Profondo",
    "fullDescription": "Blue Abyss takes inspiration from the original Giorgio Armani Acqua di Giò Profondo, released in 2020. Marine freshness meets bergamot and green-mandarin nuances, creating a cool, vivid opening.\n\nRosemary, lavender and aromatic herbs add definition to the heart, while mineral notes, musk and amber-like warmth create a smooth base. The fragrance feels fresh and distinctly masculine, with the impression of deep water, sea air and clean skin. Blue Abyss suits those who enjoy aquatic-aromatic scents with a gently woody, mineral finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-44",
    "sku": "GR202600044",
    "name": "Oud Syndicate",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Oud",
    "description": "Oud Syndicate inspired by Tom Ford Oud Wood",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/44_GAZRAN_OUD_SYNDICATE_1254x1254.png",
    "hoverImage": "/images/products/page-3/44_GAZRAN_OUD_SYNDICATE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/44_GAZRAN_OUD_SYNDICATE_PAGE_2_1254x1254.png",
    "websiteTitle": "Oud Syndicate inspired by Tom Ford Oud Wood",
    "fullDescription": "Oud Syndicate is inspired by the original Tom Ford Oud Wood, first released in 2007. Smooth oud and rosewood-like notes give the fragrance a dry, refined opening, with cardamom and pepper adding a softly aromatic spice.\n\nSandalwood, vetiver, vanilla and tonka round out the dry-down, creating warmth without covering the woody character. The scent feels composed and understated, with a balance of dry texture and creamy softness. Oud Syndicate is for those who enjoy polished woody-oud fragrances with gentle spice and a smooth, warm finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-45",
    "sku": "GR202600045",
    "name": "Oolong Mist",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Aromatic",
    "description": "Oolong Mist inspired by Giorgio Armani Thé Yulong",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/45_GAZRAN_OOLONG_MIST_1254x1254.png",
    "hoverImage": "/images/products/page-3/45_GAZRAN_OOLONG_MIST_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/45_GAZRAN_OOLONG_MIST_PAGE_2_1254x1254.png",
    "websiteTitle": "Oolong Mist inspired by Giorgio Armani Thé Yulong",
    "fullDescription": "Oolong Mist takes inspiration from Giorgio Armani Thé Yulong, introduced in 2020. Mandarin and green citrus notes open the fragrance, leading into a gentle meeting of green and black tea.\n\nSoft white flowers bring an elegant lift, while musky, lightly woody nuances give the base a calm, rounded texture. The scent feels refreshing and quietly contemplative, balancing crisp citrus with the softness of tea. Oolong Mist suits those who enjoy clean tea fragrances with a fresh aromatic character and a delicately floral finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-46",
    "sku": "GR202600046",
    "name": "Millionaire",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Spicy",
    "description": "Millionaire inspired by Rabanne 1 Million",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/46_GAZRAN_MILLIONAIRE_1254x1254.png",
    "hoverImage": "/images/products/page-3/46_GAZRAN_MILLIONAIRE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/46_GAZRAN_MILLIONAIRE_PAGE_2_1254x1254.png",
    "websiteTitle": "Millionaire inspired by Rabanne 1 Million",
    "fullDescription": "Millionaire is inspired by the original Rabanne 1 Million, first released in 2008. Blood-mandarin, grapefruit and mint-like freshness open the scent, before cinnamon and warm spices bring a richer character to the heart.\n\nAmber, leather and dry woody nuances give the base its smooth, masculine depth. The composition feels confident and warmly sweet, with a bright opening that balances the richer dry-down. Millionaire is for those who enjoy sweet woody-spicy fragrances with a touch of leather and a polished, dressed-up character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-47",
    "sku": "GR202600047",
    "name": "Meteoric",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Aromatic",
    "description": "Meteoric inspired by Louis Vuitton Météore",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/47_GAZRAN_METEORIC_1254x1254.png",
    "hoverImage": "/images/products/page-3/47_GAZRAN_METEORIC_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/47_GAZRAN_METEORIC_PAGE_2_1254x1254.png",
    "websiteTitle": "Meteoric inspired by Louis Vuitton Météore",
    "fullDescription": "Meteoric takes inspiration from Louis Vuitton Météore, released in 2020. Bergamot, mandarin and orange provide a bright citrus opening, sharpened by pepper and aromatic spice.\n\nNeroli adds a clean floral lift, while vetiver gives the finish a dry, lightly earthy structure. The overall impression is crisp, composed and distinctly masculine, bringing together freshly washed brightness and a smooth woody character. Meteoric suits those who enjoy fresh citrus-aromatic fragrances with lively spice and a refined, clean finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-48",
    "sku": "GR202600048",
    "name": "Golden Tobac",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Tobacco / Gourmand",
    "description": "Golden Tobac inspired by Xerjoff Naxos",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/48_GAZRAN_GOLDEN_TOBAC_1254x1254.png",
    "hoverImage": "/images/products/page-3/48_GAZRAN_GOLDEN_TOBAC_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/48_GAZRAN_GOLDEN_TOBAC_PAGE_2_1254x1254.png",
    "websiteTitle": "Golden Tobac inspired by Xerjoff Naxos",
    "fullDescription": "Golden Tobac is inspired by Xerjoff Naxos, introduced in 2015. Fresh citrus and lavender lift the opening before honey, cinnamon and a softly floral warmth give the heart a richer character.\n\nTobacco, vanilla and tonka create a smooth, gently gourmand base beneath the aromatic freshness. The scent feels rounded and sophisticated, with the honeyed sweetness balanced by a dry tobacco texture. Golden Tobac is for those who enjoy warm tobacco fragrances with creamy vanilla, a touch of honey and an elegant aromatic opening.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-49",
    "sku": "GR202600049",
    "name": "Bleu Empire",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Aromatic",
    "description": "Bleu Empire inspired by Chanel Bleu de Chanel EDP",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/49_GAZRAN_BLEU_EMPIRE_1254x1254.png",
    "hoverImage": "/images/products/page-3/49_GAZRAN_BLEU_EMPIRE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/49_GAZRAN_BLEU_EMPIRE_PAGE_2_1254x1254.png",
    "websiteTitle": "Bleu Empire inspired by Chanel Bleu de Chanel EDP",
    "fullDescription": "Bleu Empire is inspired by Chanel Bleu de Chanel Eau de Parfum, released in 2014. Grapefruit and fresh citrus meet a cool aromatic edge, while ginger and gentle spice add definition to the opening.\n\nAmber woods, sandalwood and a subtle incense character give the dry-down a smooth, refined depth. The scent feels clean, composed and distinctly masculine, balancing freshness with a warmer woody base. Bleu Empire suits those who enjoy versatile woody-aromatic fragrances with a polished citrus opening and a softly smoky finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-50",
    "sku": "GR202600050",
    "name": "Passion Pulse",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Gourmand",
    "description": "Passion Pulse inspired by Emporio Armani Power of You",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/50_GAZRAN_PASSION_PULSE_1254x1254.png",
    "hoverImage": "/images/products/page-3/50_GAZRAN_PASSION_PULSE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/50_GAZRAN_PASSION_PULSE_PAGE_2_1254x1254.png",
    "websiteTitle": "Passion Pulse inspired by Emporio Armani Power of You",
    "fullDescription": "Passion Pulse takes inspiration from Emporio Armani Power Of You, introduced in 2026. Tangy passion fruit and bright citrus bring an expressive tropical opening, followed by a softly floral, sun-warmed heart.\n\nVanilla and resinous amber-like notes give the base a creamy, rounded sweetness. The result feels colourful and feminine, with a vivid fruity character softened by warm gourmand depth. Passion Pulse is for those who enjoy passion-fruit fragrances that balance juicy freshness, soft flowers and a smooth vanilla finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-51",
    "sku": "GR202600051",
    "name": "Melody",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Spicy",
    "description": "Melody inspired by Louis Vuitton Symphony",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/51_GAZRAN_MELODY_1254x1254.png",
    "hoverImage": "/images/products/page-3/51_GAZRAN_MELODY_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/51_GAZRAN_MELODY_PAGE_2_1254x1254.png",
    "websiteTitle": "Melody inspired by Louis Vuitton Symphony",
    "fullDescription": "Melody is inspired by Louis Vuitton Symphony, released in 2021. Sparkling grapefruit and bergamot create a vivid citrus opening, with ginger adding a fresh, softly spicy lift.\n\nThe composition stays focused on the interplay between juicy brightness and aromatic warmth, creating a polished, airy impression. Its character feels lively, graceful and uplifting, with a clean freshness that gives the citrus plenty of space. Melody suits those who enjoy clear, expressive citrus fragrances with a sparkling ginger detail and a refined, uncomplicated personality.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-52",
    "sku": "GR202600052",
    "name": "Portrait of Mona",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Woody",
    "description": "Portrait of Mona inspired by Frédéric Malle Portrait of a Lady",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/52_GAZRAN_POTRAIT_OF_MONA_1254x1254.png",
    "hoverImage": "/images/products/page-3/52_GAZRAN_POTRAIT_OF_MONA_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/52_GAZRAN_POTRAIT_OF_MONA_PAGE_2_1254x1254.png",
    "websiteTitle": "Portrait of Mona inspired by Frédéric Malle Portrait of a Lady",
    "fullDescription": "Portrait of Mona takes inspiration from Frédéric Malle Portrait of a Lady, introduced in 2010. Rich rose meets dark berry nuances and warm spice, creating a full, textured floral opening.\n\nPatchouli, incense and sandalwood bring depth to the heart, while soft amber and musk give the base a rounded warmth. The scent feels elegant and expressive, with a richly shaded balance between flowers, earthiness and resins. Portrait of Mona is for those who enjoy distinctive rose fragrances with a deep, woody character and a subtly smoky finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-53",
    "sku": "GR202600053",
    "name": "Ginger Bolt",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Amber",
    "description": "Ginger Bolt inspired by Goldfield & Banks Ingenious Ginger",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/53_GAZRAN_GINGER_BOLT_1254x1254.png",
    "hoverImage": "/images/products/page-3/53_GAZRAN_GINGER_BOLT_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/53_GAZRAN_GINGER_BOLT_PAGE_2_1254x1254.png",
    "websiteTitle": "Ginger Bolt inspired by Goldfield & Banks Ingenious Ginger",
    "fullDescription": "Ginger Bolt is inspired by Goldfield & Banks Ingenious Ginger, released in 2023. Bright citrus and a ginger-like freshness give the opening a lively, almost sparkling character, followed by a soft floral warmth.\n\nVanilla, amber and smooth woody notes round out the dry-down, giving the composition a comforting depth beneath its freshness. The scent feels energetic and gently sweet, balancing a refreshing opening with a warm base. Ginger Bolt suits those who enjoy fresh citrus fragrances with a softly spicy detail and a rounded amber finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-54",
    "sku": "GR202600054",
    "name": "Reflex",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Woody",
    "description": "Reflex inspired by Amouage Reflection Man",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/54_GAZRAN_REFLEX_1254x1254.png",
    "hoverImage": "/images/products/page-3/54_GAZRAN_REFLEX_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/54_GAZRAN_REFLEX_PAGE_2_1254x1254.png",
    "websiteTitle": "Reflex inspired by Amouage Reflection Man",
    "fullDescription": "Reflex takes inspiration from the original Amouage Reflection Man, introduced in 2007. Rosemary, pink pepper and petitgrain provide a fresh aromatic opening before jasmine, neroli and soft iris-like notes reveal the floral heart.\n\nSandalwood, cedar and vetiver bring structure to the dry-down, balancing the flowers with a smooth woody texture. The composition feels polished, clean and quietly masculine. Reflex is for those who enjoy elegant woody-floral fragrances with aromatic freshness and a soft, powdery finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-55",
    "sku": "GR202600055",
    "name": "Motive 50",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Spicy",
    "description": "Motive 50 inspired by Amouage Purpose 50",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/55_GAZRAN_MOTIVE_50_1254x1254.png",
    "hoverImage": "/images/products/page-3/55_GAZRAN_MOTIVE_50_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/55_GAZRAN_MOTIVE_50_PAGE_2_1254x1254.png",
    "websiteTitle": "Motive 50 inspired by Amouage Purpose 50",
    "fullDescription": "Motive 50 is inspired by Amouage Purpose 50, released in 2025. Frankincense and peppery spices introduce a dry, textured woody character, with a bright touch of citrus giving the opening definition.\n\nSandalwood, vetiver and papyrus-like notes shape the heart, before suede, saffron and a gentle vanilla warmth soften the base. The scent feels composed and richly layered, with the contrast of incense, dry woods and creamy depth. Motive 50 suits those who enjoy distinctive woody-spicy fragrances with a refined, contemplative character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-56",
    "sku": "GR202600056",
    "name": "Herbal Trouble",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Aromatic",
    "description": "Herbal Trouble inspired by Guerlain Herbes Troublantes",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/56_GAZRAN_HERBAL_TROUBLE_1254x1254.png",
    "hoverImage": "/images/products/page-3/56_GAZRAN_HERBAL_TROUBLE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/56_GAZRAN_HERBAL_TROUBLE_PAGE_2_1254x1254.png",
    "websiteTitle": "Herbal Trouble inspired by Guerlain Herbes Troublantes",
    "fullDescription": "Herbal Trouble takes inspiration from Guerlain Herbes Troublantes, introduced in 2021. Fresh green herbs and bergamot give the fragrance a bright, botanical opening, followed by the delicate character of orange blossom.\n\nWhite musk softens the base, creating a clean, gently powdery finish beneath the leafy freshness. The overall impression is calm and refreshing, with a lightly sweet floral detail. Herbal Trouble is for those who enjoy citrus-aromatic scents that bring together green herbs, soft flowers and a clean musky texture.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-57",
    "sku": "GR202600057",
    "name": "Regal Woods",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Aromatic",
    "description": "Regal Woods inspired by Essential Parfums Bois Impérial",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/57_GAZRAN_REGAL_WOODS_1254x1254.png",
    "hoverImage": "/images/products/page-3/57_GAZRAN_REGAL_WOODS_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/57_GAZRAN_REGAL_WOODS_PAGE_2_1254x1254.png",
    "websiteTitle": "Regal Woods inspired by Essential Parfums Bois Impérial",
    "fullDescription": "Regal Woods is inspired by Essential Parfums Bois Impérial, released in 2020. Fresh basil and a peppery aromatic character lead into a dry, textured blend of woods and vetiver.\n\nSmooth amber-like nuances add warmth beneath the green freshness, while a lightly earthy character gives the composition definition. The scent feels contemporary and assured, with a clean balance between crisp herbs and refined woods. Regal Woods suits those who enjoy woody-aromatic fragrances with a fresh, gently spicy opening and a polished, structured finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-58",
    "sku": "GR202600058",
    "name": "Royal Hibisk",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Floral / Amber",
    "description": "Royal Hibisk inspired by Maison Crivelli Hibiscus Mahajád",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/58_GAZRAN_ROYAL_HIBISK_1254x1254.png",
    "hoverImage": "/images/products/page-3/58_GAZRAN_ROYAL_HIBISK_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/58_GAZRAN_ROYAL_HIBISK_PAGE_2_1254x1254.png",
    "websiteTitle": "Royal Hibisk inspired by Maison Crivelli Hibiscus Mahajád",
    "fullDescription": "Royal Hibisk takes inspiration from Maison Crivelli Hibiscus Mahajád, introduced in 2021. Hibiscus and rose create a vivid floral opening, lifted by a cool minty nuance and a softly fruity accent.\n\nVanilla, gentle spice and a subtle leather character add richness to the dry-down, giving the flowers a warm, textured foundation. The composition feels colourful, expressive and smooth, balancing floral brightness with sweet depth. Royal Hibisk is for those who enjoy rich floral fragrances with an unexpected fresh detail and a warmly rounded finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-59",
    "sku": "GR202600059",
    "name": "Divina",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Gourmand / Aromatic",
    "description": "Divina inspired by Burberry Goddess",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/60_GAZRAN_DIVINA_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/60_GAZRAN_DIVINA_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/60_GAZRAN_DIVINA_PAGE_2_1254x1254.png",
    "websiteTitle": "Divina inspired by Burberry Goddess",
    "fullDescription": "Divina takes inspiration from the original Burberry Goddess Eau de Parfum, introduced in 2023. Vanilla sits at the centre of the fragrance, lifted by aromatic lavender and a subtle touch of ginger-like spice.\n\nSoft cacao nuances add richness around the creamy vanilla, giving the composition warmth without covering the fresh aromatic detail. The result feels smooth, feminine and composed, with a comforting sweetness and a refined finish. Divina is for those who enjoy a vanilla-led gourmand fragrance balanced by clean lavender and gentle warmth.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-60",
    "sku": "GR202600060",
    "name": "Cherry Affair",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Gourmand",
    "description": "Cherry Affair inspired by Tom Ford Lost Cherry",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/59_GAZRAN_CHERRY_AFFAIR_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/59_GAZRAN_CHERRY_AFFAIR_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/59_GAZRAN_CHERRY_AFFAIR_PAGE_2_1254x1254.png",
    "websiteTitle": "Cherry Affair inspired by Tom Ford Lost Cherry",
    "fullDescription": "Cherry Affair is inspired by Tom Ford Lost Cherry, released in 2018. Black-cherry and cherry-liqueur impressions meet the dry, nutty character of bitter almond, creating a sweet opening with a gently tart edge.\n\nSoft rose and jasmine add a floral layer, while vanilla, tonka and warm woods give the base its rounded depth. The scent feels indulgent and distinctive, balancing rich fruit with smooth, softly spiced warmth. Cherry Affair suits those who enjoy cherry fragrances with an almond accent and a refined gourmand character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-61",
    "sku": "GR202600061",
    "name": "Solaro",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Floral",
    "description": "Solaro inspired by Louis Vuitton Sun Song",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/61_GAZRAN_SOLARO_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/61_GAZRAN_SOLARO_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/61_GAZRAN_SOLARO_PAGE_2_1254x1254.png",
    "websiteTitle": "Solaro inspired by Louis Vuitton Sun Song",
    "fullDescription": "Solaro is inspired by the original Louis Vuitton Sun Song, released in 2019. Bright citron opens the fragrance with a fresh, sunlit character, followed by the soft, luminous floral impression of orange blossom.\n\nMusk gives the base a smooth, clean texture, allowing the citrus and flowers to remain at the centre of the composition. The scent feels airy, relaxed and gently sweet, with an easy sense of warmth. Solaro suits those who enjoy simple, elegant citrus-floral fragrances with a soft, freshly washed finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-62",
    "sku": "GR202600062",
    "name": "Orbitual",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Musky / Woody",
    "description": "Orbitual inspired by Byredo Alto Astral",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/62_GAZRAN_ORBITUAL_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/62_GAZRAN_ORBITUAL_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/62_GAZRAN_ORBITUAL_PAGE_2_1254x1254.png",
    "websiteTitle": "Orbitual inspired by Byredo Alto Astral",
    "fullDescription": "Orbitual takes inspiration from Byredo Alto Astral, introduced in 2025. Coconut-water and aldehydic notes create a fresh, softly luminous opening, followed by clean musk, a delicate floral nuance and a touch of incense.\n\nSandalwood, cashmere-like woods and amber give the base a smooth, gently powdery texture. The composition feels airy and contemporary, combining subtle tropical freshness with a refined musky-woody character. Orbitual is for those who enjoy clean coconut impressions, soft woods and a quietly distinctive finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-63",
    "sku": "GR202600063",
    "name": "Miami Whip",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Gourmand",
    "description": "Miami Whip inspired by Juliette Has A Gun Miami Shake",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/63_GAZRAN_MIAMI_WHIP_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/63_GAZRAN_MIAMI_WHIP_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/63_GAZRAN_MIAMI_WHIP_PAGE_2_1254x1254.png",
    "websiteTitle": "Miami Whip inspired by Juliette Has A Gun Miami Shake",
    "fullDescription": "Miami Whip is inspired by Juliette Has A Gun Miami Shake, released in 2025. Strawberry brings a juicy, playful opening before creamy ice-cream and vanilla notes give the fragrance its smooth gourmand centre.\n\nThe composition feels sweet, soft and cheerfully indulgent, with a lightly powdery texture that rounds out the fruit. It recalls a strawberry-and-vanilla dessert while keeping a bright, easygoing character. Miami Whip suits those who enjoy uncomplicated fruity gourmands with creamy sweetness and a relaxed, summer-like mood.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-64",
    "sku": "GR202600064",
    "name": "Forbidden Fruit",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Fruity / Gourmand",
    "description": "Forbidden Fruit inspired by Kayali Eden Juicy Apple | 01 Eau de Parfum",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/74_GAZRAN_FORBIDDEN_FRUIT_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/74_GAZRAN_FORBIDDEN_FRUIT_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/74_GAZRAN_FORBIDDEN_FRUIT_PAGE_2_1254x1254.png",
    "websiteTitle": "Forbidden Fruit inspired by Kayali Eden Juicy Apple | 01 Eau de Parfum",
    "fullDescription": "Forbidden Fruit takes inspiration from Kayali Eden Juicy Apple 01 Eau de Parfum, introduced in 2021. Crisp red-apple notes meet lychee, blackcurrant and a bright citrus accent in a lively, juicy opening.\n\nBerries and soft flowers fill out the heart, while musk, gentle amber and a touch of sugar-like sweetness round out the base. The scent feels playful and fresh, balancing tart fruit with a smooth, softly sweet finish. Forbidden Fruit is for those who enjoy colourful apple-and-berry fragrances with a light gourmand character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-65",
    "sku": "GR202600065",
    "name": "Crimson Code",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Amber / Woody",
    "description": "Crimson Code inspired by Maison Francis Kurkdjian Baccarat Rouge 540 Extrait de Parfum",
    "price": 45,
    "prices": {
      "100ml": 45,
      "10ml": 12
    },
    "image": "/images/products/page-1/75_GAZRAN_CRIMSON_CODE_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/75_GAZRAN_CRIMSON_CODE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/75_GAZRAN_CRIMSON_CODE_PAGE_2_1254x1254.png",
    "websiteTitle": "Crimson Code inspired by Maison Francis Kurkdjian Baccarat Rouge 540 Extrait de Parfum",
    "fullDescription": "Crimson Code is inspired by Maison Francis Kurkdjian Baccarat Rouge 540 Extrait de Parfum, released in 2017. Saffron and bitter almond give the opening a warm, softly nutty character, joined by a delicate floral impression of jasmine.\n\nCedar, amber-like woods and soft musk create a rich, rounded base with a gently sweet, polished texture. The composition feels smooth and refined, bringing together dry woody detail and warm amber depth. Crimson Code suits those who enjoy distinctive amber-woody fragrances with a subtle almond accent.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-66",
    "sku": "GR202600066",
    "name": "Tycoon",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Citrus / Woody",
    "description": "Tycoon inspired by Bvlgari Tygar",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/76_GAZRAN_TYCOON_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/76_GAZRAN_TYCOON_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/76_GAZRAN_TYCOON_PAGE_2_1254x1254.png",
    "websiteTitle": "Tycoon inspired by Bvlgari Tygar",
    "fullDescription": "Tycoon takes inspiration from Bvlgari Tygar, introduced in 2016. Grapefruit gives the fragrance a bright, slightly bitter citrus opening, with ginger adding a clean, sparkling touch of spice.\n\nMusky amber and dry woods create a smooth foundation beneath the freshness, giving the composition a polished, gently warm finish. The overall impression is crisp, assured and distinctly masculine, with a clear balance between juicy citrus and woody structure. Tycoon is for those who enjoy refined citrus-woody fragrances with a fresh, contemporary character.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-67",
    "sku": "GR202600067",
    "name": "Lost Santal",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "scentFamily": "Woody / Gourmand",
    "description": "Lost Santal inspired by Emporio Armani Stronger With You Sandalwood",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/77_GAZRAN_LOST_SANTAL_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/77_GAZRAN_LOST_SANTAL_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/77_GAZRAN_LOST_SANTAL_PAGE_2_1254x1254.png",
    "websiteTitle": "Lost Santal inspired by Emporio Armani Stronger With You Sandalwood",
    "fullDescription": "Lost Santal is inspired by Emporio Armani Stronger With You Sandalwood, released in 2025. Saffron introduces a gently spiced warmth before lavender and chestnut-like notes bring a soft aromatic sweetness to the heart.\n\nCreamy sandalwood, vanilla and cedar shape the dry-down, giving the fragrance a rounded woody depth. The scent feels warm and comforting, balancing dry texture with a smooth gourmand character. Lost Santal suits those who enjoy sandalwood fragrances with soft sweetness, gentle spice and an elegantly creamy finish.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a convenient 10 ml pocket size, perfect for carrying with you.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-68",
    "sku": "GR202600068",
    "name": "Vetrano",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Woody / Floral",
    "description": "Vetrano inspired by Creed Wild Vetiver",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/64_GAZRAN_VETRANO_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/64_GAZRAN_VETRANO_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/64_GAZRAN_VETRANO_PAGE_2_1254x1254.png",
    "websiteTitle": "Vetrano inspired by Creed Wild Vetiver",
    "fullDescription": "Vetrano is inspired by Creed Wild Vetiver, pairing crisp bergamot and aromatic pink pepper with refined iris and earthy Haitian vetiver.\n\nClean mossy woods and sheer amber balance vibrant botanical freshness with understated masculine elegance.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-69",
    "sku": "GR202600069",
    "name": "Cipher",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Fruity / Oud",
    "description": "Cipher inspired by Amouage Sequence",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/65_GAZRAN_CIPHER_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/65_GAZRAN_CIPHER_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/65_GAZRAN_CIPHER_PAGE_2_1254x1254.png",
    "websiteTitle": "Cipher inspired by Amouage Sequence",
    "fullDescription": "Cipher is inspired by Amouage Sequence, opening with ripe dark fruit and spiced saffron before unveiling textured leather and smoked oud.\n\nWarm amber resins smooth out the finish for a bold, commanding trail with sculpted depth.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-70",
    "sku": "GR202600070",
    "name": "Flamin' Ice",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Citrus / Amber",
    "description": "Flamin' Ice inspired by Kilian Angels' Share On The Rocks",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/66_GAZRAN_FLAMIN_ICE_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/66_GAZRAN_FLAMIN_ICE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/66_GAZRAN_FLAMIN_ICE_PAGE_2_1254x1254.png",
    "websiteTitle": "Flamin' Ice inspired by Kilian Angels' Share On The Rocks",
    "fullDescription": "Flamin' Ice is inspired by Kilian Paris Angels' Share On The Rocks, blending chilled cognac-like brightness and sparkling bitter orange peel with spiced cinnamon.\n\nOak wood, tonka bean, and golden amber create an intoxicating contrast of crisp ice and glowing warmth.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-71",
    "sku": "GR202600071",
    "name": "Rivaro",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Citrus / Woody",
    "description": "Rivaro inspired by Sospiro Vibrato",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/67_GAZRAN_RIVARO_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/67_GAZRAN_RIVARO_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/67_GAZRAN_RIVARO_PAGE_2_1254x1254.png",
    "websiteTitle": "Rivaro inspired by Sospiro Vibrato",
    "fullDescription": "Rivaro is inspired by Sospiro Vibrato, radiating bright Italian grapefruit and bergamot energized by sparkling fresh ginger.\n\nPowdery herbs, cedarwood, and velvety musk give the sparkling citrus opening lasting depth and effortless sophistication.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-72",
    "sku": "GR202600072",
    "name": "Shamrock",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Green / Woody",
    "description": "Shamrock inspired by Creed Green Irish Tweed",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/68_GAZRAN_SHAMROCK_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/68_GAZRAN_SHAMROCK_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/68_GAZRAN_SHAMROCK_PAGE_2_1254x1254.png",
    "websiteTitle": "Shamrock inspired by Creed Green Irish Tweed",
    "fullDescription": "Shamrock is inspired by Creed Green Irish Tweed, capturing crisp lemon verbena, crushed violet leaf, and fresh iris breeze.\n\nSmooth sandalwood and mineral ambergris anchor the green aromatic heart with timeless tailored poise.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-73",
    "sku": "GR202600073",
    "name": "Madelle",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Amber / Floral",
    "description": "Madelle inspired by Chanel Coco Mademoiselle Eau de Parfum",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/69_GAZRAN_MADELLE_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/69_GAZRAN_MADELLE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/69_GAZRAN_MADELLE_PAGE_2_1254x1254.png",
    "websiteTitle": "Madelle inspired by Chanel Coco Mademoiselle Eau de Parfum",
    "fullDescription": "Madelle is inspired by Chanel Coco Mademoiselle EDP, opening with radiant Sicilian orange and bergamot over luminous rose and jasmine.\n\nRefined patchouli, warm vanilla, and white musk create an effortlessly chic amber-floral signature.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-74",
    "sku": "GR202600074",
    "name": "Wolfline II",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Aromatic / Amber",
    "description": "Wolfline II inspired by Dior Sauvage Eau de Parfum",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/70_GAZRAN_WOLFLINE_II_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/70_GAZRAN_WOLFLINE_II_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/70_GAZRAN_WOLFLINE_II_PAGE_2_1254x1254.png",
    "websiteTitle": "Wolfline II inspired by Dior Sauvage Eau de Parfum",
    "fullDescription": "Wolfline II is inspired by Dior Sauvage EDP, pairing crisp bergamot and Sichuan pepper with aromatic lavender and warm star anise.\n\nVelvety ambroxan and vanilla spice round out the twilight-toned base with magnetic intensity.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-75",
    "sku": "GR202600075",
    "name": "Judgement",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Woody / Aromatic",
    "description": "Judgement inspired by Amouage Decision",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/71_GAZRAN_JUDGEMENT_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/71_GAZRAN_JUDGEMENT_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/71_GAZRAN_JUDGEMENT_PAGE_2_1254x1254.png",
    "websiteTitle": "Judgement inspired by Amouage Decision",
    "fullDescription": "Judgement is inspired by Amouage Decision, combining bright pink pepper and juniper berry with frankincense and aromatic resins.\n\nCedarwood, myrrh, and creamy vanilla build a meditative, crisp woody architecture.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-76",
    "sku": "GR202600076",
    "name": "Supremo",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Citrus / Woody",
    "description": "Supremo inspired by Creed Absolu Aventus",
    "price": 50,
    "prices": {
      "100ml": 50,
      "10ml": 12
    },
    "image": "/images/products/page-1/72_GAZRAN_SUPREMO_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/72_GAZRAN_SUPREMO_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/72_GAZRAN_SUPREMO_PAGE_2_1254x1254.png",
    "websiteTitle": "Supremo inspired by Creed Absolu Aventus",
    "fullDescription": "Supremo is inspired by Creed Absolu Aventus, highlighting crisp grapefruit, bergamot, and spiced ginger alongside blackcurrant richness.\n\nPatchouli, vetiver, and smoky woods deepen the base for a bold, refined statement.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-77",
    "sku": "GR202600077",
    "name": "African Breeze",
    "kicker": "Extrait de Parfum • 100ml / 10ml",
    "category": "inspired-edition",
    "comingSoon": false,
    "scentFamily": "Woody / Gourmand",
    "description": "African Breeze inspired by Byredo Bal d'Afrique Absolu",
    "price": 55,
    "prices": {
      "100ml": 55,
      "10ml": 12
    },
    "image": "/images/products/page-1/73_GAZRAN_AFRICAN_BREEZE_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/73_GAZRAN_AFRICAN_BREEZE_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/73_GAZRAN_AFRICAN_BREEZE_PAGE_2_1254x1254.png",
    "websiteTitle": "African Breeze inspired by Byredo Bal d'Afrique Absolu",
    "fullDescription": "African Breeze is inspired by Byredo Bal d'Afrique Absolu, pairing radiant bergamot and blackcurrant with warm praline, violet, and crisp vetiver.\n\nCreamy cedarwood and clean musk give the composition a sunlit woody-gourmand warmth.\n\nCrafted in extrait de parfum concentration, this fragrance is available in a 100 ml bottle and a 10 ml pocket size format.\n\nMaster Perfumer Imraan Ghazali"
  },
  {
    "id": "gz-cs-78",
    "name": "Megamind",
    "kicker": "Coming Soon",
    "category": "coming-soon",
    "comingSoon": true,
    "scentFamily": "Aquatic / Woody",
    "description": "Inspired by Orto Parisi Megamare",
    "price": 55,
    "prices": {
      "100ml": 55
    },
    "image": "/images/products/page-1/78_GAZRAN_MEGAMIND_PAGE_1_1254x1254.png",
    "hoverImage": "/images/products/page-3/78_GAZRAN_MEGAMIND_PAGE_3_1254x1254.png",
    "notesImage": "/images/products/page-2/78_GAZRAN_MEGAMIND_PAGE_2_1254x1254.png",
    "websiteTitle": null,
    "fullDescription": null
  }
];

export function normalizeVariantSize(size) {
  return String(size || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

export const products1 = rawProducts1.map((item) => {
  if (item.comingSoon || !item.prices) {
    return item;
  }

  const isWholeProductOos = Boolean(item.outOfStock || item.inStock === false);

  return {
    ...item,
    outOfStock: isWholeProductOos,
    inStock: !isWholeProductOos,
    stock: {
      "100ml": isWholeProductOos
        ? { inStock: false, outOfStock: true }
        : { inStock: true, outOfStock: false },
      ...(item.prices["10ml"] !== undefined
        ? { "10ml": { inStock: false, outOfStock: true } }
        : {}),
    },
  };
});

export function isProductOutOfStock(product) {
  if (!product) return false;
  if (product.comingSoon) return true;
  if (product.outOfStock || product.inStock === false) return true;

  if (product.stock) {
    const entries = Object.values(product.stock);
    if (
      entries.length > 0 &&
      entries.every((entry) => entry && (entry.outOfStock || entry.inStock === false))
    ) {
      return true;
    }
  }

  return false;
}

export function isVariantOutOfStock(product, size = "100ml") {
  const normalizedSize = normalizeVariantSize(size || "100ml");
  if (!product) {
    return normalizedSize === "10ml";
  }
  if (product.comingSoon || product.outOfStock || product.inStock === false) {
    return true;
  }

  const stockEntry = product.stock?.[normalizedSize] || product.stock?.[size];
  if (stockEntry) {
    return Boolean(stockEntry.outOfStock || stockEntry.inStock === false);
  }

  return normalizedSize === "10ml";
}

export function isCartItemOutOfStock(cartItem) {
  if (!cartItem) return false;
  const variant =
    cartItem.selectedSize || cartItem.variant || cartItem.size || "100ml";
  if (normalizeVariantSize(variant) === "10ml") return true;

  const matched = products1.find(
    (p) =>
      (cartItem.id && p.id === cartItem.id) ||
      (cartItem.name && p.name === cartItem.name)
  );
  return isVariantOutOfStock(matched, variant);
}
