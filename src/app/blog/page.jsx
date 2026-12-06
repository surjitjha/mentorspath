import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;
export const metadata = buildMetadata({
  title: "Blog — Home Tuition, CBSE Study Guides & Exam Tips | MentorsPath",
  description: "Helpful guides for students and parents in Rohini, Delhi on home tuition, CBSE Maths preparation, and IGNOU study tips.",
  path: "/blog",
});

function readingTime(text) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function BlogPage() {
  let posts = [];
  try {
    posts = await prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      select: { id: true, slug: true, title: true, excerpt: true, content: true, createdAt: true },
    });
  } catch {
    posts = [];
  }

  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 820 }}>
            <span className="eyebrow">Blog</span>
            <h1 style={{ marginTop: 10, marginBottom: 24, fontSize: "clamp(26px, 4vw, 34px)" }}>
              Study Tips &amp; Tuition Guides
            </h1>

            {posts.length === 0 ? (
              <div className="empty-state">
                <p>No articles published yet. Check back soon.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {posts.map((post) => {
                  const postUrl = `/blog/${post.slug}`;
                  const minutes = readingTime(post.content);

                  return (
                    <a key={post.id} href={postUrl} className="p-card" style={{ display: "block" }}>
                      <div className="post-meta" style={{ marginBottom: 8 }}>
                        <span>{formatDate(post.createdAt)}</span>
                        <span className="dot" aria-hidden="true" />
                        <span>{minutes} min read</span>
                      </div>
                      <h2 style={{ fontSize: 20, marginBottom: 8 }}>{post.title}</h2>
                      <p style={{ color: "var(--ink-soft)", fontSize: 14.5 }}>{post.excerpt}</p>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
