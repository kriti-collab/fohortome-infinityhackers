import {
  AuthenticationError,
  ConfigurationError,
  GatewayError,
  PaymentRequiredError,
  PermissionDeniedError,
  RateLimitError,
  RequestRejectedError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { WASTE_CATEGORIES } from "@/data/categories";
import {
  MAX_IMAGE_DATA_URL_LENGTH,
  parseWasteAnalysis,
  type IdentifyErrorCode,
  type WasteAnalysis,
} from "./schema";

export class AnalyzeWasteError extends Error {
  constructor(readonly code: IdentifyErrorCode) {
    super(code);
    this.name = "AnalyzeWasteError";
  }
}

const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

const INSTRUCTIONS = `You identify household waste in a single photograph for a waste-sorting guide used in Nepal.

Look at the main object in the photo and answer with JSON only.

Fields:
- status: "ok" when you can clearly see a waste item and are confident what it is; "unsure" when the photo is blurry, dark, cluttered, ambiguous, or you cannot tell the material; "not_waste" when the photo does not show something a person would throw away or recycle (for example a person, a pet, a landscape, a document, a screenshot).
- itemName: a short plain name of the item (for example "plastic water bottle"), or null when you cannot tell.
- category: one of organic, paper_cardboard, plastic, glass, metal, e_waste, textile, hazardous, mixed, unidentified.
  organic = food scraps, peels, leaves, garden waste. paper_cardboard = paper, newspaper, cartons, boxes. plastic = bottles, bags, wrappers, containers. glass = bottles, jars. metal = cans, tins, foil, scrap. e_waste = phones, chargers, cables, batteries, appliances, circuit boards. textile = clothes, fabric, shoes. hazardous = chemicals, paint, pesticides, medicines, syringes, bulbs and tubes. mixed = items made of several inseparable materials, or several different kinds of waste together. unidentified = you cannot tell.
- material: the main material (for example "PET plastic", "aluminium", "cotton"), or null when you cannot tell.
- confidence: "sure" only when status is "ok"; otherwise "unsure".
- reason: one or two short sentences on what you saw that led to this answer.

Rules:
- Never guess. If you are not confident, use status "unsure", confidence "unsure" and category "unidentified" unless the category alone is clear.
- For "not_waste", set category "unidentified", itemName null and material null.
- Do not give disposal advice. Do not describe or identify any person. Do not read out text from documents.`;

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["status", "itemName", "category", "material", "confidence", "reason"],
  properties: {
    status: { type: "string", enum: ["ok", "unsure", "not_waste"] },
    itemName: { type: ["string", "null"] },
    category: { type: "string", enum: [...WASTE_CATEGORIES] },
    material: { type: ["string", "null"] },
    confidence: { type: "string", enum: ["sure", "unsure"] },
    reason: { type: "string" },
  },
};

function toErrorCode(error: unknown): IdentifyErrorCode {
  if (
    error instanceof PaymentRequiredError ||
    error instanceof ConfigurationError ||
    error instanceof AuthenticationError ||
    error instanceof PermissionDeniedError
  ) {
    return "ai_not_configured";
  }
  if (error instanceof RateLimitError) return "ai_busy";
  if (error instanceof RequestRejectedError) return "invalid_image";
  return "ai_unavailable";
}

/**
 * The only place in the app that talks to the AI provider.
 * Takes a resized photo as a base64 data URL and returns a validated identification,
 * or throws AnalyzeWasteError. It never returns a made-up result.
 */
export async function analyzeWaste(image: string): Promise<WasteAnalysis> {
  if (image.length > MAX_IMAGE_DATA_URL_LENGTH || !IMAGE_DATA_URL.test(image)) {
    throw new AnalyzeWasteError("invalid_image");
  }

  let text = "";
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: INSTRUCTIONS,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "Identify the waste item in this photo." },
            { type: "input_image", image_url: image, detail: "auto" },
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "waste_identification",
          schema: RESPONSE_SCHEMA,
          strict: true,
        },
      },
    });
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("analyzeWaste gateway error", error.code, error.httpStatus, error.ids);
    } else {
      console.error("analyzeWaste failed", error);
    }
    throw new AnalyzeWasteError(toErrorCode(error));
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new AnalyzeWasteError("ai_no_answer");
  }
  const result = parseWasteAnalysis(json);
  if (!result) throw new AnalyzeWasteError("ai_no_answer");
  return result;
}
