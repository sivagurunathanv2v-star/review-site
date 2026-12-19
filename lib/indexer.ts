import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { prisma } from "./prisma";

export const SUPPORTED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
]);

const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "public",
  "prisma",
  "app",
  "components",
  "lib",
  "services",
  "scripts",
  "types",
  "tests",
  ".vscode",
]);

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const FOLDER_TO_CATEGORY_SLUG: Record<string, string> = {
  "bulk buyer": "events",
  "customer reveiw": "people-and-portraits",
  "customer review": "people-and-portraits",
  "delivery partner": "people-and-portraits",
  "farmer review": "agriculture",
  msme: "technology",
  "students visit": "campus-life",
  nature: "nature-and-landscapes",
  agriculture: "agriculture",
  wildlife: "wildlife",
  architecture: "architecture",
  heritage: "heritage-and-culture",
};

const FOLDER_TO_COLLECTION: Record<
  string,
  { name: string; slug: string; description: string }
> = {
  "bulk buyer": {
    name: "Bulk Buyer Showcase",
    slug: "bulk-buyer-showcase",
    description: "Photographs captured during bulk buyer visits and wholesale product reviews.",
  },
  "customer reveiw": {
    name: "Customer Reviews & Visits",
    slug: "customer-reviews",
    description: "Authentic customer visit moments and product review sessions.",
  },
  "delivery partner": {
    name: "Delivery Partners",
    slug: "delivery-partners",
    description: "Field logistics, dispatch, and delivery partner collaboration moments.",
  },
  "farmer review": {
    name: "Farmer Reviews",
    slug: "farmer-reviews",
    description: "Direct farmer feedback, field visits, and agricultural community reviews.",
  },
  msme: {
    name: "MSME & Industry",
    slug: "msme-industry",
    description: "Micro, Small and Medium Enterprise engagement and showcase photographs.",
  },
  "students visit": {
    name: "Students Visit",
    slug: "students-visit",
    description: "Campus and educational student visit highlights.",
  },
};

