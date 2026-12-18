"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE_EXPO_OUT, STAGGER_CHAR, STAGGER_LINE } from "@/lib/motion";

interface MaskedTextProps {
  text: string;
  mode?: "chars" | "words" | "lines";
  className?: string;
  delay?: number;
  stagger?: number;
  inView?: boolean;
  trigger?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

export function MaskedText({
  text,
  mode = "lines",
  className = "",
  delay = 0,
  stagger,
  inView = true,
  trigger = true,
  as = "div",
}: MaskedTextProps) {
  const Tag = motion[as];

  if (mode === "chars") {
    const chars = Array.from(text);
    const step = stagger ?? STAGGER_CHAR;

    return (
      <Tag className={`inline-block ${className}`} aria-label={text}>
        {chars.map((char, i) => (
          <span key={i} className="inline-block overflow-hidden align-bottom">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "112%", opacity: 0 }}
              animate={
                !inView && trigger
                  ? { y: "0%", opacity: 1 }
                  : !inView
                    ? { y: "112%", opacity: 0 }
                    : undefined
              }
              whileInView={inView ? { y: "0%", opacity: 1 } : undefined}
              viewport={{ once: true, margin: "-8%" }}
              transition={{
                duration: 0.78,
                delay: delay + i * step,
                ease: EASE_EXPO_OUT,
              }}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          </span>
        ))}
      </Tag>
    );
  }

  if (mode === "words") {
    const words = text.split(" ");
    const step = stagger ?? STAGGER_LINE * 0.55;

    return (
      <Tag className={className} aria-label={text}>
        {words.map((word, i) => (
          <span key={i} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "112%", opacity: 0 }}
              animate={
                !inView && trigger
                  ? { y: "0%", opacity: 1 }
                  : !inView
                    ? { y: "112%", opacity: 0 }
                    : undefined
              }
              whileInView={inView ? { y: "0%", opacity: 1 } : undefined}
              viewport={{ once: true, margin: "-8%" }}
              transition={{
                duration: 0.85,
                delay: delay + i * step,
                ease: EASE_EXPO_OUT,
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    );
  }

  // Default: "lines" — split by newline character
  const lines = text.split("\n");
  const step = stagger ?? STAGGER_LINE;

  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden">
          <motion.span
            className="block will-change-transform"
            initial={{ y: "112%", opacity: 0 }}
            animate={
              !inView && trigger
                ? { y: "0%", opacity: 1 }
                : !inView
                  ? { y: "112%", opacity: 0 }
                  : undefined
            }
            whileInView={inView ? { y: "0%", opacity: 1 } : undefined}
            viewport={{ once: true, margin: "-8%" }}
            transition={{
              duration: 0.9,
              delay: delay + i * step,
              ease: EASE_EXPO_OUT,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
