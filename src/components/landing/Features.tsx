"use client";

import { motion } from "framer-motion";
import AnimatedText from "@/components/ui/AnimatedText";

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
        <path
          d="M4 6h16M4 10h16M4 14h10"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
    title: "Browse & Discover",
    description:
      "Explore the full catalog of current and historic Skylark coffees. Filter by origin, process, roast level, and more.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
        <path
          d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: "Rate & Review",
    description:
      "Log your tasting notes after every brew. Share your experience and see how the community rates the same coffees.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    ),
    title: "Flavor Wheel",
    description:
      "Explore coffee profiles visually through an interactive SCA flavor wheel. Tap any segment to drill into specific taste notes.",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

export default function Features() {
  return (
    <section className="bg-[#FFF8E7] py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section header */}
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#6A994E]">
            What you can do
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#3E2216] md:text-5xl">
            <AnimatedText text="Your Coffee, Your Journal" delay={0.05} />
          </h2>
        </div>

        {/* Card grid */}
        <motion.div
          className="grid gap-8 md:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          transition={{ staggerChildren: 0.18 }}
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              whileHover={{
                scale: 1.03,
                boxShadow: "0 24px 48px rgba(30, 15, 9, 0.12)",
              }}
              className="group flex flex-col rounded-3xl border border-[#FFF0CC] bg-[#FFFDF7] p-8 transition-colors duration-300 hover:border-[#F4A261]/40"
            >
              {/* Icon */}
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0CC] text-[#E49336] transition-colors duration-300 group-hover:bg-[#F4A261]/20">
                {feature.icon}
              </div>

              {/* Text */}
              <h3 className="mb-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#3E2216]">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#6B4226]">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
