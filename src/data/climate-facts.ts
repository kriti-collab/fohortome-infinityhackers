export interface ClimateFact {
  id: string;
  text: string;
  source: string;
  scope: "global" | "nepal";
  explanation: string;
}

/** Only facts approved by the project owner belong here. */
export const CLIMATE_FACTS: ClimateFact[] = [
  {
    id: "aluminium-energy",
    text: "Recycling aluminium uses about 95% less energy than producing new aluminium.",
    source: "International Aluminium Institute",
    scope: "global",
    explanation:
      "Making aluminium from ore takes a great deal of electricity. Melting down a used can skips most of that work.",
  },
  {
    id: "glass-repeat",
    text: "Glass can be recycled repeatedly without losing its quality.",
    source: "Established glass recycling industry information",
    scope: "global",
    explanation:
      "A glass bottle can be melted and shaped into a new bottle again and again, so keeping glass clean and separate is worth it.",
  },
  {
    id: "batteries-hazard",
    text: "Batteries and electronic devices can contain hazardous substances and should not be disposed of carelessly with ordinary household waste.",
    source: "General environmental guidance",
    scope: "global",
    explanation:
      "Keep old batteries, phones and chargers apart from the kitchen bin and hand them to a collector that accepts them.",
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
    meaning: "Breaks down naturally over time with the help of microbes, like food scraps and leaves.",
  },
  {
    term: "Compostable",
    meaning: "Can be turned into compost for soil under the right conditions. Not everything biodegradable composts well at home.",
  },
  {
    term: "Recyclable",
    meaning: "Can be processed into new material, but only if a collector or facility near you actually accepts it.",
  },
  {
    term: "Reusable",
    meaning: "Can be used again as it is, or for another purpose, before it becomes waste.",
  },
];
