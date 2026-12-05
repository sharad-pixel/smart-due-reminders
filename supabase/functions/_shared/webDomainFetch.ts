export interface NormalizedDomain {
  domain: string;
  baseUrl: string;
}

export interface FetchedPageSummary {
  url: string;
  title: string;
  metaDescription: string;
  ogDescription: string;
  jsonLdSummary: string;
  textExcerpt: string;
}

export interface DomainFetchResult {
  domain: string;
  baseUrl: string;
  websiteReachable: boolean;
  pagesAnalyzed: string[];
  pages: FetchedPageSummary[];
  combinedContext: string;
  fetchNotes: string;
}

const PRIVATE_IPV4_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
];

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "metadata.google.internal",
  "metadata",
]);

const HIGH_SIGNAL_PATH_PATTERNS = [
  /^\/(about|about-us|company|who-we-are)(\/|$)/i,
  /^\/(products?|services?|solutions?|platform|offerings?|capabilities)(\/|$)/i,
  /^\/(pricing|plans|enterprise)(\/|$)/i,
];

const FALLBACK_SUBPATHS = ["/about", "/products", "/services", "/solutions", "/pricing"];

export function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, "");
  if (!lower || BLOCKED_HOSTNAMES.has(lower)) return true;
  if (lower.endsWith(".local") || lower.endsWith(".internal") || lower.endsWith(".localhost")) {
    return true;
  }
  if (lower.includes(":") || lower.startsWith("[")) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(lower)) {
    return true;
  }
  if (PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(lower))) {
    return true;
  }
  return false;
}

export function normalizeDomain(rawInput: string): NormalizedDomain {
  const trimmed = (rawInput || "").trim();
  if (!trimmed || trimmed.length > 255) {
    throw new Error("Please enter a valid website domain (e.g. company.com).");
  }

  let candidate = trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    if (!/^https?:\/\//i.test(candidate)) {
      throw new Error("Only http and https website domains are supported.");
    }
  } else {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("Invalid domain format. Try entering a domain like company.com.");
  }

  if (parsed.username || parsed.password) {
    throw new Error("Domain cannot contain credentials.");
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    throw new Error("Custom ports are not supported.");
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  if (isBlockedHostname(host)) {
    throw new Error("Internal, local, or IP-address domains cannot be queried.");
  }

  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(host)) {
    throw new Error("Please enter a valid public domain name (e.g. acme.com).");
  }

  const tld = host.split(".").pop() || "";
  if (tld.length < 2 || /^\d+$/.test(tld)) {
    throw new Error("Please enter a valid top-level domain (e.g. .com, .io, .ai).");
  }

  return {
    domain: host,
    baseUrl: `https://${host}`,
  };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n <= 126 ? String.fromCharCode(n) : " ";
    });
}

function extractMetaContent(html: string, attrName: string, attrValue: string): string {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]+${attrName}=["']${escaped}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${escaped}["']`, "i"),
  ];
  for (const regex of patterns) {
    const match = html.match(regex);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1]).replace(/\s+/g, " ").trim().slice(0, 500);
    }
  }
  return "";
}

function extractJsonLdSummary(html: string): string {
  const blocks: string[] = [];
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null && blocks.length < 4) {
    const raw = match[1].trim();
    if (!raw || raw.length > 20_000) continue;
    try {
      const parsed = JSON.parse(raw);
      const compact = JSON.stringify(parsed);
      if (compact.length > 20) {
        blocks.push(compact.slice(0, 1200));
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return blocks.join(" | ").slice(0, 2000);
}

export function extractPageSummary(url: string, html: string): FetchedPageSummary {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch?.[1]
    ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, " ").trim().slice(0, 200)
    : "";

  const metaDescription = extractMetaContent(html, "name", "description");
  const ogDescription = extractMetaContent(html, "property", "og:description");
  const jsonLdSummary = extractJsonLdSummary(html);

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article|br)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const textExcerpt = decodeHtmlEntities(cleaned)
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim()
    .slice(0, 4500);

  return {
    url,
    title,
    metaDescription,
    ogDescription,
    jsonLdSummary,
    textExcerpt,
  };
}

