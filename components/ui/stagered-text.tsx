"use client";

import { motion } from "framer-motion";

interface StaggeredTextProps {
  text: string; // the full string
  as?: "h1" | "h2" | "p" | "span"; // optional HTML tag
  className?: string; // tailwind / css classes
  staggerDelay?: number; // seconds between letters
  duration?: number; // animation duration per letter
  once?: boolean; // animate only on first scroll into view
}

function StaggeredText({
  text,
  as: Tag = "p",
  className = "",
  staggerDelay = 0.05,
  duration = 0.6,
  once = true,
}: StaggeredTextProps) {
  // Split into letters, preserve spaces
  const letters = text.split("").map((char, i) => (
    <motion.span
      key={`${char}-${i}`}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: i * staggerDelay,
        duration,
        ease: "easeOut",
      }}
      style={{ display: "inline-block" }} // needed for y-transform
    >
      {char === " " ? "\u00A0" : char}
    </motion.span>
  ));

  return (
    <Tag className={className}>
      <motion.span
        viewport={{ once }}
        style={{ display: "inline-block" }} // wrap for viewport trigger
      >
        {letters}
      </motion.span>
    </Tag>
  );
}

export default StaggeredText;
