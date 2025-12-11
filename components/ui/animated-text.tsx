"use client";

import { motion } from "framer-motion";

interface AnimatedTextProps {
    text: string; // the full string
    as?: "h1" | "h2" | "p" | "span"; // optional HTML tag
    className?: string; // tailwind / css classes
    duration?: number; // animation duration per letter
    once?: boolean; // animate only on first scroll into view
    delay?: number; // delay before animation starts
}
// style={{ display: "inline-block" }} // needed for y-transform

export default function AnimatedText({
    text,
    as: Tag = "p",
    className = "",
    duration = 0.6,
    delay = 0.5,
    once = true,
}: AnimatedTextProps) {
    const content = (
        <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay, duration, ease: "easeIn" }}
        >
            {text}
        </motion.span>
    );

    return (
        <Tag className={className}>
            <motion.span
                viewport={{ once }}
                style={{ display: "inline-block" }} // wrap for viewport trigger
            >
                {content}
            </motion.span>
        </Tag>
    );
}
