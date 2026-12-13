export const WASTE_CATEGORIES = [
  "organic",
  "paper_cardboard",
  "plastic",
  "glass",
  "metal",
  "e_waste",
  "textile",
  "hazardous",
  "mixed",
  "unidentified",
] as const;

export type WasteCategory = (typeof WASTE_CATEGORIES)[number];

/** Categories a person can pick by hand or filter the directory by. */
export const SELECTABLE_CATEGORIES = [
  "organic",
  "paper_cardboard",
  "plastic",
  "glass",
  "metal",
  "e_waste",
  "textile",
  "hazardous",
  "mixed",
] as const satisfies readonly WasteCategory[];

export type SelectableCategory = (typeof SELECTABLE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<WasteCategory, string> = {
  organic: "Organic",
  paper_cardboard: "Paper and cardboard",
  plastic: "Plastic",
  glass: "Glass",
  metal: "Metal",
  e_waste: "E-waste",
  textile: "Textile",
  hazardous: "Hazardous",
  mixed: "Other / mixed",
  unidentified: "Unidentified",
};

export function isSelectableCategory(value: unknown): value is SelectableCategory {
  return (
    typeof value === "string" && (SELECTABLE_CATEGORIES as readonly string[]).includes(value)
  );
}
