"use client";

import { HEDONIC } from "@/data/flavor-wheel";

interface HedonicScaleProps {
  value: number;
  onChange: (value: number) => void;
}

/** The CVA's single affective instrument: a 9-point "impression of quality". */
export default function HedonicScale({ value, onChange }: HedonicScaleProps) {
  return (
    <>
      <div className="hedonic" role="group" aria-label="Impression of quality, 1 to 9">
        {Array.from({ length: 9 }, (_, idx) => {
          const i = idx + 1;
          return (
            <button
              key={i}
              type="button"
              className="hed num"
              aria-pressed={i === value}
              onClick={() => onChange(i)}
            >
              {i}
            </button>
          );
        })}
      </div>
      <div className="hed-label">{`“${HEDONIC[value]} impression of quality”`}</div>
    </>
  );
}
