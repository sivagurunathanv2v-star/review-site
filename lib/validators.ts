import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const resetRequestSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
});

export const resetConfirmSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(60),
  bio: z.string().trim().max(300).optional().nullable(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Minimum rating is 1").max(5, "Maximum rating is 5"),
  title: z.string().trim().max(120).optional().nullable(),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters")
    .max(2000, "Review cannot exceed 2000 characters"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).optional().nullable(),
  icon: z.string().trim().max(40).optional().nullable(),
});

export const collectionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional().nullable(),
  isFeatured: z.boolean().optional(),
});

export const photoUpdateSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(1000).optional().nullable(),
  categoryId: z.string().optional().nullable(),
  collectionIds: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const moderationSchema = z.object({
  status: z.enum(["APPROVED", "PENDING", "REJECTED", "HIDDEN"]),
});
