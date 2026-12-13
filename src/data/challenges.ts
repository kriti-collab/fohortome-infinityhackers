export interface Challenge {
  id: "sorting-starter" | "less-waste";
  title: string;
  description: string;
  tasks: string[];
  badge: string;
}

export const CHECKIN_POINTS = 5;
export const COMPLETION_BONUS = 25;

export const CHALLENGES: Challenge[] = [
  {
    id: "sorting-starter",
    title: "Waste Sorting Starter",
    description: "Five days of simple sorting habits at home.",
    badge: "5-Day Finisher",
    tasks: [
      "Set up two containers at home: one for wet waste, one for dry waste.",
      "Keep all of today's food scraps out of the dry-waste container.",
      "Rinse and dry one bottle, can or container before putting it aside.",
      "Put used batteries or old electronics in a separate box instead of the bin.",
      "Show one other person in your home how you sort your waste.",
    ],
  },
  {
    id: "less-waste",
    title: "Less Waste",
    description: "Ten days of small swaps that reduce what you throw away.",
    badge: "10-Day Finisher",
    tasks: [
      "Carry your own bag when you shop today.",
      "Carry a refillable water bottle instead of buying one.",
      "Say no to one single-use item you don't need, such as a straw or extra bag.",
      "Cook or serve only what will be eaten, and save leftovers for later.",
      "Reuse one container, jar or box instead of throwing it away.",
      "Choose one item with less packaging than usual.",
      "Repair, mend or clean something instead of replacing it.",
      "Use both sides of paper today, or go without printing.",
      "Give away, swap or donate one item you no longer use.",
      "Look at today's waste and note one thing you could avoid next week.",
    ],
  },
];

export const BADGES = [
  "First Upload",
  "5 Items Sorted",
  "First Disposal",
  "10 Disposals",
  "5-Day Finisher",
  "10-Day Finisher",
] as const;
export type BadgeName = (typeof BADGES)[number];
