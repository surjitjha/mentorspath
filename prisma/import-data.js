const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  const filePath = path.join(__dirname, "exported-data.json");
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

  var productCount = 0;
  for (const p of data.products) {
    var existing = await prisma.product.findFirst({ where: { code: p.code } });
    if (!existing) {
      var copy = Object.assign({}, p);
      delete copy.id;
      await prisma.product.create({ data: copy });
      productCount++;
    }
  }

  var postCount = 0;
  for (const post of data.posts) {
    var existingPost = await prisma.post.findFirst({ where: { slug: post.slug } });
    if (!existingPost) {
      var postCopy = Object.assign({}, post);
      delete postCopy.id;
      delete postCopy.productId;
      await prisma.post.create({ data: postCopy });
      postCount++;
    }
  }

  console.log("Imported:", productCount, "products,", postCount, "posts");
}

main()
  .catch(function (e) {
    console.error(e);
    process.exit(1);
  })
  .finally(async function () {
    await prisma.$disconnect();
  });