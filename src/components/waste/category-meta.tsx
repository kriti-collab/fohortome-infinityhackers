import {
  CircleHelp,
  CupSoda,
  Leaf,
  Newspaper,
  Shapes,
  Shirt,
  Smartphone,
  TriangleAlert,
  Wine,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { WasteCategory } from "@/data/categories";

export const CATEGORY_ICONS: Record<WasteCategory, LucideIcon> = {
  organic: Leaf,
  paper_cardboard: Newspaper,
  plastic: CupSoda,
  glass: Wine,
  metal: Wrench,
  e_waste: Smartphone,
  textile: Shirt,
  hazardous: TriangleAlert,
  mixed: Shapes,
  unidentified: CircleHelp,
};
