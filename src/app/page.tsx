import Link from "next/link";
import Murmuration from "@/components/Murmuration";
import { COFFEES, DEFAULT_COFFEE } from "@/lib/coffees";

export default function Home() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <div className="brand">
          Skylark<span>ing</span>
        </div>
        <div className="eyebrow">100% non-profit specialty coffee</div>
      </nav>

      <section className="hero">
        <Murmuration />
        <div className="hero-body">
          <h1>
            Taste it <em>properly</em>.
          </h1>
          <p className="lede">
            A community journal for Skylark Coffee. Browse what&apos;s roasting now, then record what
            you taste on a guided flavour wheel grounded in the SCA&apos;s 2024 Coffee Value
            Assessment — and take home a flavour fingerprint of every cup.
          </p>
          <div className="hero-cta">
            <Link className="btn" href={`/taste/${DEFAULT_COFFEE.slug}`}>
              Start a tasting →
            </Link>
            <a className="btn ghost" href="#catalogue">
              Browse the coffees
            </a>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <h3>Describe, then judge</h3>
          <p>
            The CVA splits what a coffee is like from whether it&apos;s good. You do the same: the
            wheel and intensities first, one honest 9-point verdict last.
          </p>
        </div>
        <div className="feature">
          <h3>A wheel that guides you</h3>
          <p>
            Tap a family and follow it outward — families first, detail on demand. Stop at whatever
            depth feels true. No wall of 110 terms to freeze on.
          </p>
        </div>
        <div className="feature">
          <h3>A fingerprint to keep</h3>
          <p>
            Every tasting draws a shape no other will: petals for your notes, the structure you felt,
            your verdict at the centre. Download it or save it to the journal.
          </p>
        </div>
      </section>

      <section className="catalogue" id="catalogue">
        <h2>On the roster</h2>
        <p>Pick a coffee and start tasting.</p>
        <div className="coffee-grid">
          {COFFEES.map((c) => (
            <Link key={c.slug} className="coffee-tile" href={`/taste/${c.slug}`}>
              <div className="ct-name">{c.name}</div>
              <div className="ct-origin">
                {c.origin} · {c.process}
              </div>
              <div className="ct-notes">
                {c.roasterNotes.map((n) => (
                  <span className="ct-note" key={n}>
                    {n}
                  </span>
                ))}
              </div>
              <div className="ct-cta">Taste this →</div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="landing-foot">
        <span>Method: SCA Coffee Value Assessment (2024) · Descriptors: SCA / WCR Flavor Wheel</span>
        <span>skylark.coffee — 100% non-profit</span>
      </footer>
    </main>
  );
}
