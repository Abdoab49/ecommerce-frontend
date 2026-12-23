import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import Seo from "./Seo";
import {
  DEFAULT_CURRENCY,
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  PRODUCT_ASSET_BASE_URL,
  SITE_URL,
  toAbsoluteUrl,
  toCanonicalUrl,
} from "./siteConfig";
import {
  getBreadcrumbSchema,
  getGraph,
  getOrganizationSchema,
  getWebPageSchema,
  getWebsiteSchema,
} from "./structuredData";

const AVAILABILITY_MAP = {
  instock: "https://schema.org/InStock",
  available: "https://schema.org/InStock",
  outofstock: "https://schema.org/OutOfStock",
  unavailable: "https://schema.org/OutOfStock",
  soldout: "https://schema.org/OutOfStock",
  preorder: "https://schema.org/PreOrder",
  backorder: "https://schema.org/BackOrder",
  limitedavailability: "https://schema.org/LimitedAvailability",
  discontinued: "https://schema.org/Discontinued",
};

const CONDITION_MAP = {
  new: "https://schema.org/NewCondition",
  refurbished: "https://schema.org/RefurbishedCondition",
  used: "https://schema.org/UsedCondition",
  damaged: "https://schema.org/DamagedCondition",
};

function cleanText(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function firstText(...values) {
  for (const value of values) {
    const text = cleanText(value);

    if (text) {
      return text;
    }
  }

  return "";
}

function firstIdentifier(...values) {
  return values.find(
    (value) =>
      (typeof value === "string" && value.trim()) ||
      (typeof value === "number" && Number.isFinite(value))
  );
}

function parseNumber(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value !== "string") {
    return null;
  }

  let normalized = value.trim().replace(/\s/g, "");

  if (!normalized) {
    return null;
  }

  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(normalized)) {
    normalized = normalized.replace(/,/g, "");
  } else {
    normalized = normalized.replace(",", ".");
  }

  normalized = normalized.replace(/[^\d.-]/g, "");

  const number = Number(normalized);

  return Number.isFinite(number) ? number : null;
}

function getProductPrice(product) {
  const candidates = [
    product.sale_price,
    product.salePrice,
    product.discounted_price,
    product.discountedPrice,
    product.new_price,
    product.newPrice,
    product.current_price,
    product.currentPrice,
    product.price,
  ];

  for (const candidate of candidates) {
    const price = parseNumber(candidate);

    if (price !== null && price > 0) {
      return price;
    }
  }

  return null;
}

function truncate(value, maxLength) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function collectImageCandidates(value, output = []) {
  if (!value) {
    return output;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => {
      collectImageCandidates(item, output);
    });

    return output;
  }

  if (typeof value === "string") {
    output.push(value);
    return output;
  }

  if (typeof value === "object") {
    const imageValue = value.url || value.src || value.path;

    if (typeof imageValue === "string") {
      output.push(imageValue);
    }
  }

  return output;
}

function resolveProductImage(value) {
  if (typeof value !== "string") {
    return "";
  }

  const cleanValue = value.trim();

  if (
    !cleanValue ||
    /^(data:|blob:|javascript:)/i.test(cleanValue)
  ) {
    return "";
  }

  if (/^https?:\/\//i.test(cleanValue)) {
    return toAbsoluteUrl(cleanValue);
  }

  // الصور المحلية الموجودة فـ public ديال الواجهة
  if (
    /^\/?assets\//i.test(cleanValue) ||
    /^\/?static\//i.test(cleanValue)
  ) {
    return toAbsoluteUrl(cleanValue, SITE_URL);
  }

  // باقي الصور النسبية كنعتابروها جاية من backend
  return toAbsoluteUrl(cleanValue, PRODUCT_ASSET_BASE_URL);
}

