import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { getImageManifestSync } from "@/lib/manifest";
import {
  getAllReviews,
  getAllReviewsSummary,
  getReviewsForCategory,
} from "@/lib/testimonials";

describe("V2V Tech Image Manifest", () => {
  it("connects all five stakeholder folders and indexes all valid images", () => {
    const manifest = getImageManifestSync(process.cwd());
    expect(manifest.totalImages).toBe(82);
    expect(manifest.counts.students).toBe(16);
    expect(manifest.counts.farmers).toBe(7);
    expect(manifest.counts["bulk-buyers"]).toBe(23);
    expect(manifest.counts.msme).toBe(16);
    expect(manifest.counts.customers).toBe(20);

    for (const img of manifest.images) {
      const thumbPath = path.join(
        process.cwd(),
        "public",
        img.thumbnailUrl.replace(/^\//, "")
      );
      expect(fs.existsSync(thumbPath)).toBe(true);
    }
  });
});

describe("V2V Tech 95-Review Evidence Integrity", () => {
  it("contains exactly 95 total reviews with exact per-category counts", () => {
    const summary = getAllReviewsSummary();
    expect(summary.total).toBe(95);
    expect(summary.counts.students).toBe(30);
    expect(summary.counts.farmers).toBe(7);
    expect(summary.counts["bulk-buyers"]).toBe(23);
    expect(summary.counts.customers).toBe(20);
    expect(summary.counts.msme).toBe(15);
  });

  it("ensures zero duplicate review titles or descriptions across all 95 reviews", () => {
    const all = getAllReviews();
    expect(all.length).toBe(95);
    expect(new Set(all.map((r) => r.id)).size).toBe(95);
    expect(new Set(all.map((r) => r.title)).size).toBe(95);
    expect(new Set(all.map((r) => r.review)).size).toBe(95);
  });

  it("ensures every review has a category-matched original photograph with zero cross-category mismatches", () => {
    const manifest = getImageManifestSync(process.cwd());
    const manifestMap = new Map(manifest.images.map((m) => [m.id, m]));

    for (const cat of [
      "students",
      "farmers",
      "bulk-buyers",
      "customers",
      "msme",
    ] as const) {
      const reviews = getReviewsForCategory(cat);
      for (const rev of reviews) {
        const img = manifestMap.get(rev.evidenceImageId);
        expect(img).toBeDefined();
        expect(img?.category).toBe(cat);
        const thumbPath = path.join(
          process.cwd(),
          "public",
          rev.evidenceThumbnail.replace(/^\//, "")
        );
        expect(fs.existsSync(thumbPath)).toBe(true);
      }
    }
  });
});
