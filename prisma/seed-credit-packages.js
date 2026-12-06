const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Prices paise mein (₹49 = 4900). Dobara chalane par purane packages overwrite nahi hote.
const PACKAGES = [
  { code: "PARENT_5", creditType: "PARENT", credits: 5, pricePaise: 4900, sortOrder: 1 },
  { code: "PARENT_10", creditType: "PARENT", credits: 10, pricePaise: 9900, sortOrder: 2 },
  { code: "TEACHER_5", creditType: "TEACHER", credits: 5, pricePaise: 19900, sortOrder: 1 },
];

async function main() {
  for (const p of PACKAGES) {
    await prisma.creditPackage.upsert({
      where: { code: p.code },
      update: {},
      create: { ...p, active: true },
    });
  }
  console.log(`Credit packages ready: ${PACKAGES.map((p) => p.code).join(", ")}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());