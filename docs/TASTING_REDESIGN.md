# A Better Coffee Tasting — Research & Design

**Deliverable:** a guided, four-chapter tasting ritual grounded in the SCA's
2024 Coffee Value Assessment, with a zoomable flavor wheel, live structure
radar, and a shareable "flavor fingerprint" card.
**Prototype:** [`prototypes/tasting-flow.html`](../prototypes/tasting-flow.html)
(self-contained — open it in a browser; light + dark, keyboard accessible).

---

## 1. Research

### The methodology moved under you: cupping → CVA

In November 2024 the SCA officially replaced the 2004 cupping form with the
**Coffee Value Assessment (CVA)** as its cupping standard. Two parts matter for
a community journal:

- **Descriptive assessment (SCA 103-2024)** — a *neutral* profile of the
  coffee: per-modality **intensity scales (0–15)** for fragrance/aroma, flavor,
  aftertaste, acidity, sweetness and mouthfeel, plus **check-all-that-apply
  (CATA) descriptors — capped at ~5 per section** — drawn from the flavor
  wheel's upper tiers. The cap is deliberate: it forces salience ("what jumps
  out") over exhaustiveness, and it makes profiles comparable across tasters.
- **Affective assessment (SCA 104-2024)** — the *opinion*, isolated into one
  clean instrument: a **9-point scale of "impression of quality"**
  (1 = extremely low … 9 = extremely high) per section and overall.

