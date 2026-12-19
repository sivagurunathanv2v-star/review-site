import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializePhoto } from "@/lib/photo-helpers";
import type { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const category = sp.get("category")?.trim() ?? "";
    const collection = sp.get("collection")?.trim() ?? "";
    const minRating = Number(sp.get("minRating") ?? "0") || 0;
    const sort = sp.get("sort") ?? "newest";
    const featured = sp.get("featured") === "true";
    const page = Math.max(1, Number(sp.get("page") ?? "1") || 1);
    const limit = Math.min(60, Math.max(1, Number(sp.get("limit") ?? "24") || 24));

    const where: Prisma.PhotoWhereInput = {
      isActive: true,
      isDuplicate: false,
    };

    if (featured) {
      where.isFeatured = true;
    }

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { sourceFolder: { contains: q } },
        { category: { name: { contains: q } } },
      ];
    }

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (collection && collection !== "all") {
      where.collections = {
        some: {
          collection: { slug: collection },
        },
      };
    }

    if (minRating > 0) {
      where.averageRating = { gte: minRating };
    }

    let orderBy: Prisma.PhotoOrderByWithRelationInput[] = [{ createdAt: "desc" }];
    switch (sort) {
      case "oldest":
        orderBy = [{ createdAt: "asc" }];
        break;
      case "highest":
        orderBy = [{ averageRating: "desc" }, { reviewCount: "desc" }, { createdAt: "desc" }];
        break;
      case "most_reviewed":
        orderBy = [{ reviewCount: "desc" }, { averageRating: "desc" }, { createdAt: "desc" }];
        break;
      case "most_viewed":
        orderBy = [{ viewCount: "desc" }, { createdAt: "desc" }];
        break;
      default:
        orderBy = [{ createdAt: "desc" }];
    }

    const [total, photos] = await Promise.all([
      prisma.photo.count({ where }),
      prisma.photo.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true, icon: true } },
          collections: {
            include: {
              collection: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      photos: photos.map(serializePhoto),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("GET /api/photos error:", err);
    return NextResponse.json({ error: "Failed to load photographs" }, { status: 500 });
  }
}
