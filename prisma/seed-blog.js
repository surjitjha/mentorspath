const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function upsertPost(data) {
  var existing = await prisma.post.findFirst({ where: { slug: data.slug } });
  if (existing) {
    await prisma.post.delete({ where: { id: existing.id } });
  }
  await prisma.post.create({ data: data });
  console.log("Created:", data.slug);
}

async function main() {
  await upsertPost({
    slug: "ignou-assignment-tips",
    title: "IGNOU Assignment Submission: The Complete Guide (2026)",
    excerpt: "Everything you need to know about submitting your IGNOU TEE assignments correctly and on time, including common mistakes that lead to rejection.",
    published: true,
    content:
"If you are enrolled in an IGNOU programme, assignment submission is not optional. Your Term-End Examination (TEE) score alone will not get you through a course. Continuous assessment through assignments carries real weight, and getting the process wrong can cost you a full term.\n\n" +
"This guide walks through everything you need to know: deadlines, format, common rejection reasons, and how to actually study from solved assignments the right way.\n\n" +
"## Why Assignments Matter More Than Students Realise\n\n" +
"IGNOU's evaluation system splits your final result between Term-End Examination marks and assignment marks. In most programmes, you must score a minimum in your assignments simply to be **eligible to sit for the TEE** that term. Missing this cutoff means your exam attempt does not count at all.\n\n" +
"This is the part that catches new students off guard. Many treat assignments as a formality and focus all their energy on last-minute exam revision, only to find out later that they were never eligible to appear for the exam in the first place.\n\n" +
"## Know Your Deadlines Before You Know Your Answers\n\n" +
"IGNOU publishes assignment questions on its official website at the start of every session, along with a submission deadline for that term. These deadlines differ by programme and session, so always check the current schedule for your specific course code on the official IGNOU portal.\n\n" +
"A safe rule of thumb: **submit at least one to two weeks before the official deadline.** Study centres get flooded close to the cutoff, and processing delays are common.\n\n" +
"## The Five Most Common Reasons Assignments Get Rejected\n\n" +
"1. **Missing or incorrect enrollment details.** Your enrollment number, programme code, course code, and study centre code must appear clearly on the first page.\n" +
"2. **Wrong assignment for the session.** Submitting a solved assignment based on an outdated question paper will not be accepted.\n" +
"3. **Word limit violations.** Examiners value precision over length.\n" +
"4. **Wrong format** (typed where handwritten is required, or vice versa).\n" +
"5. **Missing signature or declaration** on the cover page.\n\n" +
"## How to Actually Use Solved Assignments\n\n" +
"Solved assignments, like the ones we provide, are meant to be a **reference and study aid**, not something to copy word for word. Study centres do check for identical submissions across students.\n\n" +
"The right way to use one is to read it to understand the structure and depth expected, then write your own version in your own words. This protects you from rejection, and more importantly, means you actually retain the material for your exam.\n\n" +
"## A Simple Pre-Submission Checklist\n\n" +
"- Is this the correct, current-session assignment for your course code?\n" +
"- Is your enrollment number correct and legible?\n" +
"- Are your answers within the suggested word limit?\n" +
"- Have you signed the declaration on the cover page?\n" +
"- Do you have a photocopy or scanned copy saved for your records?\n\n" +
"## Final Thought\n\n" +
"Assignment submission feels like paperwork until the day it decides whether you are even allowed to sit for your exam. Treat the deadline as seriously as the exam itself, and use solved assignments to learn the material rather than to skip learning it.",
  });

  await upsertPost({
    slug: "cbse-maths-score-90-plus",
    title: "How to Score 90+ in CBSE Class 10 Maths (Even If You Are Weak Right Now)",
    excerpt: "A realistic, step-by-step study approach for CBSE Class 10 Maths, built for students who feel behind and want a genuine turnaround before the board exam.",
    published: true,
    content:
"Every year, thousands of Class 10 students walk into their board exam hall convinced they are simply not a Maths person. Most of them are wrong. Maths at this level rewards a specific kind of preparation more than raw talent, and that preparation is learnable.\n\n" +
"This guide is written for the student who is currently scoring somewhere between 40 and 70 percent and genuinely wants to cross 90.\n\n" +
"## Start With the Weightage, Not the Textbook Order\n\n" +
"The CBSE Class 10 Maths paper is not equally weighted across chapters. **Algebra, Trigonometry, and Coordinate Geometry** together make up a large share of the total marks nearly every year.\n\n" +
"Check the current year's official CBSE marking scheme to confirm exact weightage for your session.\n\n" +
"## Fix Your Foundation in Trigonometry First\n\n" +
"Trigonometry causes more panic than almost any other chapter, but it is also one of the most mechanical once you understand the logic. Most students fail here because they never properly memorised the basic ratios.\n\n" +
"Spend one focused session simply drilling sine, cosine, and tangent values for standard angles until they are automatic.\n\n" +
"## Stop Reading Solutions, Start Writing Them\n\n" +
"Reading a solved example feels like progress, but it is not the same skill as producing that solution yourself under time pressure.\n\n" +
"For every concept, solve at least five problems with the book closed, checking your answer only after you finish. This single change is usually what separates a 65 percent student from a 90 percent student.\n\n" +
"## Use Previous Year Papers as Your Real Textbook\n\n" +
"Previous years' board papers tell you exactly how CBSE tends to frame questions on each topic. Working through the last five to seven years of papers is one of the highest-value uses of your remaining time.\n\n" +
"## Build a Two-Month Study Plan\n\n" +
"- **Weeks 1-2:** Rebuild your weakest two chapters\n" +
"- **Weeks 3-4:** Cover remaining high-weightage chapters, closed-book\n" +
"- **Weeks 5-6:** Full previous year papers under timed conditions\n" +
"- **Final 2 weeks:** Revise formulas daily, redo only wrong questions\n\n" +
"## Do Not Underestimate Presentation\n\n" +
"CBSE Maths answers are evaluated with **step-marking**, meaning you earn marks for correct method even if your final answer is wrong. Always show your working and box your final answer.\n\n" +
"## The Honest Truth About Improvement\n\n" +
"Going from a weak position to 90+ in Maths is genuinely achievable in two to three months of focused, closed-book practice. Thirty minutes of real problem-solving every day will outperform one exhausting six-hour session once a week.\n\n" +
"If you keep getting stuck at the same type of problem, that is usually a sign you need someone to walk through your specific gap with you — exactly what a focused 1-on-1 session can clear up in a single class.",
  });
}

main()
  .catch(function (e) {
    console.error(e);
    process.exit(1);
  })
  .finally(async function () {
    await prisma.$disconnect();
  });