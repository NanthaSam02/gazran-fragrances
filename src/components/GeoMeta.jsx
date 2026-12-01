import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_ORIGIN = "https://www.gazranfragrances.com";

const ROUTE_META = {
  "/": {
    title: "GAZRAN 1998 — Gazran Fragrances Singapore | Extrait de Parfum",
    description:
      "Gazran Fragrances (Gazran 1998) in Singapore offers small-batch Extrait de Parfum across fresh, floral, fruity, woody, oud, and gourmand scents priced in SGD.",
    robots: "index, follow",
  },
  "/shop": {
    title: "Shop All Fragrances (SGD) | GAZRAN 1998 Singapore",
    description:
      "Browse the Gazran 1998 Extrait de Parfum collection in SGD. Explore oud, woody, fresh, floral, and signature 100ml blends with Singapore pickup or delivery.",
    robots: "index, follow",
  },
  "/shop/oud": {
    title: "Oud & Reserve Collection (SGD) | GAZRAN 1998 Singapore",
    description:
      "Shop Gazran 1998 Oud & Reserve Extrait de Parfum fragrances in SGD — aged oud, golden amber, and rich woody scents from our Singapore atelier.",
    robots: "index, follow",
  },
  "/shop/fresh": {
    title: "Fresh & Woody Collection (SGD) | GAZRAN 1998 Singapore",
    description:
      "Shop Gazran 1998 Fresh & Woody Extrait de Parfum fragrances in SGD — vibrant citrus, aquatic, floral, and clean woody compositions.",
    robots: "index, follow",
  },
  "/about": {
    title: "About Gazran Fragrances — Heritage & Craft | GAZRAN 1998 Singapore",
    description:
      "Discover the heritage behind Gazran Fragrances (Gazran 1998), small-batch maceration, and our Singapore showroom at 1 Syed Alwi Rd, #03-01 Song Lin Building.",
    robots: "index, follow",
  },
  "/faq": {
    title: "Frequently Asked Questions | GAZRAN 1998 Singapore",
    description:
      "Find answers on Gazran 1998 Extrait de Parfum longevity, sampling scents at our Singapore boutique, online ordering in SGD, and customer support.",
    robots: "index, follow",
  },
  "/how-it-works": {
    title: "How It Works — Online Order & Pickup | GAZRAN 1998 Singapore",
    description:
      "Learn how to explore Gazran 1998 fragrances, add 100ml extraits to your bag, check out in SGD, and choose Singapore boutique pickup or delivery.",
    robots: "index, follow",
  },
  "/terms-and-conditions": {
    title: "Terms & Conditions | GAZRAN 1998 Singapore",
    description:
      "Read Gazran Fragrances terms and conditions covering online reservations, Singapore boutique pickup, delivery, returns, and small-batch craftsmanship.",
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
      "Review your selected Gazran 1998 Extrait de Parfum bottles and quantities in SGD before proceeding to checkout.",
    robots: "noindex, nofollow",
  },
  "/checkout": {
    title: "Checkout & Payment | GAZRAN 1998 Singapore",
    description:
      "Complete your Gazran Fragrances reservation in SGD with Singapore delivery, overseas shipping, or complimentary boutique pickup in Singapore.",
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
