"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type CursorVariant = "default" | "view" | "drag" | "magnetic" | "text" | "hidden";

interface CursorContextValue {
  variant: CursorVariant;
  label: string;
  setCursor: (variant: CursorVariant, label?: string) => void;
  resetCursor: () => void;
  preloaderDone: boolean;
  setPreloaderDone: (done: boolean) => void;
}

const CursorContext = createContext<CursorContextValue>({
  variant: "default",
  label: "",
  setCursor: () => {},
  resetCursor: () => {},
  preloaderDone: false,
  setPreloaderDone: () => {},
});

export function useMotionContext() {
  return useContext(CursorContext);
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [label, setLabel] = useState<string>("");
  const [preloaderDone, setPreloaderDone] = useState<boolean>(false);

  const setCursor = (nextVariant: CursorVariant, nextLabel = "") => {
    setVariant(nextVariant);
    setLabel(nextLabel);
  };

  const resetCursor = () => {
    setVariant("default");
    setLabel("");
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      return;
    }

    let loco: { destroy: () => void } | null = null;
    let cancelled = false;

    // Defer Locomotive Scroll v5 initialization until after React hydration completes
    const rafId = requestAnimationFrame(() => {
      import("locomotive-scroll").then(({ default: LocomotiveScroll }) => {
        if (cancelled) return;
        loco = new LocomotiveScroll({
          lenisOptions: {
            duration: 1.15,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            touchMultiplier: 1.5,
          },
          scrollCallback: () => {
            ScrollTrigger.update();
          },
        });
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      loco?.destroy();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CursorContext.Provider
        value={{
          variant,
          label,
          setCursor,
          resetCursor,
          preloaderDone,
          setPreloaderDone,
        }}
      >
        {children}
      </CursorContext.Provider>
    </MotionConfig>
  );
}
