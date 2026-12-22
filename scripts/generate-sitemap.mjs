import {
  mkdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { dirname, resolve } from "node:path";

const SITE_URL = "https://lanada.shop";

const ROOT = process.cwd();

const PRODUCTS_FILE = resolve(
  ROOT,
  "src",
  "data",
  "worldCupProducts.json"
);

const OUTPUT_FILE = resolve(
  ROOT,
  "public",
  "sitemap.xml"
);

const STATIC_PATHS = [
  "/",
  "/try-the-look",
  "/mens",
  "/womens",
  "/kids",
  "/shoes",
  "/casquette",
  "/about",
  "/privacy",
  "/terms",
  "/offcut",
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildUrl(path) {
  return new URL(path, `${SITE_URL}/`).href;
}

function getProductId(product) {
  const id =
    product?.id ??
    product?._id ??
    product?.productId;

  if (
    typeof id === "string" &&
    id.trim()
  ) {
    return id.trim();
  }

  if (
    typeof id === "number" &&
    Number.isFinite(id)
  ) {
    return String(id);
  }

  return "";
}

function getProductName(product) {
  return String(
    product?.name ||
      product?.title ||
      product?.productName ||
      product?.product_name ||
      ""
  ).trim();
}

function isPublicProduct(product) {
  if (!product || typeof product !== "object") {
    return false;
  }

  const status = String(product.status || "")
    .trim()
    .toLowerCase();

  const isHidden =
    product.noindex === true ||
    product.indexable === false ||
    product.hidden === true ||
    product.isActive === false ||
    product.active === false ||
    product.published === false ||
    product.seo?.noindex === true ||
    ["draft", "inactive", "archived"].includes(status);

  return Boolean(
    getProductId(product) &&
      getProductName(product) &&
      !isHidden
  );
}

function getLastModified(product) {
  const value =
    product.updatedAt ||
    product.updated_at ||
    product.modifiedAt ||
    product.modified_at;

  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString();
}

async function readLocalProducts() {
  try {
    const content = await readFile(PRODUCTS_FILE, "utf8");
    const products = JSON.parse(content);

    return Array.isArray(products) ? products : [];
  } catch (error) {
    console.warn(
      "Could not read local SEO products:",
      error.message
    );

    return [];
  }
}

function extractProducts(payload) {
  const candidates = [
    payload,
    payload?.products,
    payload?.items,
    payload?.data,
    payload?.data?.products,
    payload?.data?.items,
    payload?.result,
    payload?.result?.products,
  ];

  return candidates.find(Array.isArray) || [];
}

async function readRemoteProducts() {
  const endpoint =
    process.env.SITEMAP_PRODUCTS_ENDPOINT?.trim();

  if (!endpoint) {
    console.log(
      "SITEMAP_PRODUCTS_ENDPOINT not set; using local products only."
    );

    return [];
  }

  try {
    const response = await fetch(endpoint, {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.warn(
        `Products endpoint returned HTTP ${response.status}.`
      );

      return [];
    }

    const payload = await response.json();

    return extractProducts(payload);
  } catch (error) {
    console.warn(
      "Could not fetch products for sitemap:",
      error.message
    );

    return [];
  }
}

function createUrlEntry(url, lastmod = "") {
  const lastModifiedLine = lastmod
    ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>`
    : "";

  return `  <url>
    <loc>${escapeXml(url)}</loc>${lastModifiedLine}
  </url>`;
}

async function main() {
  const entries = [];

  for (const path of STATIC_PATHS) {
    entries.push({
      url: buildUrl(path),
      lastmod: "",
    });
  }

  const localProducts = await readLocalProducts();
  const remoteProducts = await readRemoteProducts();

  const allProducts = [
    ...localProducts,
    ...remoteProducts,
  ].filter(isPublicProduct);

  for (const product of allProducts) {
    const productId = getProductId(product);

    entries.push({
      url: buildUrl(
        `/product/${encodeURIComponent(productId)}`
      ),
      lastmod: getLastModified(product),
    });
  }

  const uniqueEntries = [
    ...new Map(
      entries.map((entry) => [entry.url, entry])
    ).values(),
  ];

  const xmlEntries = uniqueEntries
    .map((entry) =>
      createUrlEntry(entry.url, entry.lastmod)
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries}
</urlset>
`;

  await mkdir(dirname(OUTPUT_FILE), {
    recursive: true,
  });

  await writeFile(OUTPUT_FILE, xml, "utf8");

  console.log(
    `Sitemap generated: ${uniqueEntries.length} URLs.`
  );
}

main().catch((error) => {
  console.error("Sitemap generation failed:", error);
  process.exitCode = 1;
});