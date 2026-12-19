import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import {
  STAKEHOLDER_CATEGORIES,
  type ImageManifest,
  type ManifestImage,
  type StakeholderSlug,
} from "@/types/v2v";

const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function formatTitle(categoryTitle: string, filename: string, index: number): string {
  const base = path.parse(filename).name;
  const wa = base.match(/WhatsApp Image (\d{4}-\d{2}-\d{2}) at (\d{2}\.\d{2}\.\d{2})/i);
  if (wa) {
    return `${categoryTitle} #${index} (${wa[1]})`;
  }
  const clean = base.replace(/[-_]+/g, " ").trim();
  return clean ? `${categoryTitle} – ${clean}` : `${categoryTitle} #${index}`;
}

async function collectFilesRecursive(dir: string): Promise<string[]> {
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFilesRecursive(full)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTS.has(ext)) {
        files.push(full);
      }
    }
  }
  return files;
}

export async function buildImageManifest(
  rootDir: string = process.cwd()
): Promise<ImageManifest> {
  const thumbDir = path.join(rootDir, "public", "v2v-thumbs");
  const dataDir = path.join(rootDir, "data");
  await fsp.mkdir(thumbDir, { recursive: true });
  await fsp.mkdir(dataDir, { recursive: true });

  const images: ManifestImage[] = [];
  const counts: Record<StakeholderSlug, number> = {
    students: 0,
    farmers: 0,
    "bulk-buyers": 0,
    msme: 0,
    customers: 0,
  };

  for (const cat of STAKEHOLDER_CATEGORIES) {
    let idx = 0;
    for (const folderName of cat.folderNames) {
      const folderPath = path.join(rootDir, folderName);
      if (!fs.existsSync(folderPath)) continue;

      const filePaths = await collectFilesRecursive(folderPath);
      filePaths.sort();

      for (const fullPath of filePaths) {
        try {
          const stat = await fsp.stat(fullPath);
          const buffer = await fsp.readFile(fullPath);
          const meta = await sharp(buffer).rotate().metadata();
          if (!meta.width || !meta.height) continue;

          idx++;
          const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
          const id = crypto
            .createHash("sha256")
            .update(relPath)
            .digest("hex")
            .slice(0, 16);

          const thumbFile = `${id}.webp`;
          const thumbOut = path.join(thumbDir, thumbFile);

          if (!fs.existsSync(thumbOut)) {
            await sharp(buffer)
              .rotate()
              .resize({
                width: 800,
                height: 800,
                fit: "inside",
                withoutEnlargement: true,
              })
              .webp({ quality: 84 })
              .toFile(thumbOut);
          }

          images.push({
            id,
            category: cat.slug,
            title: formatTitle(cat.shortTitle, path.basename(fullPath), idx),
            filename: path.basename(fullPath),
            sourceFolder: folderName,
            originalUrl: `/api/v2v-media?id=${id}`,
            thumbnailUrl: `/v2v-thumbs/${thumbFile}`,
            width: meta.width,
            height: meta.height,
            fileSize: stat.size,
          });
          counts[cat.slug]++;
        } catch {
          // Gracefully skip invalid or unreadable files
        }
      }
    }
  }

  const manifest: ImageManifest = {
    generatedAt: new Date().toISOString(),
    totalImages: images.length,
    counts,
    images,
  };

  await fsp.writeFile(
    path.join(dataDir, "image-manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf-8"
  );

  return manifest;
}

export function getImageManifestSync(rootDir: string = process.cwd()): ImageManifest {
  const manifestPath = path.join(rootDir, "data", "image-manifest.json");
  if (fs.existsSync(manifestPath)) {
    const raw = fs.readFileSync(manifestPath, "utf-8");
    return JSON.parse(raw) as ImageManifest;
  }
  return {
    generatedAt: new Date().toISOString(),
    totalImages: 0,
    counts: {
      students: 0,
      farmers: 0,
      "bulk-buyers": 0,
      msme: 0,
      customers: 0,
    },
    images: [],
  };
}
