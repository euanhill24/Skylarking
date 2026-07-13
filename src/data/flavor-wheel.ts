/**
 * SCA / World Coffee Research Coffee Taster's Flavor Wheel, modelled as the
 * hierarchy it is: 9 families → subcategories → leaf descriptors. This is the
 * single source of truth for the tasting wheel, the type-ahead search index,
 * and the fingerprint card.
 *
 * The structure is intentionally read centre-out (per the SCA's "eight steps"
 * guidance): a taster drills from a family into detail only as far as feels
 * true. Any tier is a valid pick under the CVA's check-all-that-apply model.
 */

export interface FlavorGroup {
  name: string;
  /** Leaf descriptors. Absent when the group is itself a terminal descriptor. */
  leaves?: string[];
}

export interface FlavorFamily {
  name: string;
  /** Stable key that maps to the `--fam-*` CSS colour tokens. */
  key: FamilyKey;
  hint: string;
  groups: FlavorGroup[];
}

export type FamilyKey =
  | "floral"
  | "fruity"
  | "sour"
  | "green"
  | "other"
  | "roasted"
  | "spices"
  | "nutty"
  | "sweet";

export const FAMILIES: FlavorFamily[] = [
  {
    name: "Floral",
    key: "floral",
    hint: "Jasmine, rose, chamomile — the perfume notes.",
    groups: [
      { name: "Black Tea" },
      { name: "Floral", leaves: ["Chamomile", "Rose", "Jasmine"] },
    ],
  },
  {
    name: "Fruity",
    key: "fruity",
    hint: "Berries, stone fruit, citrus — bright and juicy.",
    groups: [
      { name: "Berry", leaves: ["Blackberry", "Raspberry", "Blueberry", "Strawberry"] },
      { name: "Dried Fruit", leaves: ["Raisin", "Prune"] },
      {
        name: "Other Fruit",
        leaves: ["Coconut", "Cherry", "Pomegranate", "Pineapple", "Grape", "Apple", "Peach", "Pear"],
      },
      { name: "Citrus Fruit", leaves: ["Grapefruit", "Orange", "Lemon", "Lime"] },
    ],
  },
  {
    name: "Sour/Fermented",
    key: "sour",
    hint: "Tart acids; winey, boozy ferment notes.",
    groups: [
      {
        name: "Sour",
        leaves: ["Sour Aromatics", "Acetic Acid", "Butyric Acid", "Isovaleric Acid", "Citric Acid", "Malic Acid"],
      },
      { name: "Alcohol/Fermented", leaves: ["Winey", "Whiskey", "Fermented", "Overripe"] },
    ],
  },
  {
    name: "Green/Vegetative",
    key: "green",
    hint: "Fresh, grassy, vegetal — peapod and hay.",
    groups: [
      { name: "Olive Oil" },
      { name: "Raw" },
      {
        name: "Green/Vegetative",
        leaves: ["Under-ripe", "Peapod", "Fresh", "Dark Green", "Vegetative", "Hay-like", "Herb-like"],
      },
      { name: "Beany" },
    ],
  },
  {
    name: "Other",
    key: "other",
    hint: "Papery, musty, chemical — often flags a defect.",
    groups: [
      {
        name: "Papery/Musty",
        leaves: [
          "Stale",
          "Cardboard",
          "Papery",
          "Woody",
          "Moldy/Damp",
          "Musty/Dusty",
          "Musty/Earthy",
          "Animalic",
          "Meaty/Brothy",
          "Phenolic",
        ],
      },
      { name: "Chemical", leaves: ["Bitter", "Salty", "Medicinal", "Petroleum", "Skunky", "Rubber"] },
    ],
  },
  {
    name: "Roasted",
    key: "roasted",
    hint: "Toast, smoke, tobacco, malt — the roast talking.",
    groups: [
      { name: "Pipe Tobacco" },
      { name: "Tobacco" },
      { name: "Burnt", leaves: ["Acrid", "Ashy", "Smoky", "Brown, Roast"] },
      { name: "Cereal", leaves: ["Grain", "Malt"] },
    ],
  },
  {
    name: "Spices",
    key: "spices",
    hint: "Cinnamon, clove, nutmeg, pepper warmth.",
    groups: [
      { name: "Pungent" },
      { name: "Pepper" },
      { name: "Brown Spice", leaves: ["Anise", "Nutmeg", "Cinnamon", "Clove"] },
    ],
  },
  {
    name: "Nutty/Cocoa",
    key: "nutty",
    hint: "Hazelnut, almond, chocolate, cocoa richness.",
    groups: [
      { name: "Nutty", leaves: ["Peanuts", "Hazelnut", "Almond"] },
      { name: "Cocoa", leaves: ["Chocolate", "Dark Chocolate"] },
    ],
  },
  {
    name: "Sweet",
    key: "sweet",
    hint: "Caramel, honey, vanilla, brown sugar.",
    groups: [
      { name: "Brown Sugar", leaves: ["Molasses", "Maple Syrup", "Caramelized", "Honey"] },
      { name: "Vanilla" },
      { name: "Vanillin" },
      { name: "Overall Sweet" },
      { name: "Sweet Aromatics" },
    ],
  },
];

export interface StructureAxis {
  key: "acidity" | "sweetness" | "body" | "bitterness" | "finish";
  name: string;
  /** Plain-word anchor for the low end of the CVA 0–15 intensity scale. */
  lo: string;
  /** Plain-word anchor for the high end. */
  hi: string;
  /** Default starting intensity. */
  v: number;
}

export const AXES: StructureAxis[] = [
  { key: "acidity", name: "Acidity", lo: "soft", hi: "sparkling", v: 8 },
  { key: "sweetness", name: "Sweetness", lo: "dry", hi: "syrupy", v: 8 },
  { key: "body", name: "Body", lo: "delicate", hi: "heavy", v: 8 },
  { key: "bitterness", name: "Bitterness", lo: "gentle", hi: "assertive", v: 6 },
  { key: "finish", name: "Finish", lo: "short", hi: "lingering", v: 8 },
];

/** SCA affective anchor phrases for the 9-point "impression of quality" scale. */
export const HEDONIC: string[] = [
  "",
  "extremely low",
  "very low",
  "moderately low",
  "slightly low",
  "neither high nor low",
  "slightly high",
  "moderately high",
  "very high",
  "extremely high",
];

export const MAX_PICKS = 5;

// ---- derived helpers -------------------------------------------------------

export const leafCount = (g: FlavorGroup): number => (g.leaves ? g.leaves.length : 1);

export const familyLeafCount = (f: FlavorFamily): number =>
  f.groups.reduce((sum, g) => sum + leafCount(g), 0);

/** Stable id used both as a React key and, downstream, as an aggregation key. */
export const pickId = (famIdx: number, group?: string, leaf?: string): string =>
  [famIdx, group || "", leaf || ""].join("|");

export interface Pick {
  id: string;
  famIdx: number;
  name: string;
  path: string;
}

export type SearchEntry = Pick;

/** Flattened index of every group and leaf, for the type-ahead search. */
export const SEARCH_INDEX: SearchEntry[] = FAMILIES.flatMap((f, fi) =>
  f.groups.flatMap((gr) => {
    const entries: SearchEntry[] = [
      { name: gr.name, path: f.name, id: pickId(fi, gr.name), famIdx: fi },
    ];
    for (const leaf of gr.leaves || []) {
      entries.push({
        name: leaf,
        path: `${f.name} · ${gr.name}`,
        id: pickId(fi, gr.name, leaf),
        famIdx: fi,
      });
    }
    return entries;
  }),
);
