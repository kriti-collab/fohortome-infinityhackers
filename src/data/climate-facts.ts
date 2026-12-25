export interface ClimateFact {
  id: string;
  text: string;
  source: string;
  sourceUrl: string;
  scope: "global" | "nepal";
}

/** Only facts approved by the project owner belong here. */
export const CLIMATE_FACTS: ClimateFact[] = [
  {
    id: "e-waste-2022",
    text: "The world produced 62 million tonnes of e-waste in 2022.",
    source: "UNITAR, Global E-waste Monitor 2024",
    sourceUrl:
      "https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling",
    scope: "global",
  },
  {
    id: "e-waste-22-3",
    text: "Only 22.3% of it was documented as properly collected and recycled.",
    source: "UNITAR, Global E-waste Monitor 2024",
    sourceUrl:
      "https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling",
    scope: "global",
  },
  {
    id: "e-waste-2030",
    text: "E-waste is projected to reach 82 million tonnes in 2030.",
    source: "UNITAR, Global E-waste Monitor 2024",
    sourceUrl:
      "https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling",
    scope: "global",
  },
  {
    id: "e-waste-five-times",
    text: "E-waste is growing five times faster than documented recycling.",
    source: "UNITAR, Global E-waste Monitor 2024",
    sourceUrl:
      "https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling",
    scope: "global",
  },
  {
    id: "e-waste-borders",
    text: "About 5.1 million tonnes of e-waste crossed borders in 2022.",
    source: "UNITAR, Global E-waste Monitor 2024",
    sourceUrl:
      "https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling",
    scope: "global",
  },
  {
    id: "e-waste-metals",
    text: "E-waste in 2022 held about 31 million tonnes of metals.",
    source: "ITU",
    sourceUrl: "https://www.itu.int/en/mediacentre/pages/pr-2024-03-20-e-waste-recycling.aspx",
    scope: "global",
  },
  {
    id: "food-waste-1b",
    text: "The world wasted 1.05 billion tonnes of food in 2022.",
    source: "UN Statistics Division, SDG Report 2024",
    sourceUrl: "https://unstats.un.org/sdgs/report/2024/Goal-12/",
    scope: "global",
  },
  {
    id: "food-waste-ghg",
    text: "Food loss and waste cause 8–10% of greenhouse gas emissions.",
    source: "United Nations",
    sourceUrl:
      "https://www.un.org/sustainabledevelopment/goal-of-the-month-responsible-consumption-and-production",
    scope: "global",
  },
  {
    id: "aluminium-energy",
    text: "Recycling aluminium needs about 95% less energy than making new.",
    source: "International Aluminium Institute",
    sourceUrl:
      "https://international-aluminium.org/landing/aluminium-recycling-saves-95-of-the-energy-needed-for-primary-aluminium-production/",
    scope: "global",
  },
  {
    id: "e-waste-hazard",
    text: "E-waste is hazardous because it contains toxic materials.",
    source: "World Health Organization",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/electronic-waste-%28e-waste%29",
    scope: "global",
  },
  {
    id: "compost-no-meat",
    text: "Home compost usually isn't hot enough to break down meat, dairy or grease.",
    source: "Hennepin County",
    sourceUrl: "https://hennepin.us/Composting",
    scope: "global",
  },
  {
    id: "kathmandu-burn-ban",
    text: "Kathmandu prohibits burning waste and plastic.",
    source: "Nepal News",
    sourceUrl:
      "https://english.nepalnews.com/s/capital/prohibition-on-incineration-of-plastic-waste-in-kathmandu-metropolitan-city-area/",
    scope: "nepal",
  },
];

/** Returns the same fact for every visit on the same local calendar date. */
export function pickFactForDate(date = new Date()): ClimateFact | null {
  if (CLIMATE_FACTS.length === 0) return null;
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  const index = ((dayNumber % CLIMATE_FACTS.length) + CLIMATE_FACTS.length) % CLIMATE_FACTS.length;
  return CLIMATE_FACTS[index] ?? null;
}

export const FACTS_PER_SESSION = 3;
const FACTS_STORAGE_KEY = "fohortome.facts-offset.v1";

/** Picks the next batch of facts for this visit, remembering the position across visits. */
export function pickFactsForSession(): ClimateFact[] {
  const total = CLIMATE_FACTS.length;
  if (total === 0) return [];
  let offset = 0;
  try {
    const raw = window.localStorage.getItem(FACTS_STORAGE_KEY);
    const parsed = Number.parseInt(raw ?? "0", 10);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < total) offset = parsed;
  } catch {
    offset = 0;
  }
  const next: ClimateFact[] = [];
  for (let i = 0; i < Math.min(FACTS_PER_SESSION, total); i++) {
    const fact = CLIMATE_FACTS[(offset + i) % total];
    if (fact) next.push(fact);
  }
  try {
    window.localStorage.setItem(FACTS_STORAGE_KEY, String((offset + FACTS_PER_SESSION) % total));
  } catch {
    // Storage unavailable: the same first batch shows every visit.
  }
  return next;
}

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
