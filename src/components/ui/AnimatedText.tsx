"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface AnimatedTextProps {
  text: string;
  className?: string;
  /** Extra delay before the first word starts (seconds) */
  delay?: number;
  /** Whether to trigger once on viewport entry (default true) */
  once?: boolean;
}

const wordVariants = {
  hidden: { opacity: 0, y: 18, clipPath: "inset(0 0 100% 0)" },
  visible: { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" },
};

/**
 * Splits text into words and reveals them one-by-one with a stagger.
 * Wraps in a <span> so it's inline-friendly inside headings.
 */
export default function AnimatedText({
  text,
  className,
  delay = 0,
  once = true,
}: AnimatedTextProps) {
  const reduced = useReducedMotion();
  const words = text.split(" ");

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      className={`inline-flex flex-wrap gap-x-[0.25em] ${className ?? ""}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once }}
      transition={{
        delayChildren: delay,
        staggerChildren: 0.07,
      }}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          variants={wordVariants}
          transition={{ duration: 0.55, ease: "easeOut" }}
          style={{ display: "inline-block" }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}
