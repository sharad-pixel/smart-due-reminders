import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import react from "@vitejs/plugin-react-swc";
import { createServer, type Plugin } from "vite";
import { SITE_SEO_ROUTES } from "../src/lib/seoRouteManifest";
import { ARTICLE_ENRICHMENT, getArticleDefinition, getArticleModified } from "../src/lib/articleEnrichment";
import { getBlogSeoDescription, getBlogSeoTitle } from "../src/lib/blogSeo";
import { generateArticleSchema, SITE_CONFIG } from "../src/lib/seoConfig";
import { generateSitemapXml, renderStaticSeoHtml, type StaticSeoDocument } from "./staticSeoHtml";

export const MAX_PRERENDER_PAGES = 100;

const FINANCE_TRANSFORMATION_SLUGS = new Set([
  "next-era-of-finance-transformation",
  "from-spreadsheet-to-business-application",
  "ai-changing-economics-of-custom-business-software",
  "build-vs-buy-wrong-question-modern-finance",
  "missing-layer-in-finance-transformation",
  "erp-shouldnt-solve-every-finance-problem",
  "raci-and-raid-shouldnt-live-in-spreadsheets",
  "order-to-cash-perfect-candidate-purpose-built-applications",
  "finance-transformation-stack-of-the-future",
  "finance-teams-becoming-application-builders",
]);

const BLOG_COMPONENTS: Record<string, string> = {
  "celebrate-cash": "CelebrateCash",
  "power-of-outreach": "PowerOfOutreach",
  "cash-leakage": "CashLeakage",
  "future-of-ai-in-collections": "FutureOfAiInCollections",
  "revenue-does-not-equal-cash-flow": "RevenueNotCashFlow",
  "rise-of-collections-intelligence": "RiseOfCollectionsIntelligence",
  "timing-matters-more-than-tone": "TimingMattersMoreThanTone",
  "engagement-as-credit-signal": "EngagementAsCreditSignal",
  "hidden-cost-of-delayed-payments": "HiddenCostDelayedPayments",
  "data-trust-in-ar-automation": "DataTrustInArAutomation",
  "spreadsheets-to-systems-of-record": "SpreadsheetsToSystems",
  "predictive-collections-revenue-risk": "PredictiveCollections",
  "next-generation-ar-teams": "NextGenerationArTeams",
  "death-of-traditional-collections": "DeathOfTraditionalCollections",
  "set-it-and-forget-it-automation": "SetItAndForgetItAutomation",
  "risk-as-a-real-time-operational-system": "RiskAsRealtimeSystem",
  "why-collections-needs-a-crm": "WhyCollectionsNeedsCrm",
  "hidden-cost-of-contract-oversight": "HiddenCostOfContractOversight",
  "every-revenue-problem-starts-with-a-contract": "EveryRevenueProblemStartsWithContract",
  "order-forms-as-structured-data": "OrderFormsAsStructuredData",
  "reactive-revenue-operations-costing-millions": "ReactiveRevenueOperationsCostingMillions",
  "from-ocr-to-revenue-intelligence": "FromOcrToRevenueIntelligence",
  "accounts-receivable-aging-report-template": "AccountsReceivableAgingTemplate",
};

interface RenderableRoute extends StaticSeoDocument {
  module: string;
  props?: Record<string, string>;
}

/** Generate bounded, route-specific HTML and a sitemap from the same content sources as the app. */
export async function generateStaticSeo(root: string, outDir: string) {
  const template = await fs.readFile(path.join(outDir, "index.html"), "utf8");
  const server = await createServer({
    root,
    configFile: false,
    plugins: [react()],
    appType: "custom",
    logLevel: "error",
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { "@": path.resolve(root, "src") } },
    server: { middlewareMode: true, hmr: false, watch: null },
  });

  try {
    const { blogPosts } = await server.ssrLoadModule("/src/lib/blogConfig.ts");
    const { CookieConsentProvider } = await server.ssrLoadModule("/src/components/cookies/CookieConsentProvider.tsx");
    const { DemoProvider } = await server.ssrLoadModule("/src/contexts/DemoContext.tsx");
    const blogRoutes: RenderableRoute[] = blogPosts.map((post: any) => {
      const routePath = `/blog/${post.slug}`;
      const modified = getArticleModified(post.slug, post.publishDateISO);
      const description = getBlogSeoDescription(post.metaDescription, post.excerpt);
      return {
        path: routePath,
        title: getBlogSeoTitle(post.slug, post.metaTitle),
        description,
        definition: getArticleDefinition(post.slug) ?? post.excerpt,
        modified,
        image: post.shareImage,
        imageAlt: post.heroAlt,
        imageWidth: 1200,
        imageHeight: 630,
        module: FINANCE_TRANSFORMATION_SLUGS.has(post.slug)
          ? "/src/pages/blog/FinanceTransformationArticle.tsx"
          : `/src/pages/blog/${BLOG_COMPONENTS[post.slug]}.tsx`,
        props: FINANCE_TRANSFORMATION_SLUGS.has(post.slug) ? { slug: post.slug } : undefined,
        structuredData: generateArticleSchema({
          title: post.title,
          description,
          url: `${SITE_CONFIG.siteUrl}${routePath}`,
          image: post.shareImage,
          datePublished: post.publishDateISO,
          dateModified: modified,
          author: { name: post.author.name, url: `${SITE_CONFIG.siteUrl}/about` },
        }),
      };
    });

    const routes: RenderableRoute[] = [
      ...SITE_SEO_ROUTES.map((route) => ({ ...route, module: route.module.replace("./", "/src/") + ".tsx" })),
      ...blogRoutes,
    ];
    if (routes.length > MAX_PRERENDER_PAGES) {
      throw new Error(`Static SEO generation capped at ${MAX_PRERENDER_PAGES} pages; received ${routes.length}.`);
    }

    for (const route of routes) {
      let content = "";
      try {
        const pageModule = await server.ssrLoadModule(route.module);
        content = renderToString(
          React.createElement(
            StaticRouter,
            { location: route.path },
            React.createElement(
              CookieConsentProvider,
              {},
              React.createElement(
                DemoProvider,
                {},
                React.createElement(pageModule.default, route.props ?? {}),
              ),
            ),
          ),
        );
      } catch (error) {
        console.warn(`Static SEO fallback for ${route.path}: ${error instanceof Error ? error.message : "render failed"}`);
      }

      const html = renderStaticSeoHtml(template, route, content);
      const routeDir = route.path === "/" ? outDir : path.join(outDir, route.path.slice(1));
      await fs.mkdir(routeDir, { recursive: true });
      await fs.writeFile(path.join(routeDir, "index.html"), html);
    }

    const sitemapRoutes: StaticSeoDocument[] = [
      ...SITE_SEO_ROUTES.filter((route) => route.sitemap !== false),
      ...blogRoutes,
    ];
    await fs.writeFile(path.join(outDir, "sitemap.xml"), generateSitemapXml(sitemapRoutes));
    console.log(`Static SEO: rendered ${routes.length} pages; ${Object.keys(ARTICLE_ENRICHMENT).length} articles include editorial answers.`);
  } finally {
    await server.close();
  }
}

export function prerenderSeoPlugin(): Plugin {
  return {
    name: "recouply-static-seo",
    apply: "build",
    async closeBundle() {
      const root = process.cwd();
      await generateStaticSeo(root, path.resolve(root, "dist"));
    },
  };
}