function getProductImages(product) {
  const candidates = [];

  collectImageCandidates(product.images, candidates);
  collectImageCandidates(product.image, candidates);
  collectImageCandidates(product.img, candidates);
  collectImageCandidates(product.src, candidates);
  collectImageCandidates(product.thumbnail, candidates);

  return [
    ...new Set(
      candidates
        .map(resolveProductImage)
        .filter(Boolean)
    ),
  ];
}

function getBrandName(product) {
  if (typeof product.brand === "string") {
    return cleanText(product.brand);
  }

  if (product.brand && typeof product.brand === "object") {
    return cleanText(product.brand.name);
  }

  if (typeof product.company === "string") {
    return cleanText(product.company);
  }

  if (typeof product.manufacturer === "string") {
    return cleanText(product.manufacturer);
  }

  return "";
}

function getCategoryName(product) {
  if (typeof product.category === "string") {
    return cleanText(product.category);
  }

  if (
    product.category &&
    typeof product.category === "object"
  ) {
    return cleanText(product.category.name);
  }

  return "";
}

function getAvailability(product) {
  const stockText =
    typeof product.stock === "string"
      ? product.stock
      : "";

  const rawAvailability = firstText(
    product.availability,
    product.stockStatus,
    product.stock_status,
    stockText
  );

  const availabilityKey = rawAvailability
    .toLowerCase()
    .replace(/[\s_-]/g, "");

  if (AVAILABILITY_MAP[availabilityKey]) {
    return AVAILABILITY_MAP[availabilityKey];
  }

  const booleanValues = [
    product.inStock,
    product.available,
    product.isAvailable,
  ];

  for (const value of booleanValues) {
    if (typeof value === "boolean") {
      return value
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock";
    }

    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();

      if (["true", "yes", "1"].includes(normalized)) {
        return "https://schema.org/InStock";
      }

      if (["false", "no", "0"].includes(normalized)) {
        return "https://schema.org/OutOfStock";
      }
    }
  }

  const stockValues = [
    product.stock,
    product.quantity,
    product.countInStock,
  ];

  for (const value of stockValues) {
    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      continue;
    }

    const stock = parseNumber(value);

    if (stock !== null) {
      return stock > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock";
    }
  }

  // Ma kanekhmnouch disponibilité dyal produit ila ma kaynach f data.
  return "";
}

function getProductCondition(product) {
  const condition = firstText(product.condition)
    .toLowerCase()
    .replace(/[\s_-]/g, "");

  return CONDITION_MAP[condition] || "";
}

function isProductIndexable(product, name, id) {
  if (!product || !name || id === undefined || id === null) {
    return false;
  }

  const status = cleanText(product.status).toLowerCase();

  return !(
    product.noindex === true ||
    product.indexable === false ||
    product.hidden === true ||
    product.isActive === false ||
    product.active === false ||
    product.published === false ||
    product.seo?.noindex === true ||
    ["draft", "inactive", "archived"].includes(status)
  );
}

