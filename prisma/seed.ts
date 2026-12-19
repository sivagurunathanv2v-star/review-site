import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { indexWorkspacePhotos } from "../lib/indexer";

const DEFAULT_CATEGORIES = [
  {
    name: "Nature and Landscapes",
    slug: "nature-and-landscapes",
    description: "Scenic vistas, forests, mountains, waterways, and natural beauty.",
    icon: "Mountain",
  },
  {
    name: "Agriculture",
    slug: "agriculture",
    description: "Farms, crops, harvests, and rural agricultural life.",
    icon: "Sprout",
  },
  {
    name: "Wildlife",
    slug: "wildlife",
    description: "Animals, birds, and biodiversity in their habitats.",
    icon: "Bird",
  },
  {
    name: "Architecture",
    slug: "architecture",
    description: "Buildings, interiors, structural design, and urban spaces.",
    icon: "Building2",
  },
  {
    name: "Heritage and Culture",
    slug: "heritage-and-culture",
    description: "Temples, monuments, traditions, and cultural expressions.",
    icon: "Landmark",
  },
  {
    name: "Technology",
    slug: "technology",
    description: "Innovation, MSME showcases, equipment, and digital craftsmanship.",
    icon: "Cpu",
  },
  {
    name: "Campus Life",
    slug: "campus-life",
    description: "Student visits, academic moments, and campus activities.",
    icon: "GraduationCap",
  },
  {
    name: "Events",
    slug: "events",
    description: "Exhibitions, buyer meets, ceremonies, and gatherings.",
    icon: "CalendarDays",
  },
  {
    name: "People and Portraits",
    slug: "people-and-portraits",
    description: "Customer stories, candid portraits, and human moments.",
    icon: "Users",
  },
  {
    name: "Miscellaneous",
    slug: "miscellaneous",
    description: "Other noteworthy photographs from the archive.",
    icon: "Images",
  },
];

async function main() {
  console.log("Seeding categories...");
  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
      },
      create: cat,
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@photoreview.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@PhotoReview2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "PhotoReview Admin",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      bio: "Platform administrator and gallery curator.",
    },
  });

  console.log("Running automatic workspace photo discovery...");
  const indexResult = await indexWorkspacePhotos(process.cwd());
  console.log("Seed & photo discovery summary:", indexResult);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
