import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";
import { ROHINI_SECTOR_PAGES, SUBJECT_PAGES } from "@/lib/seo-pages";

export default async function sitemap() {
  const staticPaths = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/home-tuition-in-rohini", changeFrequency: "weekly", priority: 0.95 },
    { path: "/home-tutors-in-rohini", changeFrequency: "weekly", priority: 0.9 },
    { path: "/find-tutors", changeFrequency: "daily", priority: 0.9 },
    { path: "/locations/rohini", changeFrequency: "weekly", priority: 0.9 },
    { path: "/post-tuition-requirement", changeFrequency: "weekly", priority: 0.9 },
    { path: "/become-a-tutor", changeFrequency: "monthly", priority: 0.85 },
    { path: "/how-it-works", changeFrequency: "monthly", priority: 0.7 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/about", changeFrequency: "monthly", priority: 0.6 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.6 },
    { path: "/products", changeFrequency: "weekly", priority: 0.5 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
    { path: "/disclaimer", changeFrequency: "yearly", priority: 0.3 },
    { path: "/refund-policy", changeFrequency: "yearly", priority: 0.3 },
  ];

  const staticEntries = staticPaths.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  const subjectEntries = Object.keys(SUBJECT_PAGES).map((slug) => ({
    url: `${SITE_URL}/find-tutors/${slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const sectorEntries = Object.keys(ROHINI_SECTOR_PAGES).map((sector) => ({
    url: `${SITE_URL}/locations/rohini/${sector}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  let postEntries = [];
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true, createdAt: true },
    });
    postEntries = posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt || post.createdAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch {
    postEntries = [];
  }

  return [...staticEntries, ...subjectEntries, ...sectorEntries, ...postEntries];
}
