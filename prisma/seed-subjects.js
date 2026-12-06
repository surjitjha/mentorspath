const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const SUBJECTS = {
  School: [
    "Mathematics", "Science", "Physics", "Chemistry", "Biology", "Social Science",
    "History", "Geography", "Political Science", "Economics", "Accountancy",
    "Business Studies", "Computer Science", "Environmental Studies", "General Knowledge",
  ],
  "Higher Education": [
    "BCA", "MCA", "B.Com", "M.Com", "BA", "MA", "MBA", "B.Sc", "Statistics",
    "Data Structures & Algorithms",
  ],
  "Competitive Exams": [
    "UGC NET Paper 1", "UGC NET Commerce", "UGC NET Economics", "UGC NET Management",
    "CUET", "SSC", "Banking Exams",
  ],
  Skills: ["Coding for Kids", "Python", "Basic Computer", "Spoken English", "Public Speaking"],
};

const LANGUAGES = [
  "English", "Hindi", "Sanskrit", "French", "German", "Spanish",
  "Punjabi", "Urdu", "Bengali", "Tamil", "Telugu", "Marathi", "Gujarati",
];

const LEGACY_PREFIXES = ["cbse-", "ignou-", "du-sol-", "ugc-net-", "skills-"];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  let count = 0;

  for (const [category, names] of Object.entries(SUBJECTS)) {
    for (const name of names) {
      const slug = `subject-${slugify(name)}`;
      await prisma.subject.upsert({
        where: { slug },
        update: { name, category, kind: "subject" },
        create: { slug, name, category, kind: "subject", status: "approved" },
      });
      count++;
    }
  }

  for (const name of LANGUAGES) {
    const slug = `language-${slugify(name)}`;
    await prisma.subject.upsert({
      where: { slug },
      update: { name, category: "Languages", kind: "language" },
      create: { slug, name, category: "Languages", kind: "language", status: "approved" },
    });
    count++;
  }

  // Purane (class-wise) subjects delete nahi karte, sirf archive karte hain (data safe)
  const archived = await prisma.subject.updateMany({
    where: {
      status: "approved",
      OR: LEGACY_PREFIXES.map((p) => ({ slug: { startsWith: p } })),
    },
    data: { status: "archived" },
  });

  console.log(`Seeded ${count} subjects/languages. Archived ${archived.count} old subjects.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());