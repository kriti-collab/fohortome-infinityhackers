import type { SelectableCategory } from "./categories";

export interface OrgContactLine {
  label: string;
  phone: string;
}

export interface Organisation {
  id: string;
  name: string;
  location: string;
  accepts: SelectableCategory[];
  /** Additional areas the organisation serves, beyond its own location. */
  serves: string | null;
  /** null = not provided. Never fill in a guess. */
  contact: string | null;
  /** Extra labelled phone lines, when provided. */
  contacts: OrgContactLine[];
  /** null = not provided. Never fill in a guess. */
  website: string | null;
  email: string | null;
  /** True only when the data says the organisation offers pickup. */
  pickup: boolean;
  /** Shown in the directory list. Hidden from category matches when null. */
  listEverywhere: boolean;
  note: string;
}

/**
 * Listings are user-provided prototype data. Add an entry only with details
 * someone has actually supplied; leave unknown fields null.
 */
export const ORGANISATIONS: Organisation[] = [
  {
    id: "doko-recyclers",
    name: "Doko Recyclers",
    location: "Sanothimi, Bhaktapur",
    accepts: ["e_waste", "plastic"],
    serves: null,
    contact: "+977 9802071517",
    contacts: [
      { label: "Partnerships", phone: "+977 9802071517" },
      { label: "General", phone: "+977 9802044421" },
      { label: "Waste pickup", phone: "+977 9802044436" },
      { label: "E-waste", phone: "+977 9802330382" },
      { label: "Corporate", phone: "+977 9802071515" },
    ],
    website: "https://dokorecyclers.com",
    email: "info@dokorecyclers.com",
    pickup: true,
    listEverywhere: false,
    note: "Call before visiting.",
  },
  {
    id: "khaalisisi",
    name: "Khaalisisi",
    location: "Chandol, Bansidhar Marg (near Central Park Apartment), Kathmandu",
    accepts: ["paper_cardboard", "plastic", "glass", "metal", "e_waste"],
    serves: "Kathmandu and Lalitpur",
    contact: "986-9079510, 01-4426147",
    contacts: [],
    website: "https://www.khaalisisi.com",
    email: "recycle@khaalisisi.com",
    pickup: false,
    listEverywhere: false,
    note: "Call before visiting.",
  },
  {
    id: "avni-ventures",
    name: "Avni Ventures",
    location: "Chandol, Kathmandu",
    accepts: ["plastic", "metal", "textile"],
    serves: null,
    contact: "+977-9801049070",
    contacts: [],
    website: "https://avniventuresnepal.com",
    email: "avnigreenservices@gmail.com",
    pickup: false,
    listEverywhere: false,
    note: "Plastic: PET and multilayer packaging. Metal: aluminium. Call before visiting.",
  },
  {
    id: "sukhawati-store",
    name: "Sukhawati Store Foundation",
    location: "Banasthali, Kathmandu",
    accepts: ["textile", "paper_cardboard"],
    serves: null,
    contact: "+977 1-5915936",
    contacts: [],
    website: "https://www.facebook.com/sukhawatistore/",
    email: "sukhawatistore@gmail.com",
    pickup: false,
    listEverywhere: false,
    note: "Paper: books for reuse only. Also accepts bags, shoes, toys, furniture and kitchenware. Call before visiting.",
  },
  {
    id: "ecokabadi",
    name: "EcoKabadi",
    location: "Kupondole, Lalitpur",
    accepts: ["paper_cardboard", "plastic", "glass", "metal", "e_waste"],
    serves: "Kathmandu, Lalitpur, Bhaktapur",
    contact: "+977 970-8904751",
    contacts: [],
    website: "https://ecokabadi.com",
    email: "hello@ecokabadi.com",
    pickup: false,
    listEverywhere: false,
    note: "Glass: intact items only. Call before visiting.",
  },
  {
    id: "blue-waste-to-value",
    name: "Blue Waste To Value Pvt. Ltd.",
    location: "Lal Durbar, Durbarmarg, Kathmandu",
    accepts: ["paper_cardboard", "plastic", "glass", "textile", "e_waste"],
    serves: null,
    contact: "+977 01-4240522 (Ext. 2995)",
    contacts: [
      { label: "Office", phone: "+977 01-4240522 (Ext. 2995)" },
      { label: "E-waste pickup", phone: "+977 9801149997" },
    ],
    website: "https://bw2v.com",
    email: "info@bw2v.com",
    pickup: true,
    listEverywhere: false,
    note: "Call before visiting.",
  },
  {
    id: "nepsemyak-sewa",
    name: "Nepsemyak Sewa Pvt. Ltd.",
    location: "Bagdol Road, Lalitpur",
    accepts: ["organic", "paper_cardboard", "plastic", "glass", "metal", "textile"],
    serves: "Branch in Maharajgunj, Kathmandu",
    contact: "01-5441976, 01-5446926, 01-4528800",
    contacts: [],
    website: "https://nepsemyak.com.np",
    email: "nepsemyak@gmail.com",
    pickup: false,
    listEverywhere: false,
    note: "Household collection. Call before visiting.",
  },
  {
    id: "nepal-recycle-bank",
    name: "Nepal Recycle Bank",
    location: "App-based, Nepal",
    accepts: [],
    serves: null,
    contact: "+977 9801095004",
    contacts: [],
    website: null,
    email: "kitwosd4u@gmail.com",
    pickup: false,
    listEverywhere: true,
    note: "Call before visiting.",
  },
];

