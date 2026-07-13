"use client";

import { useRef, useState } from "react";
import {
  FAMILIES,
  familyLeafCount,
  leafCount,
  pickId,
  type Pick,
} from "@/data/flavor-wheel";
import { arcPath, familyColor, familyTint } from "@/lib/tasting";

const CREAM = "#FFFDF7";

interface RadialLabelProps {
  r: number;
  aMid: number;
  text: string;
  size: number;
  color: string;
  weight?: number;
}

/** A label laid along the wheel's radius, flipped upright on the left half. */
function RadialLabel({ r, aMid, text, size, color, weight = 500 }: RadialLabelProps) {
  const deg = (aMid * 180) / Math.PI;
  const flip = deg > 90 && deg < 270;
  const transform = `rotate(${(deg - 90).toFixed(2)}) translate(${r},0)${flip ? " rotate(180)" : ""}`;
  return (
    <text
      x={0}
      y={0}
      fontSize={size}
      fill={color}
      textAnchor={flip ? "end" : "start"}
      dominantBaseline="middle"
      fontWeight={weight}
      transform={transform}
    >
      {text}
    </text>
  );
}

interface ArcProps {
  d: string;
  fill: string;
  label: string;
  path: string;
  stroke?: string;
  strokeWidth?: number;
  onPick: () => void;
  onHover: (label: string, path: string, e: React.MouseEvent) => void;
  onLeave: () => void;
}

function Arc({ d, fill, label, path, stroke, strokeWidth, onPick, onHover, onLeave }: ArcProps) {
  return (
    <path
      className="arc"
      d={d}
      fill={fill}
      stroke={stroke ?? "var(--bg)"}
      strokeWidth={strokeWidth ?? 2}
      tabIndex={0}
      role="button"
      aria-label={path ? `${label} — ${path}` : label}
      onMouseMove={(e) => onHover(label, path, e)}
      onMouseLeave={onLeave}
      onClick={onPick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick();
        }
      }}
    />
  );
}

interface Tip {
  label: string;
  path: string;
  x: number;
  y: number;
}

interface TastingWheelProps {
  picks: Pick[];
  level: number | null;
  onSetLevel: (level: number | null) => void;
  onToggle: (pick: Pick) => void;
}

export default function TastingWheel({ picks, level, onSetLevel, onToggle }: TastingWheelProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const isPicked = (id: string) => picks.some((p) => p.id === id);

  const showTip = (label: string, path: string, e: React.MouseEvent) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    let x = e.clientX - box.left + 14;
    const y = e.clientY - box.top + 10;
    x = Math.min(x, box.width - 240);
    setTip({ label, path, x, y });
  };
  const hideTip = () => setTip(null);

  const crumb =
    level === null ? (
      "The whole wheel — tap a family"
    ) : (
      <>
        <b>{FAMILIES[level].name}</b> — tap any ring to pick it · centre to go back
      </>
    );

  return (
    <>
      <div className="crumb">{crumb}</div>
      <div id="wheelbox" ref={boxRef}>
        <svg
          id="wheel"
          viewBox="-320 -320 640 640"
          role="group"
          aria-label="SCA coffee flavor wheel"
        >
          <g className="wheel-enter" key={level ?? "overview"}>
            {level === null ? (
              <WheelOverview showTip={showTip} hideTip={hideTip} onSetLevel={onSetLevel} />
            ) : (
              <WheelFamily
                fi={level}
                isPicked={isPicked}
                onToggle={onToggle}
                onSetLevel={onSetLevel}
                showTip={showTip}
                hideTip={hideTip}
              />
            )}
          </g>
        </svg>
        {tip && (
          <div className="tip" role="status" style={{ left: tip.x, top: tip.y, opacity: 1 }}>
            <span className="path">{tip.path}</span>
            {tip.label}
          </div>
        )}
      </div>
    </>
  );
}

function WheelOverview({
  showTip,
  hideTip,
  onSetLevel,
}: {
  showTip: (l: string, p: string, e: React.MouseEvent) => void;
  hideTip: () => void;
  onSetLevel: (l: number | null) => void;
}) {
  const weights = FAMILIES.map((f) => familyLeafCount(f) + 4);
  const total = weights.reduce((a, b) => a + b, 0);
  const nodes: React.ReactNode[] = [];
  let a0 = 0;

  FAMILIES.forEach((f, fi) => {
    const a1 = a0 + (weights[fi] / total) * 2 * Math.PI;
    const base = familyColor(f.key);
    const open = () => {
      hideTip();
      onSetLevel(fi);
    };
    const aMid = (a0 + a1) / 2;
    const groups: React.ReactNode[] = [];
    let ga0 = a0;
    f.groups.forEach((gr, gi) => {
      const ga1 = ga0 + (leafCount(gr) / familyLeafCount(f)) * (a1 - a0);
      const gMid = (ga0 + ga1) / 2;
      const fits = (ga1 - ga0) * 230 > gr.name.length * 7.2;
      groups.push(
        <g key={`g${gi}`}>
          <Arc
            d={arcPath(200, 262, ga0, ga1)}
            fill={familyTint(f.key, 0.42)}
            label={gr.name}
            path={f.name}
            onPick={open}
            onHover={showTip}
            onLeave={hideTip}
          />
          {fits && (
            <RadialLabel r={206} aMid={gMid} text={gr.name} size={10.5} color="var(--ink-2)" />
          )}
        </g>,
      );
      ga0 = ga1;
    });

    nodes.push(
      <g key={fi}>
        <Arc
          d={arcPath(112, 196, a0, a1)}
          fill={base}
          label={f.name}
          path="tap to open"
          onPick={open}
          onHover={showTip}
          onLeave={hideTip}
        />
        <RadialLabel r={120} aMid={aMid} text={f.name} size={15} color={CREAM} weight={600} />
        {groups}
      </g>,
    );
    a0 = a1;
  });

  return (
    <>
      {nodes}
      <g className="center-btn">
        <circle cx={0} cy={0} r={100} fill="none" />
        <text x={0} y={-8} textAnchor="middle" fontSize={13} fill="var(--ink-3)" letterSpacing="2">
          TASTES LIKE…
        </text>
        <text
          x={0}
          y={18}
          textAnchor="middle"
          fontSize={17}
          fill="var(--ink)"
          fontStyle="italic"
          fontFamily="'Playfair Display', Georgia, serif"
        >
          tap a family
        </text>
      </g>
    </>
  );
}

function WheelFamily({
  fi,
  isPicked,
  onToggle,
  onSetLevel,
  showTip,
  hideTip,
}: {
  fi: number;
  isPicked: (id: string) => boolean;
  onToggle: (p: Pick) => void;
  onSetLevel: (l: number | null) => void;
  showTip: (l: string, p: string, e: React.MouseEvent) => void;
  hideTip: () => void;
}) {
  const f = FAMILIES[fi];
  const base = familyColor(f.key);
  const total = familyLeafCount(f);
  const nodes: React.ReactNode[] = [];
  let a0 = 0;

  f.groups.forEach((gr, gi) => {
    const a1 = a0 + (leafCount(gr) / total) * 2 * Math.PI;
    const gid = pickId(fi, gr.name);
    const sel = isPicked(gid);
    const aMid = (a0 + a1) / 2;
    const fits = (a1 - a0) * 150 > gr.name.length * 7.6;
    const groupLabel = fits ? gr.name : gr.name.slice(0, 10) + "…";

    const leaves: React.ReactNode[] = [];
    if (gr.leaves) {
      let la0 = a0;
      gr.leaves.forEach((leaf, li) => {
        const la1 = la0 + (a1 - a0) / gr.leaves!.length;
        const lid = pickId(fi, gr.name, leaf);
        const lsel = isPicked(lid);
        const lMid = (la0 + la1) / 2;
        leaves.push(
          <g key={`l${li}`}>
            <Arc
              d={arcPath(200, 304, la0, la1)}
              fill={lsel ? base : familyTint(f.key, 0.5)}
              stroke={lsel ? "var(--ink)" : undefined}
              strokeWidth={lsel ? 2.5 : undefined}
              label={leaf}
              path={`${f.name} · ${gr.name}`}
              onPick={() => onToggle({ id: lid, famIdx: fi, name: leaf, path: `${f.name} · ${gr.name}` })}
              onHover={showTip}
              onLeave={hideTip}
            />
            <RadialLabel
              r={208}
              aMid={lMid}
              text={leaf}
              size={10.5}
              color={lsel ? CREAM : "var(--ink-2)"}
              weight={lsel ? 600 : 500}
            />
          </g>,
        );
        la0 = la1;
      });
    }

    nodes.push(
      <g key={gi}>
        <Arc
          d={arcPath(112, 196, a0, a1)}
          fill={sel ? base : familyTint(f.key, 0.16)}
          stroke={sel ? "var(--ink)" : undefined}
          strokeWidth={sel ? 2.5 : undefined}
          label={gr.name}
          path={`${f.name} — tap to pick`}
          onPick={() => onToggle({ id: gid, famIdx: fi, name: gr.name, path: f.name })}
          onHover={showTip}
          onLeave={hideTip}
        />
        <RadialLabel r={120} aMid={aMid} text={groupLabel} size={fits ? 12.5 : 11} color={CREAM} weight={600} />
        {leaves}
      </g>,
    );
    a0 = a1;
  });

  const back = () => {
    hideTip();
    onSetLevel(null);
  };
  const [l1, l2] = splitHint(f.hint);

  return (
    <>
      {nodes}
      <g
        className="center-btn"
        tabIndex={0}
        role="button"
        aria-label="Back to all families"
        onClick={back}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            back();
          }
        }}
      >
        <circle cx={0} cy={0} r={100} fill="var(--bg-2)" stroke="var(--line)" strokeWidth={1.5} />
        <text
          x={0}
          y={-4}
          textAnchor="middle"
          fontSize={19}
          fill="var(--ink)"
          fontFamily="'Playfair Display', Georgia, serif"
          fontWeight={600}
        >
          {f.name}
        </text>
        <text x={0} y={20} textAnchor="middle" fontSize={12} fill="var(--ink-3)">
          ← all families
        </text>
        <text x={0} y={42} textAnchor="middle" fontSize={10.5} fill="var(--ink-3)">
          {l1}
        </text>
        {l2 && (
          <text x={0} y={57} textAnchor="middle" fontSize={10.5} fill="var(--ink-3)">
            {l2.length > 26 ? l2.slice(0, 25) + "…" : l2}
          </text>
        )}
      </g>
    </>
  );
}

/** Wrap the family hint onto two centred lines under the back button. */
function splitHint(hint: string): [string, string] {
  let l1 = "";
  let l2 = "";
  for (const w of hint.split(" ")) {
    if (`${l1} ${w}`.trim().length <= 26 && !l2) l1 = `${l1} ${w}`.trim();
    else l2 = `${l2} ${w}`.trim();
  }
  return [l1, l2];
}
