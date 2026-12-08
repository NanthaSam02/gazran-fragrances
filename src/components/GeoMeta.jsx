import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_ORIGIN = "https://www.gazranfragrances.com";

const ROUTE_META = {
  "/": {
    title: "GAZRAN 1998 — Gazran Fragrances Singapore | Extrait de Parfum",
    description:
      "Gazran 1998 (Gazran Fragrances) — Family-owned Singapore fragrance house with 4 generations of heritage. Shop Own Creations, Inspired Edition, oud blends & gift sets in SGD ($10 SG delivery, free above SGD $150; free pickup).",
    robots: "index, follow",
  },
  "/shop": {
    title: "Shop All Fragrances (SGD) | GAZRAN 1998 Singapore",
    description:
      "Browse the Gazran 1998 Extrait de Parfum collection in SGD. Singapore delivery SGD $10 (free above SGD $150), International SGD $25 (free above SGD $250), or Free showroom pickup.",
    robots: "index, follow",
  },
  "/shop/own-creations": {
    title: "Own Creations (SGD) | GAZRAN 1998 Singapore",
    description:
      "Explore Gazran Fragrances Own Creations in SGD — Ivory Oud and Caramel Oud crafted exclusively by Gazran with Free showroom pickup or SGD delivery.",
    robots: "index, follow",
  },
  "/shop/inspired-edition": {
    title: "Inspired Edition Collection (SGD) | GAZRAN 1998 Singapore",
    description:
      "Shop Gazran 1998 Inspired Edition Extrait de Parfum fragrances in SGD — vibrant fresh, floral, woody, oud, and gourmand compositions.",
    robots: "index, follow",
  },
  "/shop/1998-reserve": {
    title: "1998 Reserve — Coming Soon | GAZRAN 1998 Singapore",
    description:
      "1998 Reserve is an upcoming exclusive fragrance collection from Gazran Fragrances in Singapore. Coming soon.",
    robots: "index, follow",
  },
  "/our-story": {
    title: "Our Story — Heritage & Craft | GAZRAN 1998 Singapore",
    description:
      "Discover four generations of perfumery heritage behind Gazran 1998 and visit our Singapore showroom at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628.",
    robots: "index, follow",
  },
  "/about": {
    title: "About Gazran Fragrances — Heritage & Craft | GAZRAN 1998 Singapore",
    description:
      "Discover four generations of perfumery heritage behind Gazran 1998 and visit our Singapore showroom at 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628.",
    robots: "index, follow",
  },
  "/contact": {
    title: "Contact Us | GAZRAN 1998 Singapore",
    description:
      "Get in touch with Gazran 1998 for fragrance inquiries, orders, or chat with us directly on WhatsApp (+65 96622429).",
    robots: "index, follow",
  },
  "/book-visit": {
    title: "Book Your Showroom Visit | GAZRAN 1998 Singapore",
    description:
      "Book a one-hour showroom consultation at Gazran Fragrances Singapore (1 Syed Alwi Rd, #03-01 Song Lin Building). Daily slots 10:00 AM – 9:00 PM SGT.",
    robots: "index, follow",
  },
  "/faq": {
    title: "Frequently Asked Questions | GAZRAN 1998 Singapore",
    description:
      "Find answers on Gazran 1998 fragrances, SGD shipping rates, free pickup, showroom bookings, and 24/7 WhatsApp Scent Advisor support at +65 96622429.",
    robots: "index, follow",
  },
  "/how-it-works": {
    title: "How It Works — Online Order & Pickup | GAZRAN 1998 Singapore",
    description:
      "Order Gazran 1998 fragrances in SGD with PayNow QR or Debit/Credit Card: SGD $10 Singapore delivery (free above SGD $150), SGD $25 international (free above SGD $250), or Free showroom pickup.",
    robots: "index, follow",
  },
  "/terms-and-conditions": {
    title: "Terms & Conditions | GAZRAN 1998 Singapore",
    description:
      "Read Gazran Fragrances terms and conditions covering online reservations, Free Singapore showroom pickup, delivery in SGD, returns, and craftsmanship.",
    robots: "index, follow",
  },
  "/privacy-policy": {
    title: "Privacy Policy | GAZRAN 1998 Singapore",
    description:
      "Read how Gazran Fragrances handles checkout contact information, local bag storage, and customer support for our Singapore boutique.",
    robots: "index, follow",
  },
  "/cart": {
    title: "Your Fragrance Bag | GAZRAN 1998 Singapore",
    description:
      "Review your selected Gazran 1998 fragrances in SGD with live Singapore delivery, international shipping, or Free boutique pickup estimates.",
    robots: "noindex, nofollow",
  },
  "/checkout": {
    title: "Checkout & Payment | GAZRAN 1998 Singapore",
    description:
      "Complete your Gazran Fragrances order in SGD with PayNow QR or Debit/Credit Card, Singapore delivery (SGD $10, free above SGD $150), International delivery (SGD $25, free above SGD $250), or Free showroom pickup.",
    robots: "noindex, nofollow",
  },
  "/order-placed": {
    title: "Order Placed | GAZRAN 1998 Singapore",
    description:
      "Order confirmation for your Gazran 1998 fragrance purchase via HitPay Singapore.",
    robots: "noindex, nofollow",
  },
};

function upsertMetaTag(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute("name", name);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertCanonicalLink(href) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export default function GeoMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath =
      pathname.length > 1 && pathname.endsWith("/")
        ? pathname.slice(0, -1)
        : pathname;

    const meta = ROUTE_META[normalizedPath] || ROUTE_META["/"];
    const canonicalPath = ROUTE_META[normalizedPath] ? normalizedPath : "/";

    document.title = meta.title;
    upsertMetaTag("description", meta.description);
    upsertMetaTag("robots", meta.robots);
    upsertCanonicalLink(`${SITE_ORIGIN}${canonicalPath}`);
  }, [pathname]);

  return null;
}
