import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import AdUnit from "@/components/AdUnit";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Blog — Study Tips, IGNOU Guides & CBSE Maths Help | MentorsPath",
  description: "IGNOU assignment tips, CBSE Maths guides, and exam strategies to help you study smarter.",
};

function readingTime(text) {
  var words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function BlogPage() {
  var posts = [];
  try {
    posts = await prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    posts = [];
  }

  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 800 }}>
            <span className="eyebrow">Blog</span>
            <h2 style={{ marginTop: 10, marginBottom: 24 }}>Study Tips &amp; Guides</h2>

            {posts.length === 0 ? (
              <div className="empty-state">
                <div className="ico">write</div>
                <p>No posts yet. Add your first one from the admin dashboard.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {posts.map(function (post, index) {
                  var postUrl = "/blog/" + post.slug;
                  var minutes = readingTime(post.content);
                  var showAdAfter = (index + 1) % 3 === 0 && index !== posts.length - 1;

                  return (
                    <div key={post.id}>
                      <a href={postUrl} className="p-card" style={{ display: "block", textDecoration: "none" }}>
                        <div className="post-meta" style={{ marginBottom: 8 }}>
                          <span>{formatDate(post.createdAt)}</span>
                          <span className="dot" />
                          <span>{minutes} min read</span>
                        </div>
                        <h4 style={{ fontSize: 19, marginBottom: 8 }}>{post.title}</h4>
                        <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>{post.excerpt}</p>
                      </a>

                      {showAdAfter && (
                        <div className="p-card" style={{ marginTop: 16 }}>
                          <AdUnit slot="3333333333" label={true} />
                        </div>
                      )}
                    </div>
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