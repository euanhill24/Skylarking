"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import ScrollReveal from "@/components/ui/ScrollReveal";
import AnimatedText from "@/components/ui/AnimatedText";

const steps = [
  {
    number: "01",
    title: "Browse the Catalog",
    description:
      "Find a coffee that catches your eye — filter by origin, process, or roast profile. Every Skylark coffee past and present lives here.",
  },
  {
    number: "02",
    title: "Taste & Explore",
    description:
      "Brew it up, then open the SCA flavor wheel. Tap the notes you pick up — fruity, floral, chocolatey — and build your tasting profile.",
  },
  {
    number: "03",
    title: "Share with the Community",
    description:
      "Post your rating and notes. See what others think. Discover coffees through the community's eyes and add to your next-to-try list.",
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // SVG line draws itself as section scrolls through viewport
  const pathLength = useTransform(scrollYProgress, [0.1, 0.7], [0, 1]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#3E2216] py-24 md:py-32"
    >
      {/* Faint background texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #F4A261 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6">
        {/* Section header */}
        <ScrollReveal>
          <div className="mb-20 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8CB369]">
              How it works
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#FFF8E7] md:text-5xl">
              <AnimatedText text="Three Steps to Your Next Favourite" delay={0.05} />
            </h2>
          </div>
        </ScrollReveal>

        {/* Steps */}
        <div className="relative">
          {/* Animated connecting line (desktop only) */}
          <svg
            className="absolute left-0 right-0 top-8 hidden h-[2px] w-full md:block"
            aria-hidden
            preserveAspectRatio="none"
          >
            <motion.line
              x1="16.66%"
              y1="50%"
              x2="83.33%"
              y2="50%"
              stroke="#A0826D"
              strokeWidth="1"
              strokeDasharray="1"
              style={{ pathLength }}
            />
          </svg>

          <div className="grid gap-12 md:grid-cols-3">
            {steps.map((step, i) => (
              <ScrollReveal key={step.number} delay={i * 0.15}>
                <div className="relative text-center md:text-left">
                  {/* Decorative large number */}
                  <span
                    className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 select-none font-[family-name:var(--font-display)] text-8xl font-bold text-[#FFF8E7]/05 md:left-0 md:translate-x-0"
                    aria-hidden
                  >
                    {step.number}
                  </span>

                  {/* Step number pill */}
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4A261] text-sm font-bold text-[#1E0F09]">
                    {i + 1}
                  </div>

                  <h3 className="mb-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#FFF8E7]">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A0826D]">
                    {step.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
