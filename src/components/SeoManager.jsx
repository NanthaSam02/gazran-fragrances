import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  SITE_URL,
  SEO_ROUTES,
  getDynamicProductSeo,
} from "../utils/seoConfig";

function upsertMetaTag(name, content) {
  if (!content) return;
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

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath =
      pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

    const seo =
      SEO_ROUTES[cleanPath] ||
      getDynamicProductSeo(cleanPath) ||
      SEO_ROUTES["/shop"];

    document.title = seo.title;
    upsertMetaTag("description", seo.description);
    upsertMetaTag("keywords", seo.keywords);
    upsertMetaTag("robots", seo.robots || "index, follow");

    // Canonical URL எப்போதும் clean path-ஓட (query params இல்லாம) set ஆகும்
    const canonicalUrl = `${SITE_URL}${cleanPath === "/" ? "" : cleanPath}`;
    upsertCanonicalLink(canonicalUrl);
  }, [pathname]);

  return null;
}