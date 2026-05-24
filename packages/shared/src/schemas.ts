/**
 * Zod schemas used by BOTH server (validation) and client (CLI argv parsing).
 *
 * Single source of truth — if you add a tool, add it here and both sides update.
 */
import { z } from "zod";

// --- Tool input schemas -------------------------------------------------

export const CreateNoteInput = z.object({
  title: z.string().min(1),
  body: z.string().default(""),
  tags: z.array(z.string()).default([]),
});
export type CreateNoteInput = z.infer<typeof CreateNoteInput>;

export const UpdateNoteInput = z.object({
  id: z.string().min(1),
  title: z.string().optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
});
export type UpdateNoteInput = z.infer<typeof UpdateNoteInput>;

export const DeleteNoteInput = z.object({
  id: z.string().min(1),
});
export type DeleteNoteInput = z.infer<typeof DeleteNoteInput>;

export const SearchNotesInput = z.object({
  query: z.string().min(1),
  limit: z.number().int().positive().max(50).default(10),
});
export type SearchNotesInput = z.infer<typeof SearchNotesInput>;

// --- Prompt argument schemas --------------------------------------------

export const SummarizeNoteArgs = z.object({
  id: z.string().min(1),
});

export const DailyReviewArgs = z.object({
  date: z.string().describe("ISO date (YYYY-MM-DD)").optional(),
});

export const ExtractActionItemsArgs = z.object({
  id: z.string().min(1),
});

// --- Domain types -------------------------------------------------------

export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}
