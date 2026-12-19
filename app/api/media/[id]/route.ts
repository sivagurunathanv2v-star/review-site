import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const photo = await prisma.photo.findUnique({
      where: { id },
      select: { storageKey: true, mimeType: true, filename: true, isActive: true },
    });

    if (!photo) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const rootDir = path.resolve(process.cwd());
    const resolvedPath = path.resolve(rootDir, photo.storageKey);

    if (!resolvedPath.startsWith(rootDir + path.sep)) {
      return NextResponse.json({ error: "Invalid media path" }, { status: 403 });
    }

    const data = await fs.readFile(resolvedPath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": photo.mimeType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "Content-Disposition": `inline; filename="${encodeURIComponent(photo.filename)}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Media file unavailable" }, { status: 404 });
  }
}
