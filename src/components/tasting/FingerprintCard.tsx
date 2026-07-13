"use client";

import { forwardRef } from "react";
import { AXES, FAMILIES, familyLeafCount, HEDONIC, type Pick } from "@/data/flavor-wheel";
import { arcPathAt, familyColor, petalPath } from "@/lib/tasting";
import type { Coffee } from "@/lib/coffees";

const INK = "#FFF4DE";
const DIM = "#A8886C";
const W = 420;
const H = 520;
const CX = W / 2;
const CY = 254;
const R = 104;

interface FingerprintCardProps {
  coffee: Coffee;
  picks: Pick[];
  intensities: Record<string, number>;
  hedonic: number;
  note: string;
  tastingNo: number;
  dateLabel: string;
}

/**
 * The tasting's "flavour fingerprint": petals at each note's wheel position,
 * the structure polygon inside, the verdict numeral at the centre. Rendered on a
 * fixed dark-roast ground regardless of theme, so it exports consistently.
 */
const FingerprintCard = forwardRef<SVGSVGElement, FingerprintCardProps>(function FingerprintCard(
  { coffee, picks, intensities, hedonic, note, tastingNo, dateLabel },
  ref,
) {
  // Family arc spans (shared by the faint ring and the petal placement).
  const weights = FAMILIES.map((f) => familyLeafCount(f) + 4);
  const total = weights.reduce((a, b) => a + b, 0);
  const famArc: Record<number, [number, number]> = {};
  {
    let a0 = 0;
    FAMILIES.forEach((f, fi) => {
      const a1 = a0 + (weights[fi] / total) * 2 * Math.PI;
      famArc[fi] = [a0, a1];
      a0 = a1;
    });
  }

  // Petals: one per pick at its family angle, spread within the family span.
  const byFam: Record<number, Pick[]> = {};
  picks.forEach((p) => {
    (byFam[p.famIdx] = byFam[p.famIdx] || []).push(p);
  });
  const petals: React.ReactNode[] = [];
  Object.entries(byFam).forEach(([fiStr, group]) => {
    const fi = Number(fiStr);
    const [fa0, fa1] = famArc[fi];
    group.forEach((p, i) => {
      const a = fa0 + ((i + 1) / (group.length + 1)) * (fa1 - fa0);
      const isLeaf = Boolean(p.id.split("|")[2]);
      const len = isLeaf ? R - 10 : R - 32;
      const { path, tip } = petalPath(CX, CY, a, len);
      const color = familyColor(FAMILIES[fi].key);
      petals.push(
        <g key={p.id}>
          <path d={path} fill={color} fillOpacity={0.78} stroke={color} strokeWidth={1} strokeOpacity={0.9} />
          <circle cx={tip[0]} cy={tip[1]} r={3} fill={color} />
        </g>,
      );
    });
  });

  // Structure polygon.
  const structurePts = AXES.map((ax, i) => {
    const a = (i / AXES.length) * 2 * Math.PI - Math.PI / 2;
    const r = ((R - 38) * intensities[ax.key]) / 15 + 10;
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)].map((v) => v.toFixed(1)).join(",");
  }).join(" ");

  // Picks caption, trimmed to fit.
  const nameList = picks.length ? picks.map((p) => p.name) : ["an open mind"];
  let names = nameList.join(" · ");
  while (names.length > 56 && nameList.length > 1) {
    nameList.pop();
    names = nameList.join(" · ") + " +" + (picks.length - nameList.length);
  }

  const trimmedNote = note.trim();
  const noteLine = trimmedNote.length > 58 ? trimmedNote.slice(0, 57) + "…" : trimmedNote;

  return (
    <svg
      id="card"
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Your flavor fingerprint card"
    >
      <rect x={0} y={0} width={W} height={H} rx={18} fill="#1E0F09" />
      <rect x={10} y={10} width={W - 20} height={H - 20} rx={12} fill="none" stroke="#40291A" strokeWidth={1} />

      {/* small murmuration, clear of the centred header text */}
      {Array.from({ length: 18 }, (_, i) => {
        const t = i / 18;
        const bx = 30 + t * 72 + Math.sin(t * 9) * 9;
        const by = 36 + Math.sin(t * 7.3) * 10 + t * 16;
        const s = 1.4 + Math.sin(t * 12) * 0.6;
        return (
          <path
            key={i}
            d={`M${bx - s * 2},${by} Q${bx},${by - s * 1.8} ${bx + s * 2},${by}`}
            stroke={DIM}
            strokeWidth={1}
            fill="none"
            opacity={0.35 + 0.3 * Math.sin(t * 8)}
          />
        );
      })}

      {/* header */}
      <text x={CX} y={62} textAnchor="middle" fontSize={10} fill={DIM} letterSpacing="3.5">
        {`SKYLARK COFFEE · TASTING Nº ${tastingNo}`}
      </text>
      <text
        x={CX}
        y={96}
        textAnchor="middle"
        fontSize={32}
        fill={INK}
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight={700}
      >
        {coffee.name}
      </text>
      <text x={CX} y={118} textAnchor="middle" fontSize={11.5} fill={DIM}>
        {`${coffee.origin} — ${coffee.process}`}
      </text>

      {/* faint family ring with picked families lit */}
      {FAMILIES.map((f, fi) => {
        const [a0, a1] = famArc[fi];
        const picked = picks.some((p) => p.famIdx === fi);
        return (
          <path
            key={fi}
            d={arcPathAt(CX, CY, R + 2, R + 8, a0, a1)}
            fill={familyColor(f.key)}
            opacity={picked ? 0.95 : 0.22}
          />
        );
      })}

      {petals}

      <polygon points={structurePts} fill="#E49336" fillOpacity={0.2} stroke="#E49336" strokeWidth={1.6} strokeLinejoin="round" />

      {/* centre verdict */}
      <circle cx={CX} cy={CY} r={34} fill="#1E0F09" stroke="#553823" strokeWidth={1} />
      <text
        x={CX}
        y={CY + 11}
        textAnchor="middle"
        fontSize={40}
        fill="#E49336"
        fontFamily="'Playfair Display', Georgia, serif"
        fontStyle="italic"
        fontWeight={600}
      >
        {hedonic}
      </text>
      <text x={CX + 22} y={CY + 16} fontSize={11} fill={DIM}>
        /9
      </text>

      {/* picks caption + verdict */}
      <text
        x={CX}
        y={404}
        textAnchor="middle"
        fontSize={13}
        fill={INK}
        fontStyle="italic"
        fontFamily="'Playfair Display', Georgia, serif"
      >
        {names}
      </text>
      <text x={CX} y={426} textAnchor="middle" fontSize={10.5} fill={DIM}>
        {`${HEDONIC[hedonic]} impression of quality`.toUpperCase()}
      </text>

      {noteLine && (
        <text x={CX} y={452} textAnchor="middle" fontSize={11} fill={DIM}>
          {`“${noteLine}”`}
        </text>
      )}

      {/* footer */}
      <line x1={60} y1={474} x2={W - 60} y2={474} stroke="#40291A" strokeWidth={1} />
      <text x={60} y={494} fontSize={9.5} fill={DIM} letterSpacing="1.5">
        {dateLabel.toUpperCase()}
      </text>
      <text x={W - 60} y={494} textAnchor="end" fontSize={9.5} fill={DIM} letterSpacing="1.5">
        SKYLARK.COFFEE
      </text>
    </svg>
  );
});

export default FingerprintCard;
export { W as CARD_WIDTH, H as CARD_HEIGHT };
