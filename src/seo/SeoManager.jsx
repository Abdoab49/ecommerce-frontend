import React from "react";
import { matchPath, useLocation } from "react-router-dom";
import Seo from "./Seo";
import { SEO_ROUTES } from "./seoRoutes";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  DEFAULT_TITLE,
  toCanonicalUrl,
} from "./siteConfig";
import {
  getBreadcrumbSchema,
  getGraph,
  getOrganizationSchema,
  getWebPageSchema,
  getWebsiteSchema,
} from "./structuredData";

const PRODUCT_ROUTE = "/product/:productId";

const INDEX_ROBOTS =
  "index, follow, max-image-preview:large";

const NOINDEX_ROBOTS =
  "noindex, nofollow";

function normalizePathname(pathname) {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "");
}

function buildPageJsonLd(route, canonical) {
  const homeUrl = toCanonicalUrl("/");
  const breadcrumbId = `${canonical}#breadcrumb`;

  const breadcrumbItems = [
    {
      name: "Home",
      url: homeUrl,
    },
  ];

  if (canonical !== homeUrl) {
    breadcrumbItems.push({
      name: route.breadcrumb || route.title,
      url: canonical,
    });
  }

  const breadcrumb = getBreadcrumbSchema(
    breadcrumbId,
    breadcrumbItems
  );

  const page = getWebPageSchema({
    type: route.schemaType || "WebPage",
    canonical,
    title: route.title,
    description: route.description,
    image: DEFAULT_IMAGE,
    breadcrumbId,
  });

  return getGraph([
    getOrganizationSchema(),
    getWebsiteSchema(),
    page,
    breadcrumb,
  ]);
}

export default function SeoManager() {
  const location = useLocation();
  const pathname = normalizePathname(location.pathname);

  // صفحة المنتج كتستعمل ProductSeo بوحدها
  const isProductRoute = matchPath(
    {
      path: PRODUCT_ROUTE,
      end: true,
    },
    pathname
  );

  if (isProductRoute) {
    return null;
  }

  const route = SEO_ROUTES.find((item) =>
    matchPath(
      {
        path: item.path,
        end: true,
      },
      pathname
    )
  );

  if (!route) {
    return (
      <Seo
        title={`Page Not Found | ${DEFAULT_TITLE}`}
        description={DEFAULT_DESCRIPTION}
        canonical={null}
        image={DEFAULT_IMAGE}
        robots={NOINDEX_ROBOTS}
      />
    );
  }

  const isIndexable = route.index !== false;

  const canonical = isIndexable
    ? toCanonicalUrl(route.canonicalPath || pathname)
    : null;

  const robots =
    route.robots ||
    (isIndexable ? INDEX_ROBOTS : NOINDEX_ROBOTS);

  const jsonLd = isIndexable
    ? buildPageJsonLd(route, canonical)
    : null;

  return (
    <Seo
      title={route.title || DEFAULT_TITLE}
      description={route.description || DEFAULT_DESCRIPTION}
      canonical={canonical}
      image={DEFAULT_IMAGE}
      imageAlt={route.title || DEFAULT_TITLE}
      robots={robots}
      ogType="website"
      jsonLd={jsonLd}
    />
  );
}