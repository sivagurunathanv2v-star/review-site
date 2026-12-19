import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { indexWorkspacePhotos } from "@/lib/indexer";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const admin = await requireAdmin();
    const result = await indexWorkspacePhotos(process.cwd());

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: "INDEX_WORKSPACE_PHOTOS",
        entityType: "Photo",
        details: `Scanned ${result.scannedFiles}, indexed ${result.newlyIndexed}, duplicates ${result.duplicatesFound}`,
      },
    });

    return NextResponse.json({ result });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    return NextResponse.json({ error: "Indexing failed" }, { status: 500 });
  }
}
