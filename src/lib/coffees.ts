/**
 * Coffee catalogue. In production these rows come from Supabase (kept current by
 * the daily scraper); for now a small hand-curated set stands in so the tasting
 * flow and catalogue render without a database connection.
 */

export interface Coffee {
  slug: string;
  name: string;
  origin: string;
  process: string;
  roast: string;
  /** Roaster's own tasting notes — the reveal for a future blind-tasting mode. */
  roasterNotes: string[];
}

export const COFFEES: Coffee[] = [
  {
    slug: "chelbesa",
    name: "Chelbesa",
    origin: "Gedeb, Yirgacheffe · Ethiopia",
    process: "washed heirloom",
    roast: "roasted in Brighton",
    roasterNotes: ["Jasmine", "Bergamot", "Peach"],
  },
  {
    slug: "las-brisas",
    name: "Las Brisas",
    origin: "Huila · Colombia",
    process: "honey caturra",
    roast: "roasted in Brighton",
    roasterNotes: ["Red Apple", "Caramelized", "Almond"],
  },
  {
    slug: "kavuta",
    name: "Kavuta",
    origin: "Nyeri · Kenya",
    process: "washed SL28",
    roast: "roasted in Brighton",
    roasterNotes: ["Blackcurrant", "Grapefruit", "Molasses"],
  },
];

export const getCoffee = (slug: string): Coffee | undefined =>
  COFFEES.find((c) => c.slug === slug);

export const DEFAULT_COFFEE = COFFEES[0];

export const BREW_METHODS = ["V60", "Espresso", "AeroPress", "Cafetière"] as const;
export type BrewMethod = (typeof BREW_METHODS)[number];
