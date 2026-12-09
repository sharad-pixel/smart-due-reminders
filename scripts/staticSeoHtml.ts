export interface StaticSeoDocument {
  path: string;
  title: string;
  description: string;
  definition: string;
  noindex?: boolean;
  modified: string;
  structuredData?: object;
  /** Absolute or site-relative social preview image for this route. */
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
}

const SITE_URL = "https://recouply.ai";

export const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const replaceMeta = (html: string, attribute: "name" | "property", key: string, value: string) => {
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${key}["'][^>]*>`, "i");
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
};

export const absoluteSiteUrl = (path: string) => `${SITE_URL}${path === "/" ? "/" : path}`;

const absoluteImageUrl = (image: string) =>
  image.startsWith("http") ? image : `${SITE_URL}${image.startsWith("/") ? "" : "/"}${image}`;

const imageMimeType = (image: string) => {
  const ext = image.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  return "image/jpeg";
};

export function renderStaticSeoHtml(template: string, route: StaticSeoDocument, content: string) {
  const canonical = absoluteSiteUrl(route.path);
  const robots = route.noindex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
  html = replaceMeta(html, "name", "description", route.description);
  html = replaceMeta(html, "name", "robots", robots);
  html = replaceMeta(html, "property", "og:title", route.title);
  html = replaceMeta(html, "property", "og:description", route.description);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "name", "twitter:title", route.title);
  html = replaceMeta(html, "name", "twitter:description", route.description);
  html = replaceMeta(html, "name", "twitter:url", canonical);

  // Per-route social preview image; the base template's site-wide image stays when a route has none.
  if (route.image) {
    const image = absoluteImageUrl(route.image);
    const alt = route.imageAlt ?? route.title;
    html = replaceMeta(html, "property", "og:image", image);
    html = replaceMeta(html, "property", "og:image:secure_url", image);
    html = replaceMeta(html, "property", "og:image:type", imageMimeType(image));
    html = replaceMeta(html, "property", "og:image:width", String(route.imageWidth ?? 1200));
    html = replaceMeta(html, "property", "og:image:height", String(route.imageHeight ?? 630));
    html = replaceMeta(html, "property", "og:image:alt", alt);
    html = replaceMeta(html, "name", "twitter:image", image);
    html = replaceMeta(html, "name", "twitter:image:alt", alt);
  }

  const canonicalTag = `<link rel="canonical" href="${canonical}" />`;
  if (/<link\s+rel=["']canonical["'][^>]*>/i.test(html)) {
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    html = html.replace("</head>", `    ${canonicalTag}\n  </head>`);
  }
  const jsonLd = route.structuredData
    ? `    <script type="application/ld+json">${JSON.stringify(route.structuredData).replace(/</g, "\\u003c")}</script>\n  `
    : "";
  html = html.replace("</head>", `${jsonLd}</head>`);

  const fallback = `<main><div class="container mx-auto px-4 py-16"><h1>${escapeHtml(route.title.replace(/ \| Recouply\.ai$/, ""))}</h1><p>${escapeHtml(route.definition)}</p><p>${escapeHtml(route.description)}</p><nav aria-label="Explore Recouply.ai"><a href="/features">Revenue Intelligence features</a> · <a href="/pricing">Plans and pricing</a> · <a href="/resources">Revenue Intelligence resources</a> · <a href="/about">About Recouply.ai</a> · <a href="/contact-us">Contact Recouply.ai</a></nav></div></main>`;
  const safeContent = content.trim() || fallback;
  // Hide only the pre-rendered shell when JavaScript is available, before the
  // browser paints the body. React replaces this wrapper on its first render.
  // Without JavaScript the crawlable content remains visible and usable.
  const clientShellGuard = `<script>(function(){var style=document.createElement("style");style.textContent="#root > [data-static-seo]{display:none}";document.head.appendChild(style)})();</script>`;
  html = html.replace("</head>", `${clientShellGuard}\n</head>`);
  return html.replace('<div id="root"></div>', `<div id="root"><div data-static-seo>${safeContent}</div></div>`);
}

export function generateSitemapXml(routes: StaticSeoDocument[]) {
  const urls = routes
    .filter((route) => !route.noindex)
    .map((route) => `  <url>\n    <loc>${absoluteSiteUrl(route.path)}</loc>\n    <lastmod>${route.modified}</lastmod>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
