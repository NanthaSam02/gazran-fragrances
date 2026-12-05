import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  SITE_URL,
  SEO_AUTHOR,
  SEO_PUBLISHER,
  SEO_DATE_PUBLISHED,
  SEO_DATE_MODIFIED,
  SEO_ARTICLE_TIME,
  SEO_ROUTES,
  getDynamicProductSeo,
} from "../utils/seoConfig";

function upsertMetaTag(attrName, attrValue, content, extraAttrs = {}) {
  if (!content) return;
  let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
  Object.entries(extraAttrs).forEach(([k, v]) => {
    tag.setAttribute(k, v);
  });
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

function upsertJsonLdScript(id, payload) {
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath =
      pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

    const matchedDynamic = getDynamicProductSeo(cleanPath);
    const seo =
      SEO_ROUTES[cleanPath] || matchedDynamic || SEO_ROUTES["/"];

    const resolvedPath =
      SEO_ROUTES[cleanPath] || matchedDynamic ? cleanPath : "/";
    const canonicalUrl = `${SITE_URL}${resolvedPath === "/" ? "/" : resolvedPath}`;

    document.title = seo.title;
    upsertMetaTag("name", "description", seo.description);
    upsertMetaTag("name", "keywords", seo.keywords);
    upsertMetaTag("name", "robots", seo.robots || "index, follow");

    // Author, Publisher & Date metadata (Standard, Dublin Core & Open Graph Article)
    upsertMetaTag("name", "author", SEO_AUTHOR);
    upsertMetaTag("name", "publisher", SEO_PUBLISHER);
    upsertMetaTag("name", "DC.creator", SEO_AUTHOR);
    upsertMetaTag("name", "DC.publisher", SEO_PUBLISHER);
    upsertMetaTag("name", "date", SEO_DATE_PUBLISHED, {
      scheme: "YYYY-MM-DD",
    });

    upsertMetaTag("property", "article:publisher", SEO_PUBLISHER);
    upsertMetaTag("property", "article:author", SEO_AUTHOR);
    upsertMetaTag("property", "article:published_time", SEO_ARTICLE_TIME);
    upsertMetaTag("property", "article:modified_time", SEO_ARTICLE_TIME);

    upsertMetaTag("property", "og:title", seo.title);
    upsertMetaTag("property", "og:description", seo.description);
    upsertMetaTag("property", "og:url", canonicalUrl);

    upsertCanonicalLink(canonicalUrl);

    upsertJsonLdScript("gz-website-jsonld", {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "GAZRAN 1998 — Gazran Fragrances",
      url: `${SITE_URL}/`,
      author: {
        "@type": "Organization",
        name: SEO_AUTHOR,
      },
      publisher: {
        "@type": "Organization",
        name: SEO_PUBLISHER,
      },
      datePublished: SEO_DATE_PUBLISHED,
      dateModified: SEO_DATE_MODIFIED,
    });

    upsertJsonLdScript("gz-webpage-jsonld", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: seo.title,
      description: seo.description,
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      author: {
        "@type": "Organization",
        name: SEO_AUTHOR,
      },
      publisher: {
        "@type": "Organization",
        name: SEO_PUBLISHER,
      },
      datePublished: SEO_DATE_PUBLISHED,
      dateModified: SEO_DATE_MODIFIED,
    });
  }, [pathname]);

  return null;
}