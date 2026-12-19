import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { serializePhoto, slugify } from "@/lib/photo-helpers";
import { registerSchema, reviewSchema, categorySchema } from "@/lib/validators";
import { prisma } from "@/lib/prisma";

describe("Authentication & Security", () => {
  it("hashes and verifies passwords securely with bcrypt", async () => {
    const hash = await hashPassword("SecurePass123!");
    expect(hash).not.toBe("SecurePass123!");
    expect(await verifyPassword("SecurePass123!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens", async () => {
    const token = await signSessionToken({
      sub: "user_1",
      role: "USER",
      email: "user@example.com",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded).toEqual({
      sub: "user_1",
      role: "USER",
      email: "user@example.com",
    });
    expect(await verifySessionToken("invalid.token.value")).toBeNull();
  });

  it("enforces rate limiting per key", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});

describe("Validators & Helpers", () => {
  it("validates registration and review payloads", () => {
    expect(
      registerSchema.safeParse({
        name: "Alice",
        email: "ALICE@Example.com",
        password: "Password123",
      }).success
    ).toBe(true);

    expect(
      reviewSchema.safeParse({
        rating: 5,
        title: "Crisp lighting",
        comment: "Very sharp focus and great composition.",
      }).success
    ).toBe(true);

    expect(
      reviewSchema.safeParse({
        rating: 6,
        comment: "Invalid rating",
      }).success
    ).toBe(false);

    expect(categorySchema.safeParse({ name: "Nature" }).success).toBe(true);
  });

  it("strips private storageKey when serializing photos for clients", () => {
    const serialized = serializePhoto({
      id: "abc123",
      title: "Sample",
      storageKey: "bulk buyer/secret-path.jpeg",
      thumbnailUrl: "/thumbnails/abc123.webp",
    });
    expect("storageKey" in serialized).toBe(false);
    expect(serialized.originalUrl).toBe("/api/media/abc123");
  });

  it("creates clean URL slugs", () => {
    expect(slugify("Heritage and Culture!")).toBe("heritage-and-culture");
  });
});

describe("Database & Indexed Photos", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("indexes all 76 original photographs with generated WebP thumbnails", async () => {
    const count = await prisma.photo.count({ where: { isActive: true } });
    expect(count).toBeGreaterThanOrEqual(76);

    const sample = await prisma.photo.findFirst({ where: { isActive: true } });
    expect(sample).not.toBeNull();
    if (sample) {
      const thumbPath = path.join(
        process.cwd(),
        "public",
        sample.thumbnailUrl.replace(/^\//, "")
      );
      expect(fs.existsSync(thumbPath)).toBe(true);
    }
  });

  it("seeds default categories and folder-derived collections", async () => {
    const catCount = await prisma.category.count();
    const colCount = await prisma.collection.count();
    expect(catCount).toBeGreaterThanOrEqual(10);
    expect(colCount).toBeGreaterThanOrEqual(4);
  });
});
