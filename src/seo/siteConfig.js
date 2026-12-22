export const SITE_URL = "https://lanada.shop";
export const SITE_NAME = "LANADA";
export const SITE_LANGUAGE = "en";
export const SITE_LOCALE = "en_MA";
export const DEFAULT_CURRENCY = "MAD";

export const DEFAULT_TITLE =
  "LANADA | Sportswear & Fashion in Morocco";

export const DEFAULT_DESCRIPTION =
  "Shop sportswear, football jerseys and everyday fashion at LANADA. Discover new arrivals and considered styles.";

export const LOGO_URL =
  `${SITE_URL}/logo512.png`;

export const DEFAULT_IMAGE = LOGO_URL;

export const PRODUCT_ASSET_BASE_URL =
  "https://backend-3lyx.onrender.com";

export function toCanonicalUrl(path = "/") {
  try {
    const url = new URL(path, `${SITE_URL}/`);

    url.search = "";
    url.hash = "";

    return url.href;
  } catch {
    return `${SITE_URL}/`;
  }
}

export function toAbsoluteUrl(value, baseUrl = SITE_URL) {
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

  try {
    const normalizedBase = String(baseUrl).replace(/\/+$/, "");

    return new URL(cleanValue, `${normalizedBase}/`).href;
  } catch {
    return "";
  }
}