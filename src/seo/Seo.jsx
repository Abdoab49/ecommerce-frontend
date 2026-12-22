import React, { useEffect } from "react";
import {
  SITE_LANGUAGE,
  SITE_LOCALE,
  SITE_NAME,
} from "./siteConfig";

const JSON_LD_ID = "lanada-seo-jsonld";

function setMeta(attribute, key, content) {
  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector(selector);

  if (
    content === undefined ||
    content === null ||
    content === ""
  ) {
    if (element) {
      element.remove();
    }

    return;
  }

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", String(content));
}

function setCanonical(href) {
  let link = document.head.querySelector(
    'link[rel="canonical"]'
  );

  if (!href) {
    if (link) {
      link.remove();
    }

    return;
  }

  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }

  link.href = href;
}

function setJsonLd(serializedData) {
  let script = document.getElementById(JSON_LD_ID);

  if (!serializedData) {
    if (script) {
      script.remove();
    }

    return;
  }

  if (!script) {
    script = document.createElement("script");
    script.id = JSON_LD_ID;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }

  script.textContent = serializedData.replace(/</g, "\\u003c");
}

export default function Seo({
  title,
  description,
  canonical = null,
  image = "",
  imageAlt = "",
  robots = "index, follow, max-image-preview:large",
  ogType = "website",
  jsonLd = null,
  price = null,
  currency = null,
  language = SITE_LANGUAGE,
}) {
  let jsonLdContent = "";

  if (jsonLd) {
    try {
      jsonLdContent = JSON.stringify(jsonLd);
    } catch (error) {
      console.error("SEO structured data error:", error);
    }
  }

  useEffect(() => {
    if (typeof document === "undefined" || !title) {
      return;
    }

    document.title = title;
    document.documentElement.lang = language || SITE_LANGUAGE;

    setMeta("name", "description", description);
    setMeta("name", "robots", robots);
    setMeta("name", "googlebot", robots);
    setMeta("name", "author", SITE_NAME);

    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:locale", SITE_LOCALE);
    setMeta("property", "og:type", ogType);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:image", image);
    setMeta("property", "og:image:secure_url", image);
    setMeta("property", "og:image:alt", imageAlt || title);

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);
    setMeta("name", "twitter:image:alt", imageAlt || title);

    setMeta("property", "product:price:amount", price);
    setMeta("property", "product:price:currency", currency);

    setCanonical(canonical);
    setJsonLd(jsonLdContent);
  }, [
    title,
    description,
    canonical,
    image,
    imageAlt,
    robots,
    ogType,
    price,
    currency,
    language,
    jsonLdContent,
  ]);

  return null;
}