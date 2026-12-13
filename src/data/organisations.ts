import type { SelectableCategory } from "./categories";

export interface Organisation {
  id: string;
  name: string;
  location: string;
  accepts: SelectableCategory[];
  /** null = not provided. Never fill in a guess. */
  contact: string | null;
  /** null = not provided. Never fill in a guess. */
  website: string | null;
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
    contact: null,
    website: null,
    note: "Confirm accepted items and contact before visiting.",
    verified: false,
  },
];

export const NO_LISTING_TEXT = "No checked listing yet.";

export function organisationsFor(category: SelectableCategory): Organisation[] {
  return ORGANISATIONS.filter((org) => org.accepts.includes(category));
}
