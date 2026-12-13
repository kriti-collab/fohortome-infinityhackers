import { z } from "zod";
import { WASTE_CATEGORIES } from "@/data/categories";

/** Strict shape every AI identification must match before reaching the browser. */
export const wasteAnalysisSchema = z.strictObject({
  status: z.enum(["ok", "unsure", "not_waste"]),
  itemName: z.string().trim().min(1).max(120).nullable(),
  category: z.enum(WASTE_CATEGORIES),
  material: z.string().trim().min(1).max(120).nullable(),
  confidence: z.enum(["sure", "unsure"]),
  reason: z.string().trim().min(1).max(400),
});

export type WasteAnalysis = z.infer<typeof wasteAnalysisSchema>;

/**
 * Parses an AI answer. Returns null when it does not match the schema.
 * Inconsistent answers are only ever made less certain, never more:
 * an "ok" without a sure, named, categorised item becomes "unsure".
 */
export function parseWasteAnalysis(raw: unknown): WasteAnalysis | null {
  const parsed = wasteAnalysisSchema.safeParse(raw);
  if (!parsed.success) return null;
  const value = parsed.data;

  if (value.status === "not_waste") {
    return { ...value, category: "unidentified", confidence: "unsure" };
  }
  const solid =
    value.status === "ok" &&
    value.confidence === "sure" &&
    value.category !== "unidentified" &&
    value.itemName !== null;
  if (!solid) {
    return { ...value, status: "unsure", confidence: "unsure" };
  }
  return value;
}

export type IdentifyErrorCode =
  | "invalid_image"
  | "ai_unavailable"
  | "ai_not_configured"
  | "ai_busy"
  | "ai_no_answer";

export type IdentifyResponse =
  | { ok: true; result: WasteAnalysis }
  | { ok: false; error: IdentifyErrorCode };

/** Upper bound for the encoded image the server accepts (about 4.5 MB of image data). */
export const MAX_IMAGE_DATA_URL_LENGTH = 6_000_000;
