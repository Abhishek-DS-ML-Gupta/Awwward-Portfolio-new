"use client";

import React, { useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useMotionContext } from "@/components/providers/MotionProvider";
import { EASE_EXPO_OUT } from "@/lib/motion";

const CHAPTERS = [
  { threshold: 0, label: "00 // OVERVIEW" },
  { threshold: 0.16, label: "01 // ARCHIVE" },
  { threshold: 0.56, label: "02 // CRAFT" },
  { threshold: 0.74, label: "03 // MANIFESTO" },
  { threshold: 0.9, label: "04 // CONTACT" },
];

export function ScrollTelemetryHUD() {
  const { preloaderDone } = useMotionContext();
  const { scrollYProgress } = useScroll();
  const [percent, setPercent] = useState(0);
  const [chapter, setChapter] = useState(CHAPTERS[0].label);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setPercent(Math.round(latest * 100));
    for (let i = CHAPTERS.length - 1; i >= 0; i--) {
      if (latest >= CHAPTERS[i].threshold) {
        setChapter(CHAPTERS[i].label);
        break;
      }
    }
  });

  return (
    <motion.aside
      aria-hidden="true"
      initial={{ opacity: 0, y: 16 }}
      animate={preloaderDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.7, delay: 0.5, ease: EASE_EXPO_OUT }}
      className="pointer-events-none fixed bottom-5 left-5 right-5 z-40 hidden md:flex items-center justify-between px-7"
    >
      <div className="flex items-center gap-3 rounded-full border border-outline bg-surface px-3.5 py-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-volt" />
        <span className="font-mono text-[10px] tracking-[0.14em] text-bone uppercase">
          {chapter}
        </span>
      </div>

      <div className="flex items-center gap-3 rounded-full border border-outline bg-surface px-3.5 py-1.5">
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
          SCROLL
        </span>
        <span className="font-mono text-[11px] font-medium text-volt tabular-nums">
          {String(percent).padStart(2, "0")}%
        </span>
      </div>
    </motion.aside>
  );
}
