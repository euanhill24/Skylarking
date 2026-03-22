import ScrollReveal from "@/components/ui/ScrollReveal";
import AnimatedText from "@/components/ui/AnimatedText";

export default function CTABanner() {
  return (
    <section className="bg-gradient-to-br from-[#F4A261] to-[#E49336] py-24 md:py-32">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <ScrollReveal>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#3E2216]/60">
            Free to use · Community driven · Non-profit
          </p>

          <h2 className="mb-6 font-[family-name:var(--font-display)] text-4xl font-bold text-[#1E0F09] md:text-5xl">
            <AnimatedText text="Join the Conversation" delay={0.08} />
          </h2>

          <p className="mx-auto mb-10 max-w-lg text-base leading-relaxed text-[#3E2216]/80">
            Skylarking is completely free. Sign in to log tasting notes, rate
            coffees, and contribute to the community journal for Skylark Coffee.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a
              href="/catalog"
              className="inline-flex items-center gap-2 rounded-full bg-[#1E0F09] px-8 py-3.5 text-sm font-semibold text-[#FFF8E7] transition-transform duration-200 hover:scale-105"
            >
              Browse Coffees
            </a>
            <a
              href="/log"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1E0F09]/30 px-8 py-3.5 text-sm font-semibold text-[#1E0F09] transition-colors duration-200 hover:border-[#1E0F09]/60"
            >
              Log a Tasting
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
