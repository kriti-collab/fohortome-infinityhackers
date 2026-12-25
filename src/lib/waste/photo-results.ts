import {
  SELECTABLE_CATEGORIES,
  isSelectableCategory,
  type SelectableCategory,
} from "@/data/categories";
import type { WasteAnalysis } from "./schema";

export interface PhotoCategorySource {
  result: WasteAnalysis | null;
  manual: SelectableCategory | null;
}

/** A manual choice wins; an AI category counts only for a successful identification. */
export function effectiveCategory(photo: PhotoCategorySource): SelectableCategory | null {
  if (photo.manual) return photo.manual;
  if (photo.result?.status === "ok" && isSelectableCategory(photo.result.category)) {
    return photo.result.category;
  }
  return null;
}

/** Unique categories in the site's stable category order, for one guidance block per category. */
export function categoriesForPhotos(photos: PhotoCategorySource[]): SelectableCategory[] {
  const found = new Set(photos.map(effectiveCategory).filter((category) => category !== null));
  return SELECTABLE_CATEGORIES.filter((category) => found.has(category));
}
