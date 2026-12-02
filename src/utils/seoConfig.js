// உன் live domain வந்ததும் இங்க மட்டும் change பண்ணினா போதும்
export const SITE_URL = "https://gazranfragrances.com";

export const SEO_ROUTES = {
  "/": {
    title: "Gazran 1998 | Luxury Extrait de Parfum & Artisan Fragrances",
    description:
      "Discover Gazran 1998 luxury extrait de parfum collections crafted for lasting elegance. Explore signature scents, boutique pickup in Singapore, and worldwide delivery.",
    keywords:
      "Gazran 1998, luxury perfumes, extrait de parfum, Singapore boutique fragrance, artisan perfumes, oud fragrances",
    robots: "index, follow",
  },
  "/shop": {
    title: "Shop Fragrances | Gazran 1998 Luxury Perfume Collection",
    description:
      "Browse all Gazran 1998 perfumes across Own Creations and Inspired Edition collections. Available in 100ml Extrait de Parfum with Singapore and overseas delivery.",
    keywords:
      "buy luxury perfume, Gazran shop, oud reserve perfume, fresh woody extrait de parfum, 100ml perfume",
    robots: "index, follow",
  },
  "/about": {
    title: "About Gazran 1998 | Our Craft, Heritage & Boutique",
    description:
      "Learn the story behind Gazran 1998, our fragrance craftsmanship, and visit our Singapore boutique at Song Lin Building.",
    keywords:
      "About Gazran 1998, perfume heritage, Singapore fragrance boutique, artisan perfumery",
    robots: "index, follow",
  },
  "/book-visit": {
    title: "Book Your Showroom Visit | Gazran 1998 Singapore",
    description:
      "Choose a date and one-hour SGT time slot to visit the Gazran Fragrances showroom in Singapore at 1 Syed Alwi Rd, #03-01 Song Lin Building.",
    keywords:
      "Gazran showroom visit, book appointment Singapore perfume boutique, Gazran 1998 booking",
    robots: "index, follow",
  },
  "/contact": {
    title: "Contact & Boutique Location | Gazran 1998",
    description:
      "Get in touch with Gazran 1998 for fragrance inquiries, orders, or visit our boutique at 1 Syed Alwi Rd, Song Lin Building, Singapore.",
    keywords:
      "Gazran contact, Singapore perfume store address, Gazran customer support",
    robots: "index, follow",
  },
  "/cart": {
    title: "Shopping Bag | Gazran 1998",
    description: "Review your selected Gazran 1998 fragrances before checkout.",
    keywords: "Gazran shopping cart, fragrance bag",
    robots: "noindex, nofollow",
  },
  "/checkout": {
    title: "Checkout & Payment | Gazran 1998",
    description:
      "Complete your Gazran 1998 fragrance order with Singapore delivery, overseas shipping, or boutique pickup.",
    keywords: "Gazran checkout, order fragrances",
    robots: "noindex, nofollow",
  },
};

// Product detail pages (/product/puretta மாதிரி dynamic routes இருந்தா)
export function getDynamicProductSeo(pathname) {
  if (!pathname.startsWith("/product/")) return null;
  const slug = pathname.replace("/product/", "").replace(/-/g, " ").trim();
  const readableName = slug
    ? slug.replace(/\b\w/g, (c) => c.toUpperCase())
    : "Signature Fragrance";

  return {
    title: `${readableName} Extrait de Parfum | Gazran 1998`,
    description: `Explore ${readableName} by Gazran 1998. Rich luxury extrait de parfum available for Singapore delivery, overseas shipping, or boutique pickup.`,
    keywords: `${readableName}, Gazran ${readableName}, luxury extrait de parfum`,
    robots: "index, follow",
  };
}