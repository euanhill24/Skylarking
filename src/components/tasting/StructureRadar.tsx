"use client";

import { AXES } from "@/data/flavor-wheel";
import { axisWord, radarPoint } from "@/lib/tasting";

interface StructureRadarProps {
  intensities: Record<string, number>;
  onChange: (key: string, value: number) => void;
}

export default function StructureRadar({ intensities, onChange }: StructureRadarProps) {
  const cx = 165;
  const cy = 170;
  const R = 110;
  const n = AXES.length;

  const shape = AXES.map((ax, i) => radarPoint(cx, cy, (R * intensities[ax.key]) / 15, i, n));

  return (
    <div className="structure">
      <div className="sliders">
        {AXES.map((ax) => {
          const v = intensities[ax.key];
          return (
            <div className="sl" key={ax.key}>
              <label htmlFor={`ax-${ax.key}`}>
                {ax.name}
                <span className="val num">
                  {axisWord(ax.lo, ax.hi, v)} · {v}
                </span>
              </label>
              <input
                type="range"
                id={`ax-${ax.key}`}
                min={0}
                max={15}
                step={1}
                value={v}
                aria-describedby={`axa-${ax.key}`}
                onChange={(e) => onChange(ax.key, Number(e.target.value))}
              />
              <div className="anchors" id={`axa-${ax.key}`}>
                <span>{ax.lo}</span>
                <span>{ax.hi}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div id="radarbox">
        <svg id="radar" viewBox="0 0 330 330" role="img" aria-label="Structure radar chart">
          {[5, 10, 15].map((ring) => (
            <polygon
              key={ring}
              points={AXES.map((_, i) => radarPoint(cx, cy, (R * ring) / 15, i, n).join(",")).join(" ")}
              fill="none"
              stroke="var(--line)"
              strokeWidth={1}
            />
          ))}
          {AXES.map((ax, i) => {
            const [x, y] = radarPoint(cx, cy, R, i, n);
            const [lx, ly] = radarPoint(cx, cy, R + 26, i, n);
            const [vx, vy] = radarPoint(cx, cy, R + 11, i, n);
            return (
              <g key={ax.key}>
                <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeWidth={1} />
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={12.5}
                  fill="var(--ink-2)"
                  fontWeight={600}
                >
                  {ax.name}
                </text>
                <text
                  x={vx}
                  y={vy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={10.5}
                  fill="var(--ink-3)"
                  className="num"
                >
                  {intensities[ax.key]}
                </text>
              </g>
            );
          })}
          <polygon
            points={shape.map((p) => p.join(",")).join(" ")}
            fill="var(--accent)"
            fillOpacity={0.22}
            stroke="var(--accent)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {shape.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="var(--accent)" stroke="var(--bg)" strokeWidth={2} />
          ))}
        </svg>
      </div>
    </div>
  );
}