export const NO_LISTING_TEXT = "No checked listing yet.";

export function organisationsFor(category: SelectableCategory): Organisation[] {
  return ORGANISATIONS.filter((org) => org.accepts.includes(category));
}

export const AREA_CHOICES = ["Kathmandu", "Lalitpur", "Bhaktapur"] as const;
export type Area = (typeof AREA_CHOICES)[number];

/** Maps common neighbourhoods to the area they are in. Anything else is unknown. */
const NEIGHBOURHOODS: Record<string, Area> = {
  // Kathmandu
  "banasthali": "Kathmandu",
  "chandol": "Kathmandu",
  durbarmarg: "Kathmandu",
  "lal durbar": "Kathmandu",
  maharajgunj: "Kathmandu",
  thamel: "Kathmandu",
  kalanki: "Kathmandu",
  koteshwor: "Kathmandu",
  "new baneshwor": "Kathmandu",
  baneshwor: "Kathmandu",
  patan: "Lalitpur",
  "pulchowk": "Lalitpur",
  kupondole: "Lalitpur",
  bagdol: "Lalitpur",
  jhamsikhel: "Lalitpur",
  lagankhel: "Lalitpur",
  "sanothimi": "Bhaktapur",
  bhaktapur: "Bhaktapur",
  madhyapur: "Bhaktapur",
  thimi: "Bhaktapur",
};

/** Resolves free-text location to an area, or null when it isn't recognised. */
export function resolveArea(text: string): Area | null {
  const needle = text.trim().toLowerCase();
  if (!needle) return null;
  if (AREA_CHOICES.some((area) => area.toLowerCase() === needle)) {
    return AREA_CHOICES.find((area) => area.toLowerCase() === needle)!;
  }
  for (const [name, area] of Object.entries(NEIGHBOURHOODS)) {
    if (needle.includes(name)) return area;
  }
  return null;
}

export function organisationsForArea(area: Area): Organisation[] {
  return ORGANISATIONS.filter(
    (org) => org.location.includes(area) || (org.serves !== null && org.serves.includes(area)),
  );
}

export interface RankedOrg {
  org: Organisation;
  reasons: string[];
}

/**
 * Plain-code ranking, no AI: accepts the waste type first, then serves the
 * user's area, then offers pickup (only when the data says so), then has full
 * contact details. Reasons are short and never invent distances or ratings.
 */
export function rankForCategory(category: SelectableCategory, area: Area | null): RankedOrg[] {
  const scored = ORGANISATIONS.filter((org) => org.accepts.includes(category)).map((org) => {
    let score = 0;
    const reasons: string[] = [];
    const inArea =
      area !== null &&
      (org.location.includes(area) || (org.serves !== null && org.serves.includes(area)));
    if (inArea) {
      score += 8;
      reasons.push(`Located in or serving ${area}`);
    }
    if (org.pickup) {
      score += 4;
      reasons.push("Offers pickup");
    }
    const fullContact = org.contact !== null && org.email !== null && org.website !== null;
    if (fullContact) {
      score += 2;
      reasons.push("Phone, email and website available");
    } else if (org.contact !== null) {
      score += 1;
    }
    return { org, score, reasons };
  });

  return scored
    .sort((a, b) => b.score - a.score || a.org.name.localeCompare(b.org.name))
    .map(({ org, reasons }) => ({ org, reasons: reasons.slice(0, 2) }));
}