The design insight is the **separation of description from judgment**. The old
form muddled "what is this coffee like?" with "is it good?". A community
journal should do the same split: describe first (wheel + intensities), judge
last (one 9-point question). It's more honest, easier for novices, and yields
data you can actually aggregate ("83% of tasters found *florals*; median
impression 7").

### The flavor wheel is a hierarchy — use progressive disclosure

The SCA/WCR Coffee Taster's Flavor Wheel is built to be read **centre-out**:
9 families → ~30 subcategories → ~110 leaf descriptors, with colors chosen so a
struggling taster can navigate by association ("red fruit of some kind" → scan
the reds). Interactive versions (e.g. Not Bad Coffee's) confirm the winning
interaction: **tap to drill in, get a card per descriptor**. Dumping all 110
terms on screen at once is the #1 mistake; novices freeze. Progressive
disclosure — families first, detail on demand, stop at whatever depth feels
true — mirrors how sensory memory actually works.

### What existing apps get right and wrong

- **Beanconqueror** (open-source) wins on brew-parameter logging depth but its
  tasting input is utilitarian; no guidance, no visual reward.
- **Angels' Cup** proved *blind tasting + compare with the roaster's notes* is
  compelling — a natural future feature for Skylarking (guess before reveal).
- **Tastify / Cropster Cup** are pro cupping tools — great forms, zero delight;
  built for graders, not a community.
- Consumer apps (Vivino model) show the retention loop: **a beautiful,
  collectible artifact per tasting** + a personal taste profile that grows.

Gap in the market: nobody combines *credible methodology* (CVA) with a
*consumer-grade, emotionally rewarding* experience. That's the opportunity for
a non-profit roastery with a community journal.

## 2. Design

### The flow: a ritual in four chapters

Mirrors an actual cupping, one decision per screen:

1. **Nose & cup** — the interactive wheel. Tap a family → it blooms to fill the
   wheel with its subcategories and leaves; tap any ring to pick (any tier is a
   valid answer, per CATA). Max **5 notes**. A type-ahead search is the escape
   hatch for people who already have the word ("honey…").
2. **Structure** — five sliders on the CVA 0–15 intensity scale (acidity,
   sweetness, body, bitterness, finish) with plain-word anchors ("soft →
   sparkling") and a live radar drawing the coffee's shape. No numbers to
   overthink; the wording updates as you slide.
3. **Impression** — the affective question, kept to a single 9-point control
   with the official anchor phrases, plus an optional free-text note. Wording
   matters: "9 means it rearranged your morning."
4. **Fingerprint** — the reward. A generated card: petals at each picked note's
   wheel position (longer = more specific), the structure polygon inside, the
   verdict numeral at centre. Downloadable PNG, save-to-journal, and a small
   starling murmuration as the Skylark signature. No two tastings draw the
   same shape — that's the collectible hook.

### Visual language

Uses the project's existing tokens (cream ground, coffee ink, amber accent,
Playfair Display + system sans). The 9 family hues keep the SCA wheel's
semantic associations (fruity = red, floral = pink, roasted = brown…) but were
**re-derived and machine-validated** for the cream and dark-roast surfaces:
OKLCH lightness band, chroma floor, WCAG contrast, and color-vision-deficiency
separation on all adjacent wheel pairs (worst adjacent pair ΔE 21.4 light /
17.2 dark — comfortably above the 12 target; every slice is also direct-labeled
with surface gaps). Palettes:

| Family | Light | Dark |
|---|---|---|
| Floral | `#e6769c` | `#c05aa2` |
| Fruity | `#c62b41` | `#b2232f` |
| Sour/Fermented | `#bea630` | `#a48113` |
| Green/Vegetative | `#587c2b` | `#528041` |
| Other | `#1e7eb3` | `#4085b8` |
| Roasted | `#874000` | `#9c4b02` |
| Spices | `#aa584b` | `#b46154` |
| Nutty/Cocoa | `#ce9657` | `#bb8444` |
| Sweet | `#b96404` | `#c37606` |

### Porting the prototype into the app

The prototype is dependency-free by design; the React port maps cleanly onto
the stack already in `package.json`:

- Wheel → a `TastingWheel` client component; keep the hand-rolled arc math or
  swap to `d3-shape`'s `arc()` (already a dependency). State: `level`
  (null | family index) + `picks[]`.
- Radar/card → small SVG components; `framer-motion` (already a dependency)
  replaces the CSS keyframe choreography and adds the wheel-bloom transition.
- Persistence → one `tastings` table: `coffee_id`, `user_id`, `brew_method`,
  `descriptors jsonb` (id/name/path/tier), `intensities jsonb` (5 × 0–15),
  `impression int2 check (1..9)`, `note text`, `created_at`. The JSON ids in
  the prototype (`famIdx|group|leaf`) are stable keys for aggregation.
- Aggregation views: per-coffee descriptor frequencies (community wheel
  heat-map), median intensities, impression histogram — all cheap SQL over the
  jsonb columns.

### Future hooks the design leaves room for

- **Blind mode** — hide the roaster's notes until after saving, then show a
  match score (Angels' Cup's best idea).
- **Community fingerprint** — overlay your shape on the community median.
- **Taste profile** — accumulate a member's picks into a personal wheel;
  powers "coffees you'll probably love" from the catalog.

## Sources

- [SCA officially adopts CVA descriptive & affective assessments as cupping standards](https://sca.coffee/sca-news/sca-new-cva-cupping-standards)
- [Daily Coffee News — SCA adopts new cupping forms and standards (Nov 2024)](https://dailycoffeenews.com/2024/11/05/sca-officially-adopts-new-cupping-forms-and-standards/)
- [SCA — Coffee Taster's Flavor Wheel](https://sca.coffee/research/coffee-tasters-flavor-wheel)
- [SCA — How to use the Flavor Wheel in eight steps](https://sca.coffee/sca-news/how-to-use-the-flavor-wheel-in-eight-steps)
- [Not Bad Coffee — interactive flavor wheel](https://notbadcoffee.com/flavor-wheel-en/)
- [A System to Assess Coffee Value (SCA, 2024, PDF)](https://static1.squarespace.com/static/584f6bbef5e23149e5522201/t/667182ffdde8a5081afc2d8c/1718715138872/SCA+-+A+System+to+Asssess+Coffee+Value+-+June+2024+(Secured).pdf)
- [Royal New York — How to use the new SCA cupping form](https://www.royalny.com/blogs/how-to-use-the-new-sca-cupping-form/)
- [Beanconqueror](https://beanconqueror.com/) · [Siip — best coffee apps 2026](https://www.siip.coffee/guides/best-coffee-apps-2026)