function discoverCandidateSubpages(baseUrl: string, domain: string, html: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>([baseUrl, `${baseUrl}/`]);
  const hrefRegex = /href=["']([^"'#]+)["']/gi;
  let match: RegExpExecArray | null;

  while ((match = hrefRegex.exec(html)) !== null && found.length < 3) {
    const href = match[1].trim();
    if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) {
      continue;
    }
    try {
      const resolved = new URL(href, baseUrl);
      const resolvedHost = resolved.hostname.toLowerCase().replace(/^www\./, "");
      if (resolvedHost !== domain) continue;
      if (resolved.search) continue;
      if (!HIGH_SIGNAL_PATH_PATTERNS.some((p) => p.test(resolved.pathname))) continue;
      const cleanUrl = `${resolved.origin}${resolved.pathname.replace(/\/$/, "")}`;
      if (!seen.has(cleanUrl)) {
        seen.add(cleanUrl);
        found.push(cleanUrl);
      }
    } catch {
      // Skip invalid hrefs
    }
  }

  for (const path of FALLBACK_SUBPATHS) {
    if (found.length >= 3) break;
    const candidate = `${baseUrl}${path}`;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      found.push(candidate);
    }
  }

  return found.slice(0, 3);
}

async function safeFetchHtml(url: string, timeoutMs = 6500): Promise<{ finalUrl: string; html: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "RecouplyBot/1.0 (+https://recouply.ai; business-intelligence)",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!response.ok) return null;

    const finalParsed = new URL(response.url || url);
    if (isBlockedHostname(finalParsed.hostname)) {
      return null;
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml") && !contentType.includes("text/plain")) {
      return null;
    }

    const reader = response.body?.getReader();
    if (!reader) return null;

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    const maxBytes = 250_000;

    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      totalBytes += value.byteLength;
    }
    try {
      await reader.cancel();
    } catch {
      // Ignore cancel errors
    }

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const html = new TextDecoder("utf-8", { fatal: false }).decode(merged);
    if (!html || html.trim().length < 40) return null;
    return { finalUrl: response.url || url, html };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDomainContext(rawDomain: string): Promise<DomainFetchResult> {
  const { domain, baseUrl } = normalizeDomain(rawDomain);
  const pages: FetchedPageSummary[] = [];

  let homeResult = await safeFetchHtml(baseUrl);
  if (!homeResult) {
    homeResult = await safeFetchHtml(`https://www.${domain}`);
  }

  if (homeResult) {
    const homeSummary = extractPageSummary(homeResult.finalUrl, homeResult.html);
    pages.push(homeSummary);

    const subpages = discoverCandidateSubpages(
      new URL(homeResult.finalUrl).origin,
      domain,
      homeResult.html,
    );

    const subResults = await Promise.all(subpages.map((subUrl) => safeFetchHtml(subUrl, 5000)));
    for (const sub of subResults) {
      if (sub) {
        const summary = extractPageSummary(sub.finalUrl, sub.html);
        if (summary.textExcerpt.length > 80 || summary.metaDescription || summary.jsonLdSummary) {
          pages.push(summary);
        }
      }
    }
  }

  const pagesAnalyzed = pages.map((p) => p.url);
  const websiteReachable = pages.length > 0;

  const combinedContext = pages
    .map((p, idx) => {
      const parts = [
        `--- PAGE ${idx + 1}: ${p.url} ---`,
        p.title ? `Title: ${p.title}` : "",
        p.metaDescription ? `Meta Description: ${p.metaDescription}` : "",
        p.ogDescription && p.ogDescription !== p.metaDescription ? `OG Description: ${p.ogDescription}` : "",
        p.jsonLdSummary ? `Structured Data (JSON-LD): ${p.jsonLdSummary}` : "",
        p.textExcerpt ? `Visible Content:\n${p.textExcerpt}` : "",
      ].filter(Boolean);
      return parts.join("\n");
    })
    .join("\n\n")
    .slice(0, 16_000);

  const fetchNotes = websiteReachable
    ? `Fetched ${pages.length} live page(s) from ${domain}.`
    : `Could not directly fetch live HTML from ${domain} (site may block automated requests or require JavaScript rendering).`;

  return {
    domain,
    baseUrl,
    websiteReachable,
    pagesAnalyzed,
    pages,
    combinedContext,
    fetchNotes,
  };
}