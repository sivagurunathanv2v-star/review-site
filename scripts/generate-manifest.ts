import { buildImageManifest } from "../lib/manifest";

async function main() {
  const manifest = await buildImageManifest(process.cwd());
  console.log("V2V Tech Image Manifest generated:", {
    totalImages: manifest.totalImages,
    counts: manifest.counts,
  });
}

main().catch((err) => {
  console.error("Failed to generate manifest:", err);
  process.exit(1);
});
