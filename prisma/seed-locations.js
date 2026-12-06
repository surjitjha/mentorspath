const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const ROHINI_LOCATIONS = [
  { slug: "rohini", city: "Delhi", area: "Rohini", name: "Rohini (All Sectors)", pincode: "110085", sortOrder: 1 },
  { slug: "rohini-sector-3", city: "Delhi", area: "Rohini", name: "Rohini Sector 3", pincode: "110085", sortOrder: 3 },
  { slug: "rohini-sector-5", city: "Delhi", area: "Rohini", name: "Rohini Sector 5", pincode: "110085", sortOrder: 5 },
  { slug: "rohini-sector-6", city: "Delhi", area: "Rohini", name: "Rohini Sector 6", pincode: "110085", sortOrder: 6 },
  { slug: "rohini-sector-7", city: "Delhi", area: "Rohini", name: "Rohini Sector 7", pincode: "110085", sortOrder: 7 },
  { slug: "rohini-sector-8", city: "Delhi", area: "Rohini", name: "Rohini Sector 8", pincode: "110085", sortOrder: 8 },
  { slug: "rohini-sector-9", city: "Delhi", area: "Rohini", name: "Rohini Sector 9", pincode: "110085", sortOrder: 9 },
  { slug: "rohini-sector-11", city: "Delhi", area: "Rohini", name: "Rohini Sector 11", pincode: "110085", sortOrder: 11 },
  { slug: "rohini-sector-13", city: "Delhi", area: "Rohini", name: "Rohini Sector 13", pincode: "110085", sortOrder: 13 },
  { slug: "rohini-sector-14", city: "Delhi", area: "Rohini", name: "Rohini Sector 14", pincode: "110085", sortOrder: 14 },
  { slug: "rohini-sector-15", city: "Delhi", area: "Rohini", name: "Rohini Sector 15", pincode: "110089", sortOrder: 15 },
  { slug: "rohini-sector-16", city: "Delhi", area: "Rohini", name: "Rohini Sector 16", pincode: "110089", sortOrder: 16 },
  { slug: "rohini-sector-17", city: "Delhi", area: "Rohini", name: "Rohini Sector 17", pincode: "110089", sortOrder: 17 },
  { slug: "rohini-sector-18", city: "Delhi", area: "Rohini", name: "Rohini Sector 18", pincode: "110089", sortOrder: 18 },
  { slug: "rohini-sector-22", city: "Delhi", area: "Rohini", name: "Rohini Sector 22", pincode: "110086", sortOrder: 22 },
  { slug: "rohini-sector-24", city: "Delhi", area: "Rohini", name: "Rohini Sector 24", pincode: "110085", sortOrder: 24 },
  { slug: "rohini-sector-25", city: "Delhi", area: "Rohini", name: "Rohini Sector 25", pincode: "110085", sortOrder: 25 },
  { slug: "rohini-sector-31", city: "Delhi", area: "Rohini", name: "Rohini Sector 31", pincode: "110042", sortOrder: 31 },
  { slug: "pitampura", city: "Delhi", area: "North West Delhi", name: "Pitampura", pincode: "110034", sortOrder: 40 },
  { slug: "prashant-vihar", city: "Delhi", area: "Rohini", name: "Prashant Vihar", pincode: "110085", sortOrder: 41 },
];

async function main() {
  for (const loc of ROHINI_LOCATIONS) {
    await prisma.location.upsert({
      where: { slug: loc.slug },
      update: { city: loc.city, area: loc.area, name: loc.name, pincode: loc.pincode, sortOrder: loc.sortOrder },
      create: { ...loc, isActive: true },
    });
  }
  console.log(`Seeded ${ROHINI_LOCATIONS.length} locations.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
