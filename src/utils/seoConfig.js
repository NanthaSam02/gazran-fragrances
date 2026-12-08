import { products1, getProductSlug } from "../data/products1";

export const SITE_URL = "https://www.gazranfragrances.com";

export const SEO_AUTHOR = "Plot Creative";
export const SEO_PUBLISHER = "Plot Creative";
export const SEO_DATE_PUBLISHED = "2026-12-05";
export const SEO_DATE_MODIFIED = "2026-12-05";
export const SEO_ARTICLE_TIME = "2026-12-05T00:00:00+08:00";

export const SEO_ROUTES = {
  "/": {
    title: "GAZRAN 1998 — Gazran Fragrances Singapore | Extrait de Parfum",
    description:
      "Gazran 1998 (Gazran Fragrances) — Family-owned Singapore fragrance house with 4 generations of heritage. Shop Own Creations, Inspired Edition, oud blends & gift sets in SGD ($10 SG delivery, free above SGD $150; free pickup).",
    keywords:
      "Gazran 1998, Gazran Fragrances, luxury perfumes Singapore, extrait de parfum, oud fragrances, own creations",
    robots: "index, follow",
  },
  "/shop": {
    title: "Shop All Fragrances (SGD) | GAZRAN 1998 Singapore",
    description:
      "Browse the Gazran 1998 Extrait de Parfum collection in SGD. Singapore delivery SGD $10 (free above SGD $150), International SGD $25 (free above SGD $250), or Free showroom pickup.",
    keywords:
      "buy luxury perfume Singapore, Gazran shop, Own Creations, Inspired Edition, extrait de parfum, 100ml perfume",
    robots: "index, follow",
  },
  "/shop/own-creations": {
    title: "Own Creations (SGD) | GAZRAN 1998 Singapore",
    description:
      "Explore Gazran Fragrances Own Creations in SGD — Ivory Oud and Caramel Oud crafted exclusively by Gazran with Free showroom pickup or SGD delivery.",
    keywords:
      "Gazran Own Creations, Ivory Oud, Caramel Oud, original luxury perfume Singapore",
    robots: "index, follow",
  },
  "/shop/inspired-edition": {
    title: "Inspired Edition Collection (SGD) | GAZRAN 1998 Singapore",
    description:
      "Shop Gazran 1998 Inspired Edition Extrait de Parfum fragrances in SGD — vibrant fresh, floral, woody, oud, and gourmand compositions.",
    keywords:
      "Gazran Inspired Edition, inspired luxury perfume Singapore, extrait de parfum SGD",
    robots: "index, follow",
  },
  "/shop/1998-reserve": {
    title: "1998 Reserve — Coming Soon | GAZRAN 1998 Singapore",
    description:
      "1998 Reserve is an upcoming exclusive fragrance collection from Gazran Fragrances in Singapore. Coming soon.",
    keywords: "1998 Reserve, Gazran Reserve collection, luxury oud Singapore",
    robots: "index, follow",
  },
  "/our-story": {
    title: "Our Story — Heritage & Craft | GAZRAN 1998 Singapore",
    description:
      "Discover four generations of perfumery heritage behind Gazran 1998 and visit our Singapore showroom at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628.",
    keywords:
      "Gazran 1998 Our Story, perfume heritage Singapore, Song Lin Building showroom, artisan perfumery",
    robots: "index, follow",
  },
  "/about": {
    title: "About Gazran Fragrances — Heritage & Craft | GAZRAN 1998 Singapore",
    description:
      "Discover four generations of perfumery heritage behind Gazran 1998 and visit our Singapore showroom at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628.",
    keywords:
      "About Gazran 1998, perfume heritage Singapore, Song Lin Building showroom, artisan perfumery",
    robots: "index, follow",
  },
  "/book-visit": {
    title: "Book Your Showroom Visit | GAZRAN 1998 Singapore",
    description:
      "Book a one-hour showroom consultation at Gazran Fragrances Singapore (1 Syed Alwi Rd, #03-01 Song Lin Building). Daily slots 10:00 AM – 9:00 PM SGT.",
    keywords:
      "Gazran showroom visit, book appointment Singapore perfume boutique, Song Lin Building fragrance",
    robots: "index, follow",
  },
  "/faq": {
    title: "Frequently Asked Questions | GAZRAN 1998 Singapore",
    description:
      "Find answers on Gazran 1998 fragrances, SGD shipping rates, free pickup, showroom bookings, and 24/7 WhatsApp Scent Advisor support at +65 96622429.",
    keywords:
      "Gazran FAQ, Singapore fragrance shipping SGD, showroom pickup questions",
    robots: "index, follow",
  },
  "/how-it-works": {
    title: "How It Works — Online Order & Pickup | GAZRAN 1998 Singapore",
    description:
      "Order Gazran 1998 fragrances in SGD with PayNow QR or Debit/Credit Card: SGD $10 Singapore delivery (free above SGD $150), SGD $25 international (free above SGD $250), or Free showroom pickup.",
    keywords:
      "how to order Gazran Fragrances, PayNow QR perfume Singapore, HitPay card checkout",
    robots: "index, follow",
  },
  "/terms-and-conditions": {
    title: "Terms & Conditions | GAZRAN 1998 Singapore",
    description:
      "Read Gazran Fragrances terms and conditions covering online reservations, Free Singapore showroom pickup, delivery in SGD, returns, and craftsmanship.",
    keywords: "Gazran Fragrances terms and conditions, Singapore order policy",
    robots: "index, follow",
  },
  "/privacy-policy": {
    title: "Privacy Policy | GAZRAN 1998 Singapore",
    description:
      "Read how Gazran Fragrances handles checkout contact information, local bag storage, and customer support for our Singapore boutique.",
    keywords: "Gazran Fragrances privacy policy, customer data protection",
    robots: "index, follow",
  },
  "/contact": {
    title: "Contact & Boutique Location | GAZRAN 1998 Singapore",
    description:
      "Get in touch with Gazran 1998 for fragrance inquiries, orders, or visit our boutique at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628.",
    keywords:
      "Gazran contact, Singapore perfume store address, Gazran customer support",
    robots: "index, follow",
  },
  "/cart": {
    title: "Your Fragrance Bag | GAZRAN 1998 Singapore",
    description:
      "Review your selected Gazran 1998 fragrances in SGD with live Singapore delivery, international shipping, or Free boutique pickup estimates.",
    keywords: "Gazran shopping cart, fragrance bag SGD",
    robots: "noindex, nofollow",
  },
  "/checkout": {
    title: "Checkout & Payment | GAZRAN 1998 Singapore",
    description:
      "Complete your Gazran Fragrances order in SGD with PayNow QR or Debit/Credit Card, Singapore delivery (SGD $10, free above SGD $150), International delivery (SGD $25, free above SGD $250), or Free showroom pickup.",
    keywords: "Gazran checkout, PayNow QR, HitPay card payment, order fragrances SGD",
    robots: "noindex, nofollow",
  },
  "/order-placed": {
    title: "Order Placed | GAZRAN 1998 Singapore",
    description:
      "Order confirmation for your Gazran 1998 fragrance purchase via HitPay Singapore.",
    keywords: "Gazran order confirmation, Gazran invoice, order placed Singapore",
    robots: "noindex, nofollow",
  },
};

