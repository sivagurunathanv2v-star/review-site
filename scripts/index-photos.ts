import { indexWorkspacePhotos } from "../lib/indexer";
import { prisma } from "../lib/prisma";

async function main() {
  console.log("Scanning workspace for photographs...");
  const result = await indexWorkspacePhotos(process.cwd());
  console.log("Indexing complete:", result);
}

main()
  .catch((err) => {
    console.error("Photo indexing failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
