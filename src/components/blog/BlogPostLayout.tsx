import { useEffect, useState } from "react";
import MarketingLayout from "@/components/layout/MarketingLayout";
import SEOHead from "@/components/seo/SEOHead";
import { generateArticleSchema, SITE_CONFIG } from "@/lib/seoConfig";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, Linkedin, Link2, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getRelatedPosts, type BlogPost } from "@/lib/blogConfig";
import { buildBlogShareText } from "@/lib/linkedinShareMessages";
import { founderConfig } from "@/lib/founderConfig";
import ResourceCard from "@/components/resources/ResourceCard";
import { getArticleDefinition, getArticleEnrichment, getArticleModified } from "@/lib/articleEnrichment";
import { getBlogSeoDescription, getBlogSeoTitle } from "@/lib/blogSeo";

interface BlogPostLayoutProps {
  post: BlogPost;
  children: React.ReactNode;
}

const BlogPostLayout = ({ post, children }: BlogPostLayoutProps) => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const related = getRelatedPosts(post, 3);
  const enrichment = getArticleEnrichment(post.slug);
  const definition = getArticleDefinition(post.slug);
  const contentModified = getArticleModified(post.slug, post.publishDateISO);
  const seoTitle = getBlogSeoTitle(post.slug, post.metaTitle);
  const seoDescription = getBlogSeoDescription(post.metaDescription, post.excerpt);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (h.scrollTop / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [post.slug]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
  };

  const handleShareLinkedIn = async () => {
    const url = `https://recouply.ai/blog/${post.slug}`;
    const { text } = buildBlogShareText({
      title: post.title,
      excerpt: post.excerpt,
      url,
      category: post.category,
      author: post.author?.name,
    });
    // Copy ready-made post to clipboard so users can paste if LinkedIn drops the text param
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Post copied to clipboard — paste into LinkedIn if needed");
    } catch {
      // ignore clipboard errors
    }
    const shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleShareX = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${post.title} - Great read from @RecouplyAI`);
    window.open(`https://x.com/intent/tweet?url=${url}&text=${text}`, '_blank');
  };

  return (
    <MarketingLayout>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        canonical={`https://recouply.ai/blog/${post.slug}`}
        keywords={post.keywords}
        ogType="article"
        ogImage={post.shareImage}
        breadcrumbs={[
          { name: 'Blog', url: `${SITE_CONFIG.siteUrl}/blog` },
          { name: post.title, url: `${SITE_CONFIG.siteUrl}/blog/${post.slug}` },
        ]}
        structuredData={generateArticleSchema({
          title: post.title,
          description: seoDescription,
          url: `${SITE_CONFIG.siteUrl}/blog/${post.slug}`,
          image: post.shareImage,
          datePublished: post.publishDateISO,
          dateModified: contentModified,
          author: { name: post.author.name, url: `${SITE_CONFIG.siteUrl}/about` },
        })}
      />

      {/* Reading progress bar */}
      <div
        aria-hidden
        className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent"
      >
        <div
          className="h-full bg-primary transition-[width] duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="py-8 md:py-12 lg:py-16">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate("/resources")}
            className="mb-6 -ml-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            All Resources
          </Button>

          <nav aria-label="Breadcrumb" className="max-w-4xl mx-auto mb-8 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span aria-hidden>/</span>
            <Link to="/resources" className="hover:text-foreground">Resources</Link>
            <span aria-hidden>/</span>
            <Link to={`/resources?category=${encodeURIComponent(post.category)}`} className="hover:text-foreground">{post.category}</Link>
          </nav>

          {/* Article Header */}
          <header className="max-w-4xl mx-auto text-center mb-10">
            {/* Category Badge */}
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              {post.category}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight">
              {post.title}
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {post.excerpt}
            </p>

            {/* Author & Meta */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <div className="flex items-center gap-3">
                <img
                  src={post.author.image}
                  alt={post.author.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-background shadow-md"
                />
                <div className="text-left">
                  <div className="font-semibold text-sm">{post.author.name}</div>
                  <div className="text-xs text-muted-foreground">{post.author.title}</div>
                </div>
              </div>
              <div className="hidden sm:block w-px h-8 bg-border" />
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <time dateTime={post.publishDateISO}>{post.publishDate}</time>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{post.readingTime}</span>
                </div>
                {contentModified !== post.publishDateISO && <span>Updated December 9, 2026</span>}
              </div>
            </div>
          </header>

          {/* Hero Image */}
          <div className="max-w-5xl mx-auto mb-12 md:mb-16">
            <div className="aspect-video rounded-2xl overflow-hidden bg-muted shadow-2xl">
              <img
                src={post.heroImage}
                alt={post.heroAlt}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
          </div>

          {/* Article Content */}
          <div className="max-w-3xl mx-auto">
            {/* Share Bar - Sticky on Desktop */}
            <div className="hidden lg:flex flex-col gap-3 fixed left-8 top-1/2 -translate-y-1/2 z-40">
              <span className="text-xs font-medium text-muted-foreground mb-1">Share</span>
              <button
                onClick={handleShareLinkedIn}
                className="p-2.5 rounded-full bg-card border border-border hover:bg-muted hover:border-primary/50 transition-all shadow-sm"
                title="Share on LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </button>
              <button
                onClick={handleShareX}
                className="p-2.5 rounded-full bg-card border border-border hover:bg-muted hover:border-primary/50 transition-all shadow-sm"
                title="Share on X"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>
              <button
                onClick={handleCopyLink}
                className="p-2.5 rounded-full bg-card border border-border hover:bg-muted hover:border-primary/50 transition-all shadow-sm"
                title="Copy link"
              >
                <Link2 className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <div className="
              prose prose-lg dark:prose-invert max-w-none
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground
              prose-h2:text-2xl prose-h2:md:text-3xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:border-b prose-h2:border-border/50 prose-h2:pb-3
              prose-h3:text-xl prose-h3:md:text-2xl prose-h3:mt-8 prose-h3:mb-3
              prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-4
              prose-ul:my-4 prose-ul:pl-6 prose-ul:space-y-2
              prose-ol:my-4 prose-ol:pl-6 prose-ol:space-y-2
              prose-li:text-muted-foreground prose-li:leading-relaxed
              prose-strong:text-foreground prose-strong:font-semibold
              prose-em:text-foreground/90
              prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:rounded-r-lg prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:not-italic
              [&>p]:mb-4
              [&>ul]:list-disc [&>ol]:list-decimal
            ">
              {definition && (
                <p className="mb-6 text-xl leading-relaxed text-foreground/90">{definition}</p>
              )}
              {children}
              {enrichment && (
                <section aria-label="Questions finance teams ask" className="mt-12">
                  {enrichment.answers.map((item) => (
                    <section key={item.question}>
                      <h2>{item.question}</h2>
                      <p>{item.answer}</p>
                    </section>
                  ))}
                </section>
              )}
            </div>

            {/* Mobile Share Bar */}
            <div className="lg:hidden flex items-center justify-center gap-3 my-10 py-4 border-y">
              <span className="text-sm font-medium text-muted-foreground">Share this article:</span>
              <button
                onClick={handleShareLinkedIn}
                className="p-2 rounded-full bg-muted hover:bg-primary/10 transition-colors"
                title="Share on LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </button>
              <button
                onClick={handleShareX}
                className="p-2 rounded-full bg-muted hover:bg-primary/10 transition-colors"
                title="Share on X"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>
              <button
                onClick={handleCopyLink}
                className="p-2 rounded-full bg-muted hover:bg-primary/10 transition-colors"
                title="Copy link"
              >
                <Link2 className="h-5 w-5" />
              </button>
            </div>

            {/* Author Bio */}
            <div className="flex flex-col sm:flex-row gap-6 items-start p-6 md:p-8 bg-muted/30 border rounded-2xl my-12">
              <img
                src={post.author.image}
                alt={post.author.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-background shadow-lg flex-shrink-0"
              />
              <div>
                <h3 className="font-bold text-lg mb-1">{post.author.name}</h3>
                <p className="text-sm text-primary font-medium mb-3">{post.author.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {post.author.bio}
                </p>
              </div>
            </div>

            {/* Stop Revenue Leakage CTA */}
            <aside className="p-8 md:p-10 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-accent/5 border border-primary/20 text-center">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-3">
                Recouply.ai
              </div>
              <h3 className="text-2xl md:text-3xl font-bold mb-3">
                Stop Revenue Leakage Before It Happens
              </h3>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Upload your contracts and let Recouply.ai automatically identify financial
                obligations, renewal risks, payment terms, revenue metrics, and workflow
                opportunities.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  size="lg"
                  onClick={() => window.open(founderConfig.calendly, "_blank", "noopener")}
                >
                  Book Demo
                </Button>
                <Button onClick={() => navigate("/signup")} variant="outline" size="lg">
                  Start Free Trial
                </Button>
              </div>
            </aside>

            {/* Related articles */}
            {related.length > 0 && (
              <section className="mt-16">
                <div className="flex items-end justify-between mb-6">
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight">
                    Related resources
                  </h3>
                  <button
                    onClick={() => navigate("/resources")}
                    className="text-sm text-primary font-medium inline-flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    All resources <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {related.map((r) => (
                    <ResourceCard key={r.slug} post={r} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </article>
    </MarketingLayout>
  );
};

export default BlogPostLayout;
