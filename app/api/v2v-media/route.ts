import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getImageManifestSync } from "@/lib/manifest";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing image id" }, { status: 400 });
    }

    const manifest = getImageManifestSync(process.cwd());
    const item = manifest.images.find((img) => img.id === id);
    if (!item) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    const rootDir = path.resolve(process.cwd());
    const resolved = path.resolve(rootDir, item.sourceFolder, item.filename);

    // Search recursively inside sourceFolder if nested
    let targetPath = resolved;
    if (!fs.existsSync(targetPath)) {
      const folderRoot = path.resolve(rootDir, item.sourceFolder);
      const stack = [folderRoot];
      targetPath = "";
      while (stack.length > 0) {
        const dir = stack.pop()!;
        const entries = await fsp.readdir(dir, { withFileTypes: true });
        for (const e of entries) {
          const full = path.join(dir, e.name);
          if (e.isDirectory()) stack.push(full);
          else if (e.isFile() && e.name === item.filename) {
            targetPath = full;
            break;
          }
        }
        if (targetPath) break;
      }
    }

    if (!targetPath || !targetPath.startsWith(rootDir + path.sep)) {
      return NextResponse.json({ error: "Media unavailable" }, { status: 404 });
    }

    const data = await fsp.readFile(targetPath);
    const ext = path.extname(item.filename).toLowerCase();
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] ?? "image/jpeg",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "Content-Disposition": `inline; filename="${encodeURIComponent(item.filename)}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Media unavailable" }, { status: 404 });
  }
}
