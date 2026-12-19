import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            photos: {
              where: { isActive: true, isDuplicate: false },
            },
          },
        },
        photos: {
          where: { isActive: true, isDuplicate: false },
          take: 1,
          orderBy: { createdAt: "desc" },
          select: { thumbnailUrl: true },
        },
      },
    });

    return NextResponse.json({
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        icon: c.icon,
        photoCount: c._count.photos,
        coverImage: c.photos[0]?.thumbnailUrl ?? null,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
  }
}
