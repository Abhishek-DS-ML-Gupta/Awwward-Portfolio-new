"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_CURTAIN, EASE_EXPO_OUT } from "@/lib/motion";
import { useMotionContext } from "@/components/providers/MotionProvider";

export function Preloader() {
  const { setPreloaderDone } = useMotionContext();
  const [count, setCount] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isRemoved, setIsRemoved] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const raf = requestAnimationFrame(() => {
        setCount(100);
        setIsRemoved(true);
        setPreloaderDone(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    const duration = 1250; // ms
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic progression for tactile acceleration/deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextCount = Math.round(eased * 100);
      setCount(nextCount);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setIsExiting(true);
          setPreloaderDone(true);
        }, 180);
        setTimeout(() => {
          setIsRemoved(true);
        }, 1050);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [setPreloaderDone]);

  if (isRemoved) return null;

  const formatted = String(count).padStart(3, "0");

  return (
    <AnimatePresence>
      {!isRemoved && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-obsidian px-6 py-8 md:px-14 md:py-12 will-change-[clip-path]"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={
            isExiting
              ? { clipPath: "inset(0% 0% 100% 0%)" }
              : { clipPath: "inset(0% 0% 0% 0%)" }
          }
          transition={{ duration: 0.85, ease: EASE_CURTAIN }}
        >
          {/* Top micro telemetry */}
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
            <span>ABHISHEK GUPTA // PORTFOLIO &apos;26</span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-volt animate-pulse" />
              INITIALIZING MOTION ENGINE
            </span>
          </div>

          {/* Center split-curtain hairline */}
          <div className="relative flex flex-col items-center justify-center">
            <motion.div
              className="h-px w-full max-w-md bg-hairline origin-center"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: count / 100 }}
              transition={{ duration: 0.1, ease: "linear" }}
            />
            <div className="mt-4 flex items-baseline gap-2 font-mono text-xs tracking-[0.14em] text-subtle uppercase">
              <span>GPU COMPOSITOR</span>
              <span className="text-volt">READY</span>
            </div>
          </div>

          {/* Bottom kinetic counter */}
          <div className="flex items-end justify-between">
            <div className="font-mono text-[11px] tracking-[0.14em] text-subtle uppercase">
              <span>LAT 37.7749° N / LON 122.4194° W</span>
            </div>
            <motion.div
              className="font-mono text-[clamp(3.25rem,10vw,7.5rem)] leading-none font-medium tracking-[-0.04em] text-bone tabular-nums"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_EXPO_OUT }}
            >
              {formatted}
              <span className="text-volt text-[0.45em] ml-1 align-top">%</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
