import { describe, expect, it } from "vitest";
import { blogPosts } from "./blogConfig";
import { blogShareImages } from "./blogShareImages";
import celebrateCashAsset from "@/assets/blog/social/celebrate-cash-hero.jpg.asset.json";

describe("article hero share images", () => {
  it("uses the celebrate-cash article’s own hero artwork rather than a sitewide image", () => {
    const post = blogPosts.find((article) => article.slug === "celebrate-cash");
    expect(post?.shareImage).toBe(`https://recouply.ai${celebrateCashAsset.url}`);
  });

  it("gives every article a hosted JPEG rendition of its artwork", () => {
    const images = Object.values(blogShareImages);
    for (const post of blogPosts) {
      expect(images, post.slug).toContain(post.shareImage);
      expect(new URL(post.shareImage).origin, post.slug).toBe("https://recouply.ai");
      expect(new URL(post.shareImage).pathname, post.slug).toMatch(/^\/__l5e\/assets-v1\/.+\.jpg$/);
    }
  });

  it("uses different previews when articles have different hero artwork", () => {
    const cash = blogPosts.find((article) => article.slug === "celebrate-cash");
    const outreach = blogPosts.find((article) => article.slug === "power-of-outreach");
    expect(cash?.shareImage).toBe(blogShareImages.celebrateCashHero);
    expect(outreach?.shareImage).toBe(blogShareImages.powerOfOutreachHero);
    expect(cash?.shareImage).not.toBe(outreach?.shareImage);
  });
});