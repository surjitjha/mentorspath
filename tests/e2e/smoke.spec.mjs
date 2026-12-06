import { test, expect } from "@playwright/test";

const PUBLIC_PAGES = [
  "/",
  "/find-tutors",
  "/find-tutors/maths",
  "/home-tuition-in-rohini",
  "/home-tutors-in-rohini",
  "/locations/rohini",
  "/locations/rohini/sector-15",
  "/post-tuition-requirement",
  "/become-a-tutor",
  "/how-it-works",
  "/about",
  "/contact",
  "/faq",
  "/privacy",
  "/terms",
  "/disclaimer",
];

test.describe("Public Pages, SEO & Responsive Smoke", () => {
  for (const path of PUBLIC_PAGES) {
    test(`renders ${path} cleanly with single H1 and canonical`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    });
  }

  test("robots.txt and sitemap.xml respond with expected domain and rules", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Disallow: /student");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapXml = await sitemap.text();
    expect(sitemapXml).toContain("/home-tuition-in-rohini");
    expect(sitemapXml).toContain("/locations/rohini/sector-15");
  });

  test("private routes redirect unauthenticated users to /login", async ({ page }) => {
    for (const priv of ["/student", "/teacher", "/dashboard", "/credits", "/notifications"]) {
      await page.goto(priv);
      expect(page.url()).toContain("/login");
    }
  });
});
