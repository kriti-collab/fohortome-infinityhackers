export interface ClimateFact {
  id: string;
  text: string;
  source: string;
  sourceUrl: string;
  scope: "global" | "nepal";
  explanation?: string;
}

/** Only facts approved by the project owner belong here. */
export const CLIMATE_FACTS: ClimateFact[] = [
  {
    id: "aluminium-energy",
    text: "Recycling aluminium needs about 95% less energy than producing new aluminium.",
    source: "International Aluminium Institute",
    sourceUrl:
      "https://international-aluminium.org/landing/aluminium-recycling-saves-95-of-the-energy-needed-for-primary-aluminium-production/",
    scope: "global",
  },
  {
    id: "e-waste-hazard",
    text: "E-waste is considered hazardous because it contains toxic materials.",
    source: "World Health Organization",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/electronic-waste-%28e-waste%29",
    scope: "global",
  },
  {
    id: "compost-no-meat",
    text: "Home compost systems usually don't get hot enough to break down meat, dairy, grease and oil.",
    source: "Hennepin County",
    sourceUrl: "https://hennepin.us/Composting",
    scope: "global",
  },
];

export const PRACTICAL_ACTIONS: string[] = [
  "Keep wet waste (food scraps) and dry waste (paper, plastic, metal, glass) in separate bins at home.",
  "Carry a reusable bag and bottle when you go out.",
  "Rinse and dry bottles, cans and containers before setting them aside.",
  "Store used batteries and old electronics separately until you can hand them to a collector.",
  "Repair, share or pass on items before throwing them away.",
];

export const SIMPLE_TERMS: { term: string; meaning: string }[] = [
  {
    term: "Biodegradable",
    meaning:
      "Breaks down naturally over time with the help of microbes, like food scraps and leaves.",
  },
  {
    term: "Compostable",
    meaning:
      "Can be turned into compost for soil under the right conditions. Not everything biodegradable composts well at home.",
  },
  {
    term: "Recyclable",
    meaning:
      "Can be processed into new material, but only if a collector or facility near you actually accepts it.",
  },
  {
    term: "Reusable",
    meaning: "Can be used again as it is, or for another purpose, before it becomes waste.",
  },
];
