import { describe, expect, it } from "vitest";
import { blogPosts } from "@/lib/blogConfig";
import { ARTICLE_ENRICHMENT, getArticleDefinition } from "@/lib/articleEnrichment";
import { getBlogSeoDescription, getBlogSeoTitle } from "@/lib/blogSeo";
import { SITE_SEO_ROUTES } from "@/lib/seoRouteManifest";
import { generateSitemapXml, renderStaticSeoHtml } from "../../scripts/staticSeoHtml";

describe("HeyCatch SEO audit rules", () => {
  it("gives every public site route a unique 30–60 character title", () => {
    const titles = SITE_SEO_ROUTES.map((route) => route.title);
    for (const title of titles) {
      expect(title.length, title).toBeGreaterThanOrEqual(30);
      expect(title.length, title).toBeLessThanOrEqual(60);
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("gives every public site route a 110–160 character description", () => {
    for (const route of SITE_SEO_ROUTES) {
      expect(route.description.length, route.path).toBeGreaterThanOrEqual(110);
      expect(route.description.length, route.path).toBeLessThanOrEqual(160);
    }
  });

  it("gives every article a unique 30–60 character title", () => {
    const titles = blogPosts.map((post) => getBlogSeoTitle(post.slug, post.metaTitle));
    for (const title of titles) {
      expect(title.length, title).toBeGreaterThanOrEqual(30);
      expect(title.length, title).toBeLessThanOrEqual(60);
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("gives every article a 110–160 character description", () => {
    for (const post of blogPosts) {
      const description = getBlogSeoDescription(post.metaDescription, post.excerpt);
      expect(description.length, post.slug).toBeGreaterThanOrEqual(110);
      expect(description.length, post.slug).toBeLessThanOrEqual(160);
    }
  });

  it("opens every article with an explicit definition", () => {
    for (const post of blogPosts) {
      expect(getArticleDefinition(post.slug), post.slug).toMatch(/\bis\b/i);
    }
  });

  it("opens every enriched article with a definition and direct question headings", () => {
    expect(Object.keys(ARTICLE_ENRICHMENT)).toHaveLength(23);
    for (const [slug, enrichment] of Object.entries(ARTICLE_ENRICHMENT)) {
      expect(enrichment.definition, slug).toMatch(/\bis\b/i);
      expect(enrichment.answers.length, slug).toBeGreaterThanOrEqual(2);
      for (const item of enrichment.answers) {
        expect(item.question, slug).toMatch(/\?$/);
        expect(item.answer.length, slug).toBeGreaterThan(150);
      }
    }
  });

  it("writes one self-referencing canonical into each static page", () => {
    const route = SITE_SEO_ROUTES[0];
    const template = '<!doctype html><html><head><title>Default</title><meta name="description" content="Default"><link rel="canonical" href="https://recouply.ai/"></head><body><div id="root"></div></body></html>';
    const html = renderStaticSeoHtml(template, route, "<main><h1>AI Revenue Intelligence</h1></main>");
    expect(html).toContain(`<title>${route.title}</title>`);
    expect(html).toContain(`href="https://recouply.ai${route.path}"`);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html.match(/<h1>/g)).toHaveLength(1);
  });

  it("generates fresh sitemap entries without noindex routes", () => {
    const xml = generateSitemapXml(SITE_SEO_ROUTES);
    expect(xml).toContain("<lastmod>2026-12-09</lastmod>");
    expect(xml).not.toContain("/integrations/stripe-sync");
    expect(xml).not.toContain("/coming-soon");
  });
});
