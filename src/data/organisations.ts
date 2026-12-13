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
  /** Shown in the directory only; never a top disposal pick. */
  directoryOnly: boolean;
  note: string;
}

/**
 * Listings are user-provided prototype data. Add an entry only with details
 * someone has actually supplied; leave unknown fields null.
 */
export const ORGANISATIONS: Organisation[] = [
  {
    id: "biocomp-nepal",
    name: "Biocomp Nepal",
    location: "Lalitpur",
    accepts: ["organic"],
    serves: null,
    contact: "+977 9802054440",
    contacts: [],
    website: "https://biocompnepal.com",
    email: "sales@biocompnepal.com",
    pickup: true,
    directoryOnly: false,
    note: "Collects and composts organic waste.",
  },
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
    directoryOnly: false,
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
    directoryOnly: false,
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
    directoryOnly: false,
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
    directoryOnly: false,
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
    directoryOnly: false,
    note: "Glass: intact items only. Call before visiting.",
  },
  {
    id: "blue-waste-to-value",
    name: "Blue Waste To Value",
    location: "Kathmandu and Shankharapur",
    accepts: ["organic", "paper_cardboard", "plastic", "glass", "textile", "e_waste"],
    serves: null,
    contact: "+977 01-4240522 (Ext. 2995)",
    contacts: [
      { label: "Office", phone: "+977 01-4240522 (Ext. 2995)" },
      { label: "Office", phone: "+977 01-4419558" },
      { label: "E-waste pickup", phone: "+977 9801149997" },
    ],
    website: "https://bw2v.com",
    email: "info@bw2v.com",
    pickup: true,
    directoryOnly: false,
    note: "Waste collection and composting. Call before visiting.",
  },
  {
    id: "nepsemyak-sewa",
    name: "Nepsemyak Sewa Pvt. Ltd.",
    location: "Bagdol, Lalitpur",
    accepts: ["organic", "paper_cardboard", "plastic", "glass", "metal", "textile"],
    serves: null,
    contact: "01-5441976, 01-5446926",
    contacts: [],
    website: "https://nepsemyak.com.np",
    email: "nepsemyak@gmail.com",
    pickup: false,
    directoryOnly: false,
    note: "Household collection, recycling and compost. Call before visiting.",
  },
  {
    id: "safa-urja",
    name: "Safa Urja Utpadan Pvt. Ltd.",
    location: "Khairahani, Chitwan",
    accepts: ["organic"],
    serves: null,
    contact: "+977 9851132218",
    contacts: [],
    website: "https://safaurja.com",
    email: "i@safaurja.com",
    pickup: false,
    directoryOnly: false,
    note: "Organic fertiliser from biodegradable waste.",
  },
  {
    id: "nepcemac",
    name: "NEPCEMAC",
    location: "Lalitpur",
    accepts: ["organic"],
    serves: null,
    contact: "01-5432827, 01-5520512",
    contacts: [],
    website: "https://nepcemac.org.np",
    email: "nepcemac@gmail.com",
    pickup: false,
    directoryOnly: true,
    note: "Composting training and education.",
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
    directoryOnly: false,
    note: "Call before visiting.",
  },
];

export const NO_LISTING_TEXT = "No checked listing yet.";

export function organisationsFor(category: SelectableCategory): Organisation[] {
  return ORGANISATIONS.filter((org) => org.accepts.includes(category));
}

export const AREA_CHOICES = ["Kathmandu", "Lalitpur", "Bhaktapur", "Chitwan"] as const;
export type Area = (typeof AREA_CHOICES)[number];

/** Maps common neighbourhoods to the area they are in. Anything else is unknown. */
const NEIGHBOURHOODS: Record<string, Area> = {
  // Kathmandu
  banasthali: "Kathmandu",
  chandol: "Kathmandu",
  durbarmarg: "Kathmandu",
  "lal durbar": "Kathmandu",
  maharajgunj: "Kathmandu",
  shankharapur: "Kathmandu",
  thamel: "Kathmandu",
  kalanki: "Kathmandu",
  koteshwor: "Kathmandu",
  "new baneshwor": "Kathmandu",
  baneshwor: "Kathmandu",
  // Lalitpur
  patan: "Lalitpur",
  pulchowk: "Lalitpur",
  kupondole: "Lalitpur",
  bagdol: "Lalitpur",
  jhamsikhel: "Lalitpur",
  lagankhel: "Lalitpur",
  // Bhaktapur
  sanothimi: "Bhaktapur",
  bhaktapur: "Bhaktapur",
  madhyapur: "Bhaktapur",
  thimi: "Bhaktapur",
  // Chitwan
  chitwan: "Chitwan",
  khairahani: "Chitwan",
  bharatpur: "Chitwan",
  narayangadh: "Chitwan",
  narayanghat: "Chitwan",
};

/** Resolves free-text location to an area, or null when it isn't recognised. */
export function resolveArea(text: string): Area | null {
  const needle = text.trim().toLowerCase();
  if (!needle) return null;
  const exact = AREA_CHOICES.find((area) => area.toLowerCase() === needle);
  if (exact) return exact;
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

function servesArea(org: Organisation, area: Area): boolean {
  return org.location.includes(area) || (org.serves !== null && org.serves.includes(area));
}

function contactScore(org: Organisation): number {
  return (
    (org.contact ? 1 : 0) + org.contacts.length + (org.email ? 1 : 0) + (org.website ? 1 : 0)
  );
}

/**
 * Plain-code ranking, no AI: must accept the waste type, must serve the user's
 * area when one is known (a Chitwan service is never suggested to a Kathmandu
 * Valley user, or the reverse), then prefers more contact options.
 * Directory-only entries are never ranked.
 */
export function rankForCategory(category: SelectableCategory, area: Area | null): RankedOrg[] {
  const pool = ORGANISATIONS.filter(
    (org) => org.accepts.includes(category) && !org.directoryOnly,
  );
  const serving = area ? pool.filter((org) => servesArea(org, area)) : pool;
  return serving
    .sort((a, b) => contactScore(b) - contactScore(a) || a.name.localeCompare(b.name))
    .map((org) => {
      const reasons: string[] = [];
      if (area && servesArea(org, area)) reasons.push(`Serves ${area}`);
      if (org.pickup) reasons.push("Offers pickup");
      if (org.email !== null && org.website !== null) reasons.push("Email and website available");
      return { org, reasons: reasons.slice(0, 2) };
    })
    .map(({ org, reasons }) => ({ org, reasons }));
}