export interface IndexResult {
  scannedFiles: number;
  newlyIndexed: number;
  duplicatesFound: number;
  skippedExisting: number;
  removedMissing: number;
  errors: string[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatPhotoTitle(filename: string, folderName: string, indexInFolder: number): string {
  const base = path.parse(filename).name;
  // Clean up WhatsApp-style names into readable titles
  const waMatch = base.match(/WhatsApp Image (\d{4}-\d{2}-\d{2}) at (\d{2}\.\d{2}\.\d{2})(?: \((\d+)\))?/i);
  const folderLabel =
    folderName === "root"
      ? "Gallery"
      : folderName
          .replace(/reveiw/i, "Review")
          .replace(/\b\w/g, (c) => c.toUpperCase());

  if (waMatch) {
    const [, date, time] = waMatch;
    const formattedTime = time.replace(/\./g, ":");
    return `${folderLabel} #${indexInFolder} (${date} ${formattedTime})`;
  }

  return base
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

async function walkImages(rootDir: string, currentDir: string): Promise<string[]> {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(currentDir, entry.name);

    if (entry.isDirectory()) {
      if (currentDir === rootDir && IGNORED_DIRS.has(entry.name)) {
        continue;
      }
      if (entry.name === "node_modules" || entry.name === ".next") {
        continue;
      }
      const nested = await walkImages(rootDir, fullPath);
      results.push(...nested);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTENSIONS.has(ext)) {
        results.push(fullPath);
      }
    }
  }

  return results;
}

export async function indexWorkspacePhotos(
  rootDir: string = process.cwd()
): Promise<IndexResult> {
  const thumbnailsDir = path.join(rootDir, "public", "thumbnails");
  await fs.mkdir(thumbnailsDir, { recursive: true });

  const imagePaths = await walkImages(rootDir, rootDir);
  const result: IndexResult = {
    scannedFiles: imagePaths.length,
    newlyIndexed: 0,
    duplicatesFound: 0,
    skippedExisting: 0,
    removedMissing: 0,
    errors: [],
  };

  const foundRelativePaths = new Set(
    imagePaths.map((p) => path.relative(rootDir, p).replace(/\\/g, "/"))
  );

  const categories = await prisma.category.findMany();
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
  const folderCounters = new Map<string, number>();

  for (const fullPath of imagePaths) {
    const relativePath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
    try {
      const existing = await prisma.photo.findUnique({
        where: { storageKey: relativePath },
      });

      if (existing) {
        // Ensure thumbnail still exists
        const thumbDiskPath = path.join(
          rootDir,
          "public",
          existing.thumbnailUrl.replace(/^\//, "")
        );
        try {
          await fs.access(thumbDiskPath);
        } catch {
          await generateThumbnail(fullPath, thumbDiskPath);
        }
        result.skippedExisting++;
        continue;
      }

      const buffer = await fs.readFile(fullPath);
      const stat = await fs.stat(fullPath);
      const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");

      const duplicateMatch = await prisma.photo.findFirst({
        where: { sha256, isDuplicate: false },
        select: { id: true },
      });

      const isDuplicate = Boolean(duplicateMatch);
      if (isDuplicate) {
        result.duplicatesFound++;
      }

      const meta = await sharp(buffer).rotate().metadata();
      const width = meta.width ?? 1200;
      const height = meta.height ?? 900;
      const ext = path.extname(fullPath).toLowerCase();
      const mimeType = MIME_MAP[ext] ?? "image/jpeg";

      const pathParts = relativePath.split("/");
      const folderName = pathParts.length > 1 ? pathParts[0] : "root";
      const folderKey = folderName.toLowerCase();
      const count = (folderCounters.get(folderKey) ?? 0) + 1;
      folderCounters.set(folderKey, count);

      const title = formatPhotoTitle(path.basename(fullPath), folderName, count);
      const categorySlug = FOLDER_TO_CATEGORY_SLUG[folderKey] ?? "miscellaneous";
      const category = categoryBySlug.get(categorySlug) ?? categoryBySlug.get("miscellaneous");

      const photoId = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
      const thumbFilename = `${photoId}.webp`;
      const thumbDiskPath = path.join(thumbnailsDir, thumbFilename);
      await generateThumbnail(buffer, thumbDiskPath);

      const thumbnailUrl = `/thumbnails/${thumbFilename}`;
      const collectionMeta = FOLDER_TO_COLLECTION[folderKey];
      let collectionId: string | null = null;

      if (collectionMeta) {
        const collection = await prisma.collection.upsert({
          where: { slug: collectionMeta.slug },
          update: {},
          create: {
            name: collectionMeta.name,
            slug: collectionMeta.slug,
            description: collectionMeta.description,
            coverImage: thumbnailUrl,
            isFeatured: true,
          },
        });
        collectionId = collection.id;
      } else if (folderName !== "root" && folderName !== "uploads") {
        const slug = slugify(folderName);
        if (slug) {
          const collection = await prisma.collection.upsert({
            where: { slug },
            update: {},
            create: {
              name: folderName.replace(/\b\w/g, (c) => c.toUpperCase()),
              slug,
              description: `Photographs from the ${folderName} folder.`,
              coverImage: thumbnailUrl,
              isFeatured: false,
            },
          });
          collectionId = collection.id;
        }
      }

      await prisma.photo.create({
        data: {
          id: photoId,
          title,
          description: `Original photograph from ${folderName === "root" ? "project root" : folderName.replace(/reveiw/i, "review")} (${width}×${height}).`,
          filename: path.basename(fullPath),
          storageKey: relativePath,
          thumbnailUrl,
          mimeType,
          width,
          height,
          fileSize: stat.size,
          sha256,
          isDuplicate,
          duplicateOfId: duplicateMatch?.id ?? null,
          sourceFolder: folderName,
          isFeatured: !isDuplicate && count <= 2,
          isActive: !isDuplicate,
          categoryId: category?.id ?? null,
          collections: collectionId
            ? {
                create: {
                  collectionId,
                },
              }
            : undefined,
        },
      });

      result.newlyIndexed++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`${relativePath}: ${msg}`);
    }
  }

  // Prune photos whose source files were removed from disk
  const allIndexed = await prisma.photo.findMany({
    select: { id: true, storageKey: true, thumbnailUrl: true },
  });
  for (const row of allIndexed) {
    if (!foundRelativePaths.has(row.storageKey)) {
      await prisma.photo.delete({ where: { id: row.id } });
      const thumbPath = path.join(
        rootDir,
        "public",
        row.thumbnailUrl.replace(/^\//, "")
      );
      await fs.unlink(thumbPath).catch(() => {});
      result.removedMissing++;
    }
  }

  return result;
}

export async function generateThumbnail(
  input: string | Buffer,
  outputPath: string
): Promise<void> {
  await sharp(input)
    .rotate()
    .resize({ width: 720, height: 720, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outputPath);
}
