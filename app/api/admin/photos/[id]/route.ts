import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { photoUpdateSchema } from "@/lib/validators";
import { serializePhoto } from "@/lib/photo-helpers";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;

    const body = await req.json();
    const parsed = photoUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { title, description, categoryId, collectionIds, isFeatured, isActive } =
      parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (collectionIds !== undefined) {
        await tx.photoCollection.deleteMany({ where: { photoId: id } });
        if (collectionIds.length > 0) {
          await tx.photoCollection.createMany({
            data: collectionIds.map((collectionId) => ({ photoId: id, collectionId })),
          });
        }
      }

      return tx.photo.update({
        where: { id },
        data: {
          title,
          description: description ?? null,
          categoryId: categoryId || null,
          ...(isFeatured !== undefined ? { isFeatured } : {}),
          ...(isActive !== undefined ? { isActive } : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          collections: {
            include: { collection: { select: { id: true, name: true, slug: true } } },
          },
        },
      });
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "UPDATE_PHOTO",
        entityType: "Photo",
        entityId: id,
        details: `Updated photo "${title}"`,
      },
    });

    return NextResponse.json({ photo: serializePhoto(updated) });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to update photo" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;

    const photo = await prisma.photo.findUnique({ where: { id } });
    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    await prisma.photo.delete({ where: { id } });

    // Remove generated thumbnail
    const thumbPath = path.join(
      process.cwd(),
      "public",
      photo.thumbnailUrl.replace(/^\//, "")
    );
    await fs.unlink(thumbPath).catch(() => {});

    // Only delete physical file if it was uploaded via admin dashboard (preserve user's original folders!)
    if (photo.storageKey.startsWith("uploads/")) {
      const uploadPath = path.join(process.cwd(), photo.storageKey);
      await fs.unlink(uploadPath).catch(() => {});
    }

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "DELETE_PHOTO",
        entityType: "Photo",
        entityId: id,
        details: `Removed photo "${photo.title}" from gallery`,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to delete photo" }, { status: 500 });
  }
}