export function getDynamicProductSeo(pathname) {
  if (!pathname.startsWith("/product/")) return null;
  const rawSlug = pathname.replace("/product/", "").split("/")[0].trim();
  const matchedProduct = products1.find(
    (item) => getProductSlug(item) === rawSlug
  );

  if (matchedProduct) {
    const scentNote = matchedProduct.scentFamily
      ? ` (${matchedProduct.scentFamily})`
      : "";
    return {
      title: `${matchedProduct.name} Extrait de Parfum | GAZRAN 1998 Singapore`,
      description: `${
        matchedProduct.websiteTitle ||
        matchedProduct.description ||
        matchedProduct.name
      }${scentNote} — Available in 100ml and 10ml Extrait de Parfum in SGD from Gazran Fragrances Singapore.`,
      keywords: `${matchedProduct.name}, ${
        matchedProduct.scentFamily || "Extrait de Parfum"
      }, Gazran 1998, luxury perfume Singapore`,
      robots: matchedProduct.comingSoon ? "noindex, follow" : "index, follow",
    };
  }

  const slug = rawSlug.replace(/-/g, " ").trim();
  const readableName = slug
    ? slug.replace(/\b\w/g, (c) => c.toUpperCase())
    : "Signature Fragrance";

  return {
    title: `${readableName} Extrait de Parfum | GAZRAN 1998 Singapore`,
    description: `Explore ${readableName} by Gazran 1998. Rich luxury extrait de parfum available in SGD for Singapore delivery, overseas shipping, or Free boutique pickup.`,
    keywords: `${readableName}, Gazran ${readableName}, luxury extrait de parfum`,
    robots: "index, follow",
  };
}
