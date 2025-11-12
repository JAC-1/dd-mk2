"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimateTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}

export function AnimateText({
  children,
  className,
  delay = 0,
  duration = 0.5,
}: AnimateTextProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay }}
      className={cn("", className)}
    >
      {children}
    </motion.div>
  );
}

