export const SEO_ROUTES = [
  {
    path: "/",
    canonicalPath: "/",
    title: "LANADA | Sportswear & Fashion in Morocco",
    description:
      "Shop sportswear, football jerseys and everyday fashion at LANADA. Discover new arrivals and considered styles.",
    schemaType: "WebPage",
    breadcrumb: "Home",
  },
  {
    // /shop و / هما نفس الصفحة؛ canonical ديال /shop هو /
    path: "/shop",
    canonicalPath: "/",
    title: "LANADA | Sportswear & Fashion in Morocco",
    description:
      "Shop sportswear, football jerseys and everyday fashion at LANADA. Discover new arrivals and considered styles.",
    schemaType: "WebPage",
    breadcrumb: "Home",
  },
  {
    path: "/try-the-look",
    title: "Try the Look | LANADA",
    description:
      "Explore curated LANADA looks and discover how to style considered pieces for everyday life.",
    schemaType: "WebPage",
    breadcrumb: "Try the look",
  },
  {
    path: "/mens",
    title: "Men's Fashion & Sportswear | LANADA",
    description:
      "Explore LANADA men's fashion, sportswear and new arrivals for everyday style.",
    schemaType: "CollectionPage",
    breadcrumb: "Men",
  },
  {
    path: "/womens",
    title: "Women's Fashion | LANADA",
    description:
      "Explore LANADA women's fashion, new arrivals and considered everyday styles.",
    schemaType: "CollectionPage",
    breadcrumb: "Women",
  },
  {
    path: "/kids",
    title: "Kids' Fashion | LANADA",
    description:
      "Discover comfortable LANADA kids' clothing and everyday styles.",
    schemaType: "CollectionPage",
    breadcrumb: "Kids",
  },
  {
    path: "/shoes",
    title: "Shoes & Footwear | LANADA",
    description:
      "Explore LANADA shoes and footwear for everyday comfort and style.",
    schemaType: "CollectionPage",
    breadcrumb: "Shoes",
  },
  {
    path: "/casquette",
    title: "Caps & Accessories | LANADA",
    description:
      "Shop LANADA caps and everyday accessories.",
    schemaType: "CollectionPage",
    breadcrumb: "Caps",
  },
  {
    path: "/about",
    title: "Our Story | LANADA",
    description:
      "Discover LANADA and our approach to personal style, sportswear and considered everyday fashion.",
    schemaType: "AboutPage",
    breadcrumb: "Our story",
  },
  {
    path: "/privacy",
    title: "Privacy Policy | LANADA",
    description:
      "Read the LANADA privacy policy and learn how personal information is handled.",
    schemaType: "WebPage",
    breadcrumb: "Privacy policy",
  },
  {
    path: "/terms",
    title: "Terms & Conditions | LANADA",
    description:
      "Read the terms and conditions for shopping and using the LANADA website.",
    schemaType: "WebPage",
    breadcrumb: "Terms & conditions",
  },
  {
    path: "/offcut",
    title: "Off-Cut Collection | LANADA",
    description:
      "Discover the LANADA Off-Cut collection and selected pieces.",
    schemaType: "CollectionPage",
    breadcrumb: "Off-Cut",
  },

  // صفحات شخصية أو إدارية: لا تفهرس
  {
    path: "/cart",
    title: "Your Cart | LANADA",
    index: false,
  },
  {
    path: "/login",
    title: "Sign In | LANADA",
    index: false,
  },
  {
    path: "/signup",
    title: "Create Account | LANADA",
    index: false,
  },
  {
    path: "/forgot-password",
    title: "Forgot Password | LANADA",
    index: false,
  },
  {
    path: "/reset-password/:token",
    title: "Reset Password | LANADA",
    index: false,
    robots: "noindex, nofollow, noarchive",
  },
  {
    path: "/orders",
    title: "My Orders | LANADA",
    index: false,
  },
  {
    path: "/admin",
    title: "Admin | LANADA",
    index: false,
    robots: "noindex, nofollow, noarchive",
  },
  {
    path: "/size-selection",
    title: "Choose a Size | LANADA",
    index: false,
  },
  {
    path: "/health",
    title: "Health Check | LANADA",
    index: false,
  },
  {
    // خليها noindex حتى تولي صفحة collection كاملة
    path: "/night-26-shell",
    title: "Night '26 | LANADA",
    index: false,
  },
];