import { z } from "zod";

export const createLinkSchema = z.object({
  url: z.string().url("Must be a valid URL"),
});

export const bulkCreateSchema = z.object({
  urls: z
    .array(z.string().url("Each entry must be a valid URL"))
    .min(1, "At least one URL is required")
    .max(100, "Maximum 100 URLs allowed"),
});

export const listLinksSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  platform: z.enum(["shopee", "tiktok", "lazada"]).optional(),
  search: z.string().optional(),
});

export const updateLinkSchema = z.object({
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type BulkCreateInput = z.infer<typeof bulkCreateSchema>;
export type ListLinksInput = z.infer<typeof listLinksSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
