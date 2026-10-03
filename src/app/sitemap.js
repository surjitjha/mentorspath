import { prisma } from "@/lib/prisma";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mentorspath.com";

export default async function sitemap() {
  var staticPages = [
    { url: SITE_URL + "/", changeFrequency: "weekly", priority: 1 },
    { url: SITE_URL + "/products", changeFrequency: "weekly", priority: 0.9 },
    { url: SITE_URL + "/tutor", changeFrequency: "monthly", priority: 0.8 },
    { url: SITE_URL + "/blog", changeFrequency: "weekly", priority: 0.8 },
    { url: SITE_URL + "/about", changeFrequency: "yearly", priority: 0.5 },
    { url: SITE_URL + "/terms", changeFrequency: "yearly", priority: 0.3 },
    { url: SITE_URL + "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { url: SITE_URL + "/refund-policy", changeFrequency: "yearly", priority: 0.3 },
  ];

  var postPages = [];
  var productPages = [];

  try {
    var posts = await prisma.post.findMany({ where: { published: true } });
    postPages = posts.map(function (post) {
      return {
        url: SITE_URL + "/blog/" + post.slug,
        lastModified: post.createdAt,
        changeFrequency: "monthly",
        priority: 0.7,
      };
    });
  } catch (err) {
    postPages = [];
  }

  try {
    var products = await prisma.product.findMany({ where: { active: true } });
    productPages = products.map(function () {
      return {
        url: SITE_URL + "/products",
        changeFrequency: "weekly",
        priority: 0.6,
      };
    });
  } catch (err) {
    productPages = [];
  }

  return staticPages.concat(postPages).concat(productPages);
}