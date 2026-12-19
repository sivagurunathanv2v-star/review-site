import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validators";
import { slugify } from "@/lib/photo-helpers";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.name);
    const existing = await prisma.category.findFirst({
      where: { OR: [{ slug }, { name: parsed.data.name }] },
    });
    if (existing) {
      return NextResponse.json({ error: "Category already exists" }, { status: 409 });
    }

    const category = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        icon: parsed.data.icon ?? "Images",
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "CREATE_CATEGORY",
        entityType: "Category",
        entityId: category.id,
        details: `Created category "${category.name}"`,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
