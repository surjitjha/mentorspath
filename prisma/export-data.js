const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany();
  const posts = await prisma.post.findMany();
  const leads = await prisma.lead.findMany();

  const data = { products, posts, leads };
  const outPath = path.join(__dirname, "exported-data.json");
  fs.writeFileSync(outPath, JSON.stringify(data, null, 2));

  console.log("Exported:", products.length, "products,", posts.length, "posts,", leads.length, "leads");
  console.log("Saved to:", outPath);
}

main()
  .catch(function (e) {
    console.error(e);
    process.exit(1);
  })
  .finally(async function () {
    await prisma.$disconnect();
  });