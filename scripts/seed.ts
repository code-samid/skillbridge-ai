/**
 * Seeds the database with categories, demo accounts, and sample listings.
 * Run with: npm run seed
 *
 * Safe to re-run — it upserts by unique fields instead of duplicating.
 */
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const CATEGORIES = [
  { name: "Development", slug: "development", description: "Web, mobile, and software engineering" },
  { name: "Design", slug: "design", description: "Branding, product, and UI/UX design" },
  { name: "Marketing", slug: "marketing", description: "Growth, SEO, and paid acquisition" },
  { name: "Translation", slug: "translation", description: "Localization and language services" },
  { name: "Accounting", slug: "accounting", description: "Bookkeeping and financial consulting" },
  { name: "Photography", slug: "photography", description: "Product and event photography" },
  { name: "Consulting", slug: "consulting", description: "Strategy and business consulting" },
  { name: "Engineering", slug: "engineering", description: "Mechanical and industrial engineering" },
];

async function seed() {
  // Dynamic imports so dotenv has already populated process.env before any
  // of these modules (which read env vars at import time, e.g. lib/db.ts) load.
  const { connectToDatabase } = await import("../src/lib/db");
  const { UserModel, BusinessModel, ProfessionalModel, ProjectModel, CategoryModel } =
    await import("../src/models");
  const { hashPassword } = await import("../src/lib/password");
  const { UserRole, ModerationStatus, ProjectStatus } = await import("../src/types");

  await connectToDatabase();
  console.log("Connected to database. Seeding…");

  const categoryDocs = await Promise.all(
    CATEGORIES.map((cat) =>
      CategoryModel.findOneAndUpdate({ slug: cat.slug }, cat, {
        upsert: true,
        new: true,
      })
    )
  );
  console.log(`Seeded ${categoryDocs.length} categories.`);

  const demoPassword = await hashPassword(process.env.DEMO_PASSWORD ?? "DemoPass123!");

  // Demo business
  const businessEmail = process.env.DEMO_BUSINESS_EMAIL ?? "demo.business@skillbridge.ai";
  let businessUser = await UserModel.findOne({ email: businessEmail });
  if (!businessUser) {
    businessUser = await UserModel.create({
      name: "Elina Saarinen",
      email: businessEmail,
      passwordHash: demoPassword,
      role: UserRole.BUSINESS,
      isVerified: true,
    });
  }
  const business = await BusinessModel.findOneAndUpdate(
    { user: businessUser._id },
    {
      user: businessUser._id,
      companyName: "Kuopio Digital Oy",
      industry: "Software & IT Services",
      description:
        "A Kuopio-based digital agency helping Nordic SMEs modernize their web presence and internal tooling.",
      location: "Kuopio, Finland",
      companySize: "11-50",
      website: "https://kuopiodigital.example.com",
    },
    { upsert: true, new: true }
  );
  console.log(`Demo business ready: ${businessEmail} / ${process.env.DEMO_PASSWORD ?? "DemoPass123!"}`);

  // Demo professional
  const proEmail = process.env.DEMO_PROFESSIONAL_EMAIL ?? "demo.pro@skillbridge.ai";
  let proUser = await UserModel.findOne({ email: proEmail });
  if (!proUser) {
    proUser = await UserModel.create({
      name: "Marja Lindqvist",
      email: proEmail,
      passwordHash: demoPassword,
      role: UserRole.PROFESSIONAL,
      isVerified: true,
    });
  }
  const devCategory = categoryDocs.find((c) => c.slug === "development");
  await ProfessionalModel.findOneAndUpdate(
    { user: proUser._id },
    {
      user: proUser._id,
      headline: "Senior React & Node.js Developer",
      bio: "Full-stack developer with 7 years of experience building SaaS products for Nordic startups and SMEs. Specializes in React, Node.js, and MongoDB.",
      skills: ["React", "Node.js", "TypeScript", "MongoDB", "Next.js"],
      categories: devCategory ? [devCategory._id] : [],
      hourlyRate: 65,
      currency: "EUR",
      location: "Tampere, Finland",
      experienceLevel: "expert",
      yearsOfExperience: 7,
      availability: "available",
      moderationStatus: ModerationStatus.APPROVED,
      ratingAverage: 4.9,
      ratingCount: 12,
    },
    { upsert: true, new: true }
  );
  console.log(`Demo professional ready: ${proEmail} / ${process.env.DEMO_PASSWORD ?? "DemoPass123!"}`);

  // A couple of sample open projects from the demo business
  const existingProjects = await ProjectModel.countDocuments({ business: business._id });
  if (existingProjects === 0 && devCategory) {
    await ProjectModel.create([
      {
        business: business._id,
        title: "Rebuild internal inventory dashboard",
        description:
          "We need our legacy jQuery inventory dashboard rebuilt as a modern React/Next.js application with real-time stock updates and CSV export.",
        category: devCategory._id,
        budgetMin: 3000,
        budgetMax: 6000,
        currency: "EUR",
        location: "Kuopio, Finland",
        isRemote: true,
        requiredSkills: ["React", "Next.js", "REST APIs"],
        status: ProjectStatus.OPEN,
        moderationStatus: ModerationStatus.APPROVED,
      },
      {
        business: business._id,
        title: "Mobile-friendly booking flow redesign",
        description:
          "Our current booking flow has a high drop-off rate on mobile. Looking for a developer to redesign and rebuild the flow with a focus on conversion.",
        category: devCategory._id,
        budgetMin: 1500,
        budgetMax: 3000,
        currency: "EUR",
        location: "Kuopio, Finland",
        isRemote: true,
        requiredSkills: ["React", "UI/UX", "A/B Testing"],
        status: ProjectStatus.OPEN,
        moderationStatus: ModerationStatus.APPROVED,
      },
    ]);
    console.log("Seeded 2 sample projects.");
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
