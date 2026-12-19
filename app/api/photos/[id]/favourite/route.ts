import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: photoId } = await params;

    const photo = await prisma.photo.findUnique({ where: { id: photoId } });
    if (!photo) {
      return NextResponse.json({ error: "Photograph not found" }, { status: 404 });
    }

    const existing = await prisma.favourite.findUnique({
      where: { userId_photoId: { userId: user.id, photoId } },
    });

    if (existing) {
      await prisma.favourite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favourited: false });
    }

    await prisma.favourite.create({
      data: { userId: user.id, photoId },
    });
    return NextResponse.json({ favourited: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Please sign in to save favourites." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update favourite" }, { status: 500 });
  }
}
