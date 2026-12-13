import type { SelectableCategory } from "./categories";

export interface Organisation {
  id: string;
  name: string;
  location: string;
  accepts: SelectableCategory[];
  /** Additional areas the organisation serves, beyond its own location. */
  serves: string | null;
  /** null = not provided. Never fill in a guess. */
  contact: string | null;
  /** null = not provided. Never fill in a guess. */
  website: string | null;
  email: string | null;
  note: string;
  verified: boolean;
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
    accepts: ["e_waste"],
    serves: null,
    contact: null,
    website: null,
    email: null,
    note: "Call before visiting.",
    verified: false,
  },
  {
    id: "khaalisisi",
    name: "Khaalisisi",
    location: "Chandol, Bansidhar Marg (near Central Park Apartment), Kathmandu",
    accepts: ["paper_cardboard", "plastic", "glass", "metal", "e_waste"],
    serves: "Kathmandu and Lalitpur",
    contact: "986-9079510, 01-4426147",
    website: "https://www.khaalisisi.com",
    email: "recycle@khaalisisi.com",
    note: "Call before visiting.",
    verified: false,
  },
  {
    id: "avni-ventures",
    name: "Avni Ventures",
    location: "Chandol, Kathmandu",
    accepts: ["plastic", "metal", "textile"],
    serves: null,
    contact: "+977-9801049070",
    website: "https://avniventuresnepal.com",
    email: "avnigreenservices@gmail.com",
    note: "Plastic: PET and multilayer packaging. Metal: aluminium. Call before visiting.",
    verified: false,
  },
  {
    id: "sukhawati-store",
    name: "Sukhawati Store Foundation",
    location: "Banasthali, Kathmandu",
    accepts: ["textile", "paper_cardboard"],
    serves: null,
    contact: "+977 1-5915936",
    website: "https://www.facebook.com/sukhawatistore/",
    email: "sukhawatistore@gmail.com",
    note: "Paper: books for reuse only. Also accepts bags, shoes, toys, furniture and kitchenware. Call before visiting.",
    verified: false,
  },
  {
    id: "ecokabadi",
    name: "EcoKabadi",
    location: "Kupondole, Lalitpur",
    accepts: ["paper_cardboard", "plastic", "glass", "metal", "e_waste"],
    serves: "Kathmandu, Lalitpur, Bhaktapur",
    contact: "+977 970-8904751",
    website: "https://ecokabadi.com",
    email: "hello@ecokabadi.com",
    note: "Glass: intact items only. Call before visiting.",
    verified: false,
  },
  {
    id: "blue-waste-to-value",
    name: "Blue Waste To Value Pvt. Ltd.",
    location: "Lal Durbar Marg, Durbarmarg, Kathmandu",
    accepts: ["paper_cardboard", "plastic", "glass", "textile", "e_waste"],
    serves: null,
    contact: "01-4419558, 01-4240522",
    website: null,
    email: "info@bw2v.com",
    note: "Call before visiting.",
    verified: false,
  },
  {
    id: "nepsemyak-sewa",
    name: "Nepsemyak Sewa Pvt. Ltd.",
    location: "Bagdol Road, Lalitpur",
    accepts: ["organic", "paper_cardboard", "plastic", "glass", "metal", "textile"],
    serves: "Branch in Maharajgunj, Kathmandu",
    contact: "01-5441976, 01-5446926, 01-4528800",
    website: "https://nepsemyak.com.np",
    email: "nepsemyak@gmail.com",
    note: "Household collection. Call before visiting.",
    verified: false,
  },
  {
    id: "nepal-recycle-bank",
    name: "Nepal Recycle Bank",
    location: "App-based, Nepal",
    accepts: [],
    serves: null,
    contact: "+977 980-1095004",
    website: null,
    email: "kitwosd4u@gmail.com",
    note: "Materials not confirmed; not matched to any category. Call before visiting.",
    verified: false,
  },
];

export const NO_LISTING_TEXT = "No checked listing yet.";

export function organisationsFor(category: SelectableCategory): Organisation[] {
  return ORGANISATIONS.filter((org) => org.accepts.includes(category));
}

export const AREA_CHOICES = ["Kathmandu", "Lalitpur", "Bhaktapur"] as const;
export type Area = (typeof AREA_CHOICES)[number];

export function organisationsForArea(area: Area): Organisation[] {
  return ORGANISATIONS.filter(
    (org) => org.location.includes(area) || (org.serves !== null && org.serves.includes(area)),
  );
}
