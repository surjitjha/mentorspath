// Seeds sample products so the site isn't empty on first run.
// Run with: npm run db:seed
const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

const PDF_DIR = path.join(__dirname, "..", "storage", "pdfs");

function ensureSamplePdf(filename, title) {
  fs.mkdirSync(PDF_DIR, { recursive: true });
  const full = path.join(PDF_DIR, filename);
  if (!fs.existsSync(full)) {
    // Placeholder text file standing in for a real PDF until you upload one
    // via the admin dashboard. Replace these with your real solved files.
    fs.writeFileSync(full, `Placeholder for: ${title}\nReplace this file via /admin/dashboard.`);
  }
}

async function main() {
  const products = [
    {
      code: "BEGC-132",
      title: "British Poetry — Solved Assignment",
      category: "assignment",
      description: "TEE 2026 solved assignment, IGNOU submission format.",
      price: 14900,
      mrp: 19900,
      pdfPath: "begc-132.pdf",
      featured: true,
    },
    {
      code: "BCOC-132",
      title: "Business Organisation — Solved Assignment",
      category: "assignment",
      description: "TEE 2026 solved assignment, IGNOU submission format.",
      price: 14900,
      mrp: 19900,
      pdfPath: "bcoc-132.pdf",
    },
    {
      code: "MEG-01",
      title: "British Poetry (PG) — Solved Assignment",
      category: "assignment",
      description: "TEE 2026 solved assignment for MEG learners.",
      price: 19900,
      mrp: 24900,
      pdfPath: "meg-01.pdf",
    },
    {
      code: "BSHF-101",
      title: "Foundation Course — Notes + Solved Set",
      category: "notes",
      description: "Crisp exam-focused notes with a solved practice set.",
      price: 17900,
      mrp: 22900,
      pdfPath: "bshf-101.pdf",
    },
  ];

  for (const p of products) {
    ensureSamplePdf(p.pdfPath, p.title);
    const existing = await prisma.product.findFirst({ where: { code: p.code } });
    if (!existing) {
      await prisma.product.create({ data: p });
      console.log("Created:", p.code);
    } else {
      console.log("Skipped (already exists):", p.code);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
