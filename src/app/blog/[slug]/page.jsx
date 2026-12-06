import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/sanitize";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/seo";
import { notFound } from "next/navigation";
import { marked } from "marked";

export const revalidate = 300;

async function getPost(slug) {
  try {
    return await prisma.post.findUnique({ where: { slug } });
  } catch {
    return null;
  }
}

function readingTime(text) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function extractHeadings(markdown) {
  return markdown
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => {
      const text = line.replace("## ", "").trim();
      return { text, slug: slugify(text) };
    });
}

function splitIntoBlocks(markdown) {
  const lines = markdown.split("\n");
  const blocks = [];
  let current = [];
  for (const line of lines) {
    if (line.startsWith("## ") && current.length > 0) {
      blocks.push(current.join("\n"));
      current = [line];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current.join("\n"));
  return blocks;
}

function renderBlock(markdown) {
  const rawHtml = marked.parse(markdown);
  const safe = sanitizeHtml(rawHtml);
  return safe.replace(/<h2>(.*?)<\/h2>/g, (_m, text) => `<h2 id="${slugify(text)}">${text}</h2>`);
}

export async function generateMetadata({ params }) {
  const post = await getPost(params.slug);
  if (!post || !post.published) {
    return { title: "Post not found — MentorsPath", robots: { index: false, follow: false } };
  }
  const url = `${SITE_URL}/blog/${post.slug}`;
  return {
    title: `${post.title} — MentorsPath`,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: "article",
      publishedTime: post.createdAt,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const post = await getPost(params.slug);
  if (!post || !post.published) {
    notFound();
  }

  const minutes = readingTime(post.content);
  const toc = extractHeadings(post.content);
  const blocks = splitIntoBlocks(post.content);

  let recentPosts = [];
  try {
    recentPosts = await prisma.post.findMany({
      where: { published: true, NOT: { slug: post.slug } },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, slug: true, title: true },
    });
  } catch {
    recentPosts = [];
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.createdAt,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    author: { "@type": "Organization", name: "MentorsPath" },
  };
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 1080 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span>{" "}
              <a href="/blog">Blog</a> <span aria-hidden="true">/</span>{" "}
              <span>{post.title}</span>
            </nav>

            <div className="post-layout">
              <article className="post-card">
                <span className="eyebrow">Blog</span>
                <h1 style={{ marginTop: 10, marginBottom: 10, fontSize: "clamp(26px, 4vw, 34px)" }}>{post.title}</h1>

                <div className="post-meta">
                  <span>{formatDate(post.createdAt)}</span>
                  <span className="dot" aria-hidden="true" />
                  <span>{minutes} min read</span>
                </div>

                <div className="blog-content" style={{ marginTop: 24 }}>
                  {blocks.map((block, i) => (
                    <div key={i} dangerouslySetInnerHTML={{ __html: renderBlock(block) }} />
                  ))}
                </div>

                <div className="blog-cta">
                  <h4>Looking for a Home Tutor in Rohini?</h4>
                  <p>Post your tuition requirement free or browse verified home and online tutors on MentorsPath.</p>
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                    <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">Post Tuition Requirement</a>
                    <a href="/find-tutors" className="btn btn-ghost btn-sm">Find Tutors</a>
                  </div>
                </div>
              </article>

              <aside className="post-sidebar">
                {toc.length > 0 && (
                  <div className="sidebar-card">
                    <h5>On This Page</h5>
                    {toc.map((item, i) => {
                      const num = i + 1 < 10 ? `0${i + 1}` : `${i + 1}`;
                      return (
                        <a key={i} href={`#${item.slug}`} className="toc-link">
                          <span className="toc-num">{num}</span>
                          <span>{item.text}</span>
                        </a>
                      );
                    })}
                  </div>
                )}

                <div className="sidebar-card" style={{ textAlign: "center" }}>
                  <h5>Find a Home Tutor</h5>
                  <p style={{ fontSize: 13.5, color: "var(--ink-soft)", marginBottom: 14 }}>
                    Submit your class, subject &amp; Rohini sector to get matched with verified tutors.
                  </p>
                  <a href="/post-tuition-requirement" className="btn btn-primary btn-sm btn-block">
                    Post Requirement Free
                  </a>
                </div>

                {recentPosts.length > 0 && (
                  <div className="sidebar-card">
                    <h5>Recent Posts</h5>
                    {recentPosts.map((p) => (
                      <a key={p.id} href={`/blog/${p.slug}`} className="recent-post-link">
                        {p.title}
                      </a>
                    ))}
                  </div>
                )}
              </aside>
            </div>

            <div style={{ marginTop: 24 }}>
              <a href="/blog" className="btn btn-ghost">Back to Blog</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
