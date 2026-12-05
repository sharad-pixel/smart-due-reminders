import { assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { extractPageSummary, isBlockedHostname, normalizeDomain } from "./webDomainFetch.ts";

Deno.test("normalizeDomain strips protocol, www, path, and trailing slash", () => {
  assertEquals(normalizeDomain("https://www.Recouply.ai/pricing?plan=pro"), {
    domain: "recouply.ai",
    baseUrl: "https://recouply.ai",
  });
  assertEquals(normalizeDomain("stripe.com/"), {
    domain: "stripe.com",
    baseUrl: "https://stripe.com",
  });
});

Deno.test("normalizeDomain blocks localhost, private IPs, metadata hosts, and non-http schemes", () => {
  const forbidden = [
    "localhost",
    "http://127.0.0.1",
    "http://169.254.169.254/latest/meta-data",
    "10.0.0.5",
    "192.168.1.1",
    "internal.local",
    "metadata.google.internal",
    "ftp://example.com",
    "https://user:pass@example.com",
    "https://example.com:8080",
    "not-a-domain",
  ];
  for (const input of forbidden) {
    assertThrows(() => normalizeDomain(input));
  }
  assertEquals(isBlockedHostname("172.16.0.1"), true);
  assertEquals(isBlockedHostname("recouply.ai"), false);
});

Deno.test("extractPageSummary parses title, meta description, JSON-LD, and clean text", () => {
  const html = `
    <html>
      <head>
        <title>Acme Cloud &amp; Payments</title>
        <meta name="description" content="Enterprise billing &amp; invoicing platform for B2B teams." />
        <script type="application/ld+json">{"@type":"Organization","name":"Acme Cloud","numberOfEmployees":250}</script>
        <style>.hidden { display: none; }</style>
      </head>
      <body>
        <h1>Automated B2B Billing</h1>
        <p>We help mid-market SaaS teams manage recurring subscriptions and collections.</p>
        <script>console.log("ignore me");</script>
      </body>
    </html>
  `;
  const summary = extractPageSummary("https://acme.example.com", html);
  assertEquals(summary.title, "Acme Cloud & Payments");
  assertEquals(summary.metaDescription, "Enterprise billing & invoicing platform for B2B teams.");
  assertEquals(summary.jsonLdSummary.includes("Acme Cloud"), true);
  assertEquals(summary.textExcerpt.includes("Automated B2B Billing"), true);
  assertEquals(summary.textExcerpt.includes("ignore me"), false);
});