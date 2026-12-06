import test from "node:test";
import assert from "node:assert/strict";
import { computeTeacherCompletion } from "../../src/lib/teacher-completion.js";
import { ROHINI_SECTOR_PAGES, SUBJECT_PAGES } from "../../src/lib/seo-pages.js";

test("computeTeacherCompletion calculates 100% when all criteria are satisfied", () => {
  const res = computeTeacherCompletion({
    profile: {
      headline: "CBSE Maths Tutor in Rohini",
      bio: "A".repeat(120),
      qualification: "M.Sc. Mathematics, B.Ed",
      city: "Delhi",
      locality: "Rohini Sector 15",
      classes: ["Class 10"],
      availability: "Weekdays 5-8 PM",
    },
    phone: "9876543210",
    subjectCount: 1,
    mediumCount: 1,
    validRates: true,
  });
  assert.equal(res.percent, 100);
  assert.equal(res.missing.length, 0);
});

test("SEO subject and Rohini sector pages contain unique metadata and valid slugs", () => {
  const sectorSlugs = Object.keys(ROHINI_SECTOR_PAGES);
  assert.ok(sectorSlugs.includes("sector-7"));
  assert.ok(sectorSlugs.includes("sector-15"));
  assert.ok(sectorSlugs.includes("sector-31"));
  const titles = new Set(Object.values(ROHINI_SECTOR_PAGES).map((p) => p.title));
  assert.equal(titles.size, sectorSlugs.length);

  const subjectSlugs = Object.keys(SUBJECT_PAGES);
  assert.ok(subjectSlugs.includes("maths"));
  assert.ok(subjectSlugs.includes("science"));
  assert.ok(subjectSlugs.includes("accountancy"));
});
