import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { collectionSchema } from "@/lib/validators";
import { slugify } from "@/lib/photo-helpers";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = collectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid collection" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.name);
    const existing = await prisma.collection.findFirst({
      where: { OR: [{ slug }, { name: parsed.data.name }] },
    });
    if (existing) {
      return NextResponse.json({ error: "Collection already exists" }, { status: 409 });
    }

    const collection = await prisma.collection.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        isFeatured: parsed.data.isFeatured ?? false,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "CREATE_COLLECTION",
        entityType: "Collection",
        entityId: collection.id,
        details: `Created collection "${collection.name}"`,
      },
    });

    return NextResponse.json({ collection }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to create collection" }, { status: 500 });
  }
}
