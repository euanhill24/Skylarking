"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";

// Lazy-load canvas so it never blocks SSR / LCP
const MurmurationCanvas = dynamic(
  () => import("@/components/canvas/MurmurationCanvas"),
  { ssr: false }
);

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.18, delayChildren: 0.4 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: "easeOut" as const },
  },
};

export default function Hero() {
  return (
    <section className="relative flex h-screen min-h-[600px] items-center justify-center overflow-hidden bg-[#1E0F09]">
      {/* Boid murmuration background */}
      <MurmurationCanvas />

      {/* Gradient vignette so text stays readable */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 0%, #1E0F09 100%)",
        }}
      />

      {/* Hero content */}
      <motion.div
        className="relative z-20 mx-auto max-w-3xl px-6 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Eyebrow label */}
        <motion.p
          variants={itemVariants}
          className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#F4A261]"
        >
          A Community Coffee Journal
        </motion.p>

        {/* Main headline */}
        <motion.h1
          variants={itemVariants}
          className="mb-6 font-[family-name:var(--font-display)] text-5xl font-bold leading-tight text-[#FFF8E7] md:text-7xl"
        >
          Every Cup
          <br />
          Has a Story
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          variants={itemVariants}
          className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-[#FFF8E7]/70"
        >
          Discover, rate, and share specialty coffees from Skylark — a 100%
          non-profit roastery. Explore flavour profiles through an interactive
          SCA wheel and connect with the community.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
        >
          <a
            href="/catalog"
            className="inline-flex items-center gap-2 rounded-full bg-[#F4A261] px-8 py-3.5 text-sm font-semibold text-[#1E0F09] transition-transform duration-200 hover:scale-105 hover:bg-[#E49336]"
          >
            Explore the Catalog
            <span aria-hidden>→</span>
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 rounded-full border border-[#FFF8E7]/30 px-8 py-3.5 text-sm font-semibold text-[#FFF8E7]/80 backdrop-blur-sm transition-colors duration-200 hover:border-[#FFF8E7]/60 hover:text-[#FFF8E7]"
          >
            How it works
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
      >
        <motion.div
          className="h-10 w-[1px] origin-top bg-[#FFF8E7]/30"
          animate={{ scaleY: [0, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </section>
  );
}
