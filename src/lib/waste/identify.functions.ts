import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { AnalyzeWasteError, analyzeWaste } from "./analyze-waste.server";
import { MAX_IMAGE_DATA_URL_LENGTH, type IdentifyResponse } from "./schema";

const inputSchema = z.object({ image: z.string().min(1).max(MAX_IMAGE_DATA_URL_LENGTH) });

/** Browser entry point: sends one resized photo and gets a validated identification or an error code. */
export const identifyWaste = createServerFn({ method: "POST" })
  .inputValidator((data) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<IdentifyResponse> => {
    try {
      return { ok: true, result: await analyzeWaste(data.image) };
    } catch (error) {
      if (error instanceof AnalyzeWasteError) return { ok: false, error: error.code };
      console.error("identifyWaste failed", error);
      return { ok: false, error: "ai_unavailable" };
    }
  });
