import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { collectionSchema } from "@/lib/validators";
import { slugify } from "@/lib/photo-helpers";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = collectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid collection" }, { status: 400 });
    }

    const collection = await prisma.collection.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: slugify(parsed.data.name),
        description: parsed.data.description ?? null,
        ...(parsed.data.isFeatured !== undefined
          ? { isFeatured: parsed.data.isFeatured }
          : {}),
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "UPDATE_COLLECTION",
        entityType: "Collection",
        entityId: id,
        details: `Updated collection "${collection.name}"`,
      },
    });

    return NextResponse.json({ collection });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to update collection" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const deleted = await prisma.collection.delete({ where: { id } });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "DELETE_COLLECTION",
        entityType: "Collection",
        entityId: id,
        details: `Deleted collection "${deleted.name}"`,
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
    return NextResponse.json({ error: "Failed to delete collection" }, { status: 500 });
  }
}
