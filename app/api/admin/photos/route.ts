import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateThumbnail } from "@/lib/indexer";
import { serializePhoto } from "@/lib/photo-helpers";

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function GET() {
  try {
    await requireAdmin();
    const photos = await prisma.photo.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        collections: {
          include: { collection: { select: { id: true, name: true, slug: true } } },
        },
      },
    });
    return NextResponse.json({ photos: photos.map(serializePhoto) });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to load photos" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const formData = await req.formData();

    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    const categoryId = (formData.get("categoryId") as string | null) || null;
    const collectionIdsRaw = (formData.get("collectionIds") as string | null) || "";
    const collectionIds = collectionIdsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const titlePrefix = (formData.get("titlePrefix") as string | null)?.trim() || "";
    const description = (formData.get("description") as string | null)?.trim() || "";
    const isFeatured = formData.get("isFeatured") === "true";

    if (files.length === 0) {
      return NextResponse.json({ error: "Select at least one image file." }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "uploads");
    const thumbnailsDir = path.join(process.cwd(), "public", "thumbnails");
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.mkdir(thumbnailsDir, { recursive: true });

    const created: unknown[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!ALLOWED_MIME.has(file.type)) {
        errors.push(`${file.name}: Unsupported file type (${file.type}).`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.push(`${file.name}: Exceeds 15 MB limit.`);
        continue;
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
      const duplicateMatch = await prisma.photo.findFirst({
        where: { sha256, isDuplicate: false },
        select: { id: true },
      });

      const meta = await sharp(buffer).rotate().metadata();
      const width = meta.width ?? 1200;
      const height = meta.height ?? 900;

      const ext = path.extname(file.name).toLowerCase() || ".jpg";
      const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
      const diskPath = path.join(uploadsDir, safeName);
      await fs.writeFile(diskPath, buffer);

      const photoId = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
      const thumbName = `${photoId}.webp`;
      await generateThumbnail(buffer, path.join(thumbnailsDir, thumbName));

      const baseTitle = path.parse(file.name).name.replace(/[-_]+/g, " ");
      const title = titlePrefix
        ? files.length > 1
          ? `${titlePrefix} #${i + 1}`
          : titlePrefix
        : baseTitle;

      const photo = await prisma.photo.create({
        data: {
          id: photoId,
          title,
          description: description || `Uploaded photograph (${width}×${height}).`,
          filename: file.name,
          storageKey: `uploads/${safeName}`,
          thumbnailUrl: `/thumbnails/${thumbName}`,
          mimeType: file.type,
          width,
          height,
          fileSize: file.size,
          sha256,
          isDuplicate: Boolean(duplicateMatch),
          duplicateOfId: duplicateMatch?.id ?? null,
          sourceFolder: "uploads",
          isFeatured,
          isActive: true,
          uploadedById: admin.id,
          categoryId: categoryId || null,
          collections:
            collectionIds.length > 0
              ? {
                  create: collectionIds.map((collectionId) => ({ collectionId })),
                }
              : undefined,
        },
      });

      created.push(serializePhoto(photo));
    }

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "UPLOAD_PHOTOS",
        entityType: "Photo",
        details: `Uploaded ${created.length} photograph(s)`,
      },
    });

    return NextResponse.json({ created, errors }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Admin upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
