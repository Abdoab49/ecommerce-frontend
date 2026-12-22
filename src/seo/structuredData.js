import {
  LOGO_URL,
  SITE_LANGUAGE,
  SITE_NAME,
  SITE_URL,
} from "./siteConfig";

export const ORGANIZATION_ID =
  `${SITE_URL}/#organization`;

export const WEBSITE_ID =
  `${SITE_URL}/#website`;

export function getOrganizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: LOGO_URL,
      width: 512,
      height: 512,
    },
  };
}

export function getWebsiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    inLanguage: SITE_LANGUAGE,
    publisher: {
      "@id": ORGANIZATION_ID,
    },
  };
}

export function getBreadcrumbSchema(id, items) {
  return {
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getWebPageSchema({
  type = "WebPage",
  canonical,
  title,
  description,
  image,
  breadcrumbId,
  mainEntityId,
}) {
  const schema = {
    "@type": type,
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: SITE_LANGUAGE,
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    about: {
      "@id": ORGANIZATION_ID,
    },
  };

  if (image) {
    schema.primaryImageOfPage = {
      "@type": "ImageObject",
      url: image,
    };
  }

  if (breadcrumbId) {
    schema.breadcrumb = {
      "@id": breadcrumbId,
    };
  }

  if (mainEntityId) {
    schema.mainEntity = {
      "@id": mainEntityId,
    };
  }

  return schema;
}

export function getGraph(nodes) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes.filter(Boolean),
  };
}