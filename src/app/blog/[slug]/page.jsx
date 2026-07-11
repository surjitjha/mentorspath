import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import AdUnit from "@/components/AdUnit";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { marked } from "marked";

export const dynamic = "force-dynamic";

async function getPost(slug) {
  try {
    return await prisma.post.findUnique({ where: { slug: slug } });
  } catch (err) {
    return null;
  }
}

function readingTime(text) {
  var words = text.trim().split(/\s+/).length;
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
  var lines = markdown.split("\n");
  var headings = [];
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].indexOf("## ") === 0) {
      var text = lines[i].replace("## ", "").trim();
      headings.push({ text: text, slug: slugify(text) });
    }
  }
  return headings;
}

// Splits the markdown into chunks: [intro, section1, section2, ...]
// so we can insert an ad after the intro and another one mid-way through.
function splitIntoBlocks(markdown) {
  var lines = markdown.split("\n");
  var blocks = [];
  var current = [];
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    if (line.indexOf("## ") === 0 && current.length > 0) {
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
  var html = marked.parse(markdown);
  return html.replace(/<h2>(.*?)<\/h2>/g, function (match, text) {
    var slug = slugify(text);
    return '<h2 id="' + slug + '">' + text + "</h2>";
  });
}

export async function generateMetadata(props) {
  var post = await getPost(props.params.slug);
  if (!post) {
    return { title: "Post not found - MentorsPath" };
  }
  var url = "https://mentorspath.com/blog/" + post.slug;
  return {
    title: post.title + " - MentorsPath",
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: url,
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

export default async function BlogPostPage(props) {
  var post = await getPost(props.params.slug);

  if (!post || !post.published) {
    notFound();
  }

  var minutes = readingTime(post.content);
  var toc = extractHeadings(post.content);
  var blocks = splitIntoBlocks(post.content);
  var midIndex = Math.floor(blocks.length / 2);

  var recentPosts = [];
  try {
    recentPosts = await prisma.post.findMany({
      where: { published: true, NOT: { slug: post.slug } },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
  } catch (err) {
    recentPosts = [];
  }

  var jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.createdAt,
    author: { "@type": "Organization", name: "MentorsPath" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 1080 }}>
            <div className="breadcrumb">
              <a href="/">Home</a> <span>/</span> <a href="/blog">Blog</a> <span>/</span> <span>{post.title}</span>
            </div>

            <div className="post-layout">
              {/* MAIN CONTENT */}
              <div className="post-card">
                <span className="eyebrow">Blog</span>
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>{post.title}</h2>

                <div className="post-meta">
                  <span>{formatDate(post.createdAt)}</span>
                  <span className="dot" />
                  <span>{minutes} min read</span>
                </div>

                <div className="blog-content" style={{ marginTop: 24 }}>
                  {blocks.map(function (block, i) {
                    return (
                      <div key={i}>
                        <div dangerouslySetInnerHTML={{ __html: renderBlock(block) }} />
                        {i === 0 && <AdUnit slot="1111111111" label={true} />}
                        {i === midIndex && midIndex !== 0 && <AdUnit slot="2222222222" label={true} />}
                      </div>
                    );
                  })}
                </div>

                <div className="blog-cta">
                  <h4>Need help with your assignments?</h4>
                  <p>Browse verified IGNOU solved assignments and notes, or book a free CBSE Maths demo class.</p>
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                    <a href="/products" className="btn btn-primary btn-sm">Browse Products</a>
                    <a href="/tutor" className="btn btn-ghost btn-sm">Book Demo Class</a>
                  </div>
                </div>
              </div>

              {/* SIDEBAR — desktop only */}
              <aside className="post-sidebar">
                {toc.length > 0 && (
                  <div className="sidebar-card">
                    <h5>On This Page</h5>
                    {toc.map(function (item, i) {
                      var num = i + 1 < 10 ? "0" + (i + 1) : "" + (i + 1);
                      return (
                        <a key={i} href={"#" + item.slug} className="toc-link">
                          <span className="toc-num">{num}</span>
                          <span>{item.text}</span>
                        </a>
                      );
                    })}
                  </div>
                )}

                <div className="sidebar-card" style={{ textAlign: "center" }}>
                  <h5>Free Demo Class</h5>
                  <p style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 14 }}>
                    Struggling with a topic? Book a free 1-on-1 CBSE Maths demo class.
                  </p>
                  <a href="/tutor" className="btn btn-primary btn-sm btn-block">Book Now</a>
                </div>

                {recentPosts.length > 0 && (
                  <div className="sidebar-card">
                    <h5>Recent Posts</h5>
                    {recentPosts.map(function (p) {
                      return (
                        <a key={p.id} href={"/blog/" + p.slug} className="recent-post-link">
                          {p.title}
                        </a>
                      );
                    })}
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