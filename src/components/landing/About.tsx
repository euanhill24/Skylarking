import ScrollReveal from "@/components/ui/ScrollReveal";
import AnimatedText from "@/components/ui/AnimatedText";

const stats = [
  { value: "100%", label: "Non-profit" },
  { value: "Single", label: "Origin focused" },
  { value: "Open", label: "Community driven" },
];

export default function About() {
  return (
    <section className="bg-[#FFFDF7] py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-16 md:grid-cols-2 md:items-center">
          {/* Text column */}
          <ScrollReveal direction="left">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#6A994E]">
              About Skylark Coffee
            </p>
            <h2 className="mb-6 font-[family-name:var(--font-display)] text-4xl font-bold leading-snug text-[#3E2216] md:text-5xl">
              <AnimatedText text="Roasted with Purpose" delay={0.1} />
            </h2>
            <p className="mb-5 text-base leading-relaxed text-[#6B4226]">
              Skylark Coffee is a 100% non-profit specialty roastery. Every bag
              sold, every subscription placed — all proceeds flow back into the
              community. No shareholders. No profit motive. Just great coffee
              doing good.
            </p>
            <p className="mb-10 text-base leading-relaxed text-[#6B4226]">
              Skylarking is the community journal for Skylark&apos;s coffees.
              Browse the full catalog of current and historic offerings, log your
              own tasting notes, and see what the community is drinking.
            </p>

            {/* Stat pills */}
            <div className="flex flex-wrap gap-4">
              {stats.map((stat, i) => (
                <ScrollReveal key={stat.label} delay={i * 0.12}>
                  <div className="rounded-2xl border border-[#FFF0CC] bg-[#FFF8E7] px-6 py-4 text-center">
                    <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#E49336]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#A0826D]">
                      {stat.label}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>

          {/* Visual column — decorative placeholder with brand colours */}
          <ScrollReveal direction="right" delay={0.1}>
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-[#3E2216]">
              {/* Decorative layered circles representing the tasting wheel */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative h-64 w-64">
                  {[1, 0.72, 0.44].map((scale, i) => (
                    <div
                      key={i}
                      className="absolute inset-0 rounded-full border border-[#A0826D]/40"
                      style={{ transform: `scale(${scale})` }}
                    />
                  ))}
                  {/* Central dot */}
                  <div className="absolute inset-0 m-auto h-6 w-6 rounded-full bg-[#F4A261]" />
                </div>
              </div>

              {/* Corner label */}
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-[#1E0F09]/70 px-5 py-4 backdrop-blur-sm">
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#FFF8E7]">
                  SCA Flavor Wheel
                </p>
                <p className="mt-1 text-xs text-[#A0826D]">
                  Explore every note — from bright citrus to dark chocolate
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
