"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AXES,
  FAMILIES,
  HEDONIC,
  MAX_PICKS,
  SEARCH_INDEX,
  type Pick,
} from "@/data/flavor-wheel";
import { familyColor } from "@/lib/tasting";
import { BREW_METHODS, type BrewMethod, type Coffee } from "@/lib/coffees";
import { saveTasting } from "@/lib/save-tasting";
import TastingWheel from "./TastingWheel";
import StructureRadar from "./StructureRadar";
import HedonicScale from "./HedonicScale";
import FingerprintCard, { CARD_HEIGHT, CARD_WIDTH } from "./FingerprintCard";

const SVGNS = "http://www.w3.org/2000/svg";
const STEPS = ["Nose & cup", "Structure", "Impression", "Fingerprint"];
const defaultIntensities = (): Record<string, number> =>
  Object.fromEntries(AXES.map((a) => [a.key, a.v]));

// Impure, client-only values, kept at module scope so they run at call time
// (in an event handler) rather than being analysed as render code.
const randomTastingNo = (): number => Math.floor(Math.random() * 900) + 100;
const todayLabel = (): string =>
  new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function TastingFlow({ coffee }: { coffee: Coffee }) {
  const [current, setCurrent] = useState(0);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [level, setLevel] = useState<number | null>(null);
  const [intensities, setIntensities] = useState<Record<string, number>>(defaultIntensities);
  const [hedonic, setHedonic] = useState(7);
  const [note, setNote] = useState("");
  const [brew, setBrew] = useState<BrewMethod>(BREW_METHODS[0]);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Generated when the taster reaches the finale (an event, not an effect) so
  // the values are client-only and never trigger a hydration mismatch.
  const [tastingNo, setTastingNo] = useState(0);
  const [dateLabel, setDateLabel] = useState("");

  const cardRef = useRef<SVGSVGElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  };

  const togglePick = (p: Pick) => {
    setPicks((prev) => {
      const i = prev.findIndex((q) => q.id === p.id);
      if (i >= 0) return prev.filter((q) => q.id !== p.id);
      if (prev.length >= MAX_PICKS) {
        showToast("Five notes is the cupping limit — remove one first");
        return prev;
      }
      return [...prev, p];
    });
  };

  const goto = (step: number) => {
    if (step === 3 && !tastingNo) {
      setTastingNo(randomTastingNo());
      setDateLabel(todayLabel());
    }
    setCurrent(step);
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return SEARCH_INDEX.filter(
      (x) => x.name.toLowerCase().includes(q) || x.path.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".searchwrap")) setSearchOpen(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const reset = () => {
    setPicks([]);
    setLevel(null);
    setIntensities(defaultIntensities());
    setHedonic(7);
    setNote("");
    setQuery("");
    setTastingNo(0); // fresh fingerprint number next time
    goto(0);
  };

  const onSave = async () => {
    const res = await saveTasting({
      coffee_slug: coffee.slug,
      brew_method: brew,
      descriptors: picks,
      intensities,
      impression: hedonic,
      note,
    });
    if (res.ok && res.demo)
      showToast("Saved to your journal — cheers! (demo: connect Supabase to persist)");
    else if (res.ok) showToast("Saved to your journal — cheers!");
    else showToast("Couldn’t save — " + res.error);
  };

  const onDownload = () => {
    const svg = cardRef.current;
    if (!svg) return;
    let fontCss = "";
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        for (const rule of Array.from(sheet.cssRules)) {
          if (rule instanceof CSSFontFaceRule) fontCss += rule.cssText + "\n";
        }
      } catch {
        // cross-origin stylesheet — skip
      }
    }
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", SVGNS);
    clone.setAttribute("width", String(CARD_WIDTH * 2.571));
    clone.setAttribute("height", String(CARD_HEIGHT * 2.571));
    if (fontCss) {
      const st = document.createElementNS(SVGNS, "style");
      st.textContent = fontCss;
      clone.insertBefore(st, clone.firstChild);
    }
    const blob = new Blob([new XMLSerializer().serializeToString(clone)], {
      type: "image/svg+xml",
    });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = 1080;
      cv.height = 1337;
      cv.getContext("2d")?.drawImage(img, 0, 0, 1080, 1337);
      URL.revokeObjectURL(url);
      try {
        const a = document.createElement("a");
        a.download = `skylark-tasting-${coffee.slug}.png`;
        a.href = cv.toDataURL("image/png");
        a.click();
        showToast("Card downloaded — share it around");
      } catch {
        showToast("Couldn’t export — try a screenshot instead");
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast("Couldn’t export — try a screenshot instead");
    };
    img.src = url;
  };

  return (
    <div className="wrap">
      <header className="top">
        <div className="masthead">
          <div>
            <div className="eyebrow">Skylark Coffee · Community Journal</div>
            <h1 className="title">
              The <span className="amp">Tasting</span>
            </h1>
          </div>
        </div>

        <div className="coffee-card">
          <svg className="bean" viewBox="0 0 52 52" aria-hidden="true">
            <ellipse cx={26} cy={26} rx={17} ry={23} transform="rotate(24 26 26)" fill="var(--accent)" opacity={0.92} />
            <path d="M17 9 C31 20 21 33 35 43" stroke="var(--bg)" strokeWidth={3.4} fill="none" strokeLinecap="round" />
          </svg>
          <div className="coffee-meta">
            <div className="coffee-name">{coffee.name}</div>
            <div className="coffee-origin">
              {coffee.origin} — {coffee.process} · {coffee.roast}
            </div>
          </div>
          <div className="brews" role="group" aria-label="How did you brew it?">
            {BREW_METHODS.map((m) => (
              <button
                key={m}
                type="button"
                className="brew"
                aria-pressed={m === brew}
                onClick={() => setBrew(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </header>

      <nav className="stepper" aria-label="Tasting steps">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            className={`step${i < current ? " done" : ""}`}
            aria-current={i === current ? "step" : undefined}
            disabled={i > current}
            onClick={() => i <= current && goto(i)}
          >
            <span className="n">{i + 1}</span>
            <span className="lbl">{label}</span>
          </button>
        ))}
      </nav>

      {/* Chapter 1: descriptors */}
      <section className={`chapter${current === 0 ? " on" : ""}`} aria-label="Nose and cup">
        <div className="chap-head">
          <h2>First, the nose. Then a good slurp.</h2>
          <p>
            Tap a family on the wheel and follow it outward — the further out, the more precise. Pick
            up to <b>five</b> notes that jump out. One honest word beats five clever ones.
          </p>
        </div>

        <div className="wheel-zone">
          <TastingWheel picks={picks} level={level} onSetLevel={setLevel} onToggle={togglePick} />

          <div className="pickbar">
            <div className="searchwrap">
              <input
                id="search"
                type="search"
                placeholder="Or type it — “bergamot”? try citrus, floral, black tea…"
                autoComplete="off"
                aria-label="Search flavor notes"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) {
                    togglePick(results[0]);
                    setQuery("");
                    setSearchOpen(false);
                  }
                }}
              />
              {searchOpen && results.length > 0 && (
                <div className="results open" role="listbox">
                  {results.map((h, i) => (
                    <button
                      key={h.id}
                      type="button"
                      className={`result${i === 0 ? " hot" : ""}`}
                      role="option"
                      aria-selected={i === 0}
                      onClick={() => {
                        togglePick(h);
                        setQuery("");
                        setSearchOpen(false);
                      }}
                    >
                      <span className="dot" style={{ background: familyColor(FAMILIES[h.famIdx].key) }} />
                      <span>{h.name}</span>
                      <span className="fam">{h.path}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="chips" aria-live="polite">
              {picks.length === 0 && <span className="hintline">Your notes will collect here.</span>}
              {picks.map((p) => (
                <span className="chip" key={p.id}>
                  <span className="dot" style={{ background: familyColor(FAMILIES[p.famIdx].key) }} />
                  <span>{p.name}</span>
                  <button className="x" aria-label={`Remove ${p.name}`} onClick={() => togglePick(p)}>
                    ✕
                  </button>
                </span>
              ))}
              <span className="count">
                <b>{picks.length}</b> of {MAX_PICKS}
              </span>
            </div>
          </div>
        </div>

        <div className="chapnav">
          <span className="hintline">Not sure? Even one word is plenty — or skip ahead.</span>
          <button className="btn" onClick={() => goto(1)}>
            The structure →
          </button>
        </div>
      </section>

      {/* Chapter 2: structure */}
      <section className={`chapter${current === 1 ? " on" : ""}`} aria-label="Structure">
        <div className="chap-head">
          <h2>The shape of it.</h2>
          <p>
            Slide by feel — this is the CVA’s 0–15 intensity scale, not a score. There are no wrong
            answers, only your palate.
          </p>
        </div>

        <StructureRadar
          intensities={intensities}
          onChange={(key, value) => setIntensities((prev) => ({ ...prev, [key]: value }))}
        />

        <div className="chapnav">
          <button className="btn ghost" onClick={() => goto(0)}>
            ← Back to the wheel
          </button>
          <button className="btn" onClick={() => goto(2)}>
            Your impression →
          </button>
        </div>
      </section>

      {/* Chapter 3: impression */}
      <section className={`chapter${current === 2 ? " on" : ""}`} aria-label="Impression">
        <div className="chap-head">
          <h2>Your verdict, in one honest number.</h2>
          <p>
            The cupping table asks a single affective question: what is your{" "}
            <em>impression of quality</em>? Nine means it rearranged your morning.
          </p>
        </div>

        <HedonicScale value={hedonic} onChange={setHedonic} />

        <textarea
          id="note"
          placeholder="Anything else? “Like apricot jam on toast at my gran’s” is a perfect tasting note. (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="chapnav">
          <button className="btn ghost" onClick={() => goto(1)}>
            ← Back to structure
          </button>
          <button className="btn" onClick={() => goto(3)}>
            Develop my fingerprint →
          </button>
        </div>
      </section>

      {/* Chapter 4: fingerprint */}
      <section className={`chapter${current === 3 ? " on" : ""}`} aria-label="Your flavor fingerprint">
        <div className="finale">
          <div id="cardbox">
            <FingerprintCard
              ref={cardRef}
              coffee={coffee}
              picks={picks}
              intensities={intensities}
              hedonic={hedonic}
              note={note}
              tastingNo={tastingNo}
              dateLabel={dateLabel}
            />
          </div>
          <div className="finale-side">
            <h2>Your flavor fingerprint.</h2>
            <p>
              No two tastings draw the same shape. The petals are your flavor notes in their wheel
              positions; the inner form is the structure you felt; the number is your verdict.
            </p>
            <p>
              Save it to the community journal, or download the card and send it to someone who needs
              better coffee.
            </p>
            <div className="actions">
              <button className="btn" onClick={onSave}>
                Save to journal
              </button>
              <button className="btn ghost" onClick={onDownload}>
                Download card
              </button>
              <button className="btn ghost" onClick={reset}>
                Taste again
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="colophon">
        <span>
          Descriptors: SCA / WCR Coffee Taster’s Flavor Wheel · Method: SCA Coffee Value Assessment
          (2024)
        </span>
        <span>skylark.coffee — 100% non-profit</span>
      </footer>

      <div className={`toast${toast ? " show" : ""}`}>{toast || HEDONIC[0] || " "}</div>
    </div>
  );
}