function buildProductSeo({
  product,
  productId,
  loading,
  notFound,
}) {
  if (loading) {
    return {
      title: "Loading Product | LANADA",
      description: DEFAULT_DESCRIPTION,
      canonical: null,
      image: DEFAULT_IMAGE,
      robots: "noindex, nofollow",
      ogType: "website",
      jsonLd: null,
    };
  }

  if (!product || notFound) {
    return {
      title: "Product Not Found | LANADA",
      description: DEFAULT_DESCRIPTION,
      canonical: null,
      image: DEFAULT_IMAGE,
      robots: "noindex, nofollow",
      ogType: "website",
      jsonLd: null,
    };
  }

  const resolvedId =
    product.id ??
    product._id ??
    product.productId ??
    productId;

  const name = firstText(
    product.name,
    product.title,
    product.productName,
    product.product_name
  );

  const description = firstText(
    product.description,
    product.shortDescription,
    product.details
  );

  const price = getProductPrice(product);
  const images = getProductImages(product);

  const rawCurrency = firstText(
    product.currency,
    product.priceCurrency
  );

  const currency = /^[a-z]{3}$/i.test(rawCurrency)
    ? rawCurrency.toUpperCase()
    : DEFAULT_CURRENCY;

  const indexable = isProductIndexable(
    product,
    name,
    resolvedId
  );

  const canonical = indexable
    ? toCanonicalUrl(
        `/product/${encodeURIComponent(String(resolvedId))}`
      )
    : null;

  const title = name
    ? `${truncate(name, 55)} | LANADA`
    : "Product | LANADA";

  const descriptionParts = [];

  if (name) {
    descriptionParts.push(`Shop ${name} at LANADA.`);
  }

  if (description) {
    descriptionParts.push(description);
  }

  if (price !== null && price > 0) {
    descriptionParts.push(`${price} ${currency}.`);
  }

  const metaDescription = truncate(
    descriptionParts.join(" ") || DEFAULT_DESCRIPTION,
    160
  );

  const image = images[0] || DEFAULT_IMAGE;
  const brandName = getBrandName(product);
  const categoryName = getCategoryName(product);

  const breadcrumbId = canonical
    ? `${canonical}#breadcrumb`
    : null;

  const breadcrumb = indexable
    ? getBreadcrumbSchema(breadcrumbId, [
        {
          name: "Home",
          url: toCanonicalUrl("/"),
        },
        {
          name: name || "Product",
          url: canonical,
        },
      ])
    : null;

  let productSchema = null;

  // Product Schema katحتاج ma3loumat s7i7a: smiya, taman w tswira.
  if (
    indexable &&
    name &&
    price !== null &&
    price > 0 &&
    images.length > 0
  ) {
    const sku = firstIdentifier(product.sku);

    const gtin = firstIdentifier(
      product.gtin,
      product.ean,
      product.upc
    );

    const mpn = firstIdentifier(product.mpn);
    const color = firstText(product.color);
    const material = firstText(product.material);
    const availability = getAvailability(product);
    const condition = getProductCondition(product);

    productSchema = {
      "@type": "Product",
      "@id": `${canonical}#product`,
      name,
      description: description || undefined,
      url: canonical,
      image: images,
      sku: sku !== undefined ? String(sku) : undefined,
      productID: String(resolvedId),
      gtin: gtin !== undefined ? String(gtin) : undefined,
      mpn: mpn !== undefined ? String(mpn) : undefined,
      category: categoryName || undefined,
      color: color || undefined,
      material: material || undefined,
      brand: brandName
        ? {
            "@type": "Brand",
            name: brandName,
          }
        : undefined,
      mainEntityOfPage: {
        "@id": `${canonical}#webpage`,
      },
      offers: {
        "@type": "Offer",
        "@id": `${canonical}#offer`,
        url: canonical,
        priceCurrency: currency,
        price: price.toFixed(2),
        availability: availability || undefined,
        itemCondition: condition || undefined,
        seller: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    };
  }

  const webPage = indexable
    ? getWebPageSchema({
        type: "ItemPage",
        canonical,
        title,
        description: metaDescription,
        image,
        breadcrumbId,
        mainEntityId: productSchema
          ? `${canonical}#product`
          : null,
      })
    : null;

  const jsonLd = indexable
    ? getGraph([
        getOrganizationSchema(),
        getWebsiteSchema(),
        webPage,
        breadcrumb,
        productSchema,
      ])
    : null;

  return {
    title,
    description: metaDescription,
    canonical,
    image,
    imageAlt: name || title,
    robots: indexable
      ? "index, follow, max-image-preview:large"
      : "noindex, nofollow",
    ogType: "product",
    jsonLd,
    price: price !== null && price > 0 ? price : null,
    currency: price !== null && price > 0 ? currency : null,
  };
}

export default function ProductSeo({
  product,
  loading = false,
  notFound = false,
}) {
  const { productId } = useParams();

  const seo = useMemo(
    () =>
      buildProductSeo({
        product,
        productId,
        loading,
        notFound,
      }),
    [product, productId, loading, notFound]
  );

  return <Seo {...seo} />;
}