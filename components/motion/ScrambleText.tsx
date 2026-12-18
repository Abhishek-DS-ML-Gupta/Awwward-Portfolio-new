"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/°✦";

interface ScrambleTextProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  autoPlay?: boolean;
}

/**
 * Zero-relayout glyph scramble inspired by Igloo Inc's SDF offset scramble.
 * Preserves exact character length to avoid DOM reflow during animation.
 */
export function ScrambleText({
  text,
  className = "",
  triggerOnHover = true,
  autoPlay = false,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number | undefined>(undefined);

  const runScramble = useCallback(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(text);
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    let frame = 0;
    const totalFrames = Math.max(14, text.length * 2);

    const step = () => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " ") {
          next += " ";
        } else if (i < revealedCount) {
          next += ch;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setDisplay(next);

      if (frame < totalFrames) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [text]);

  useEffect(() => {
    if (autoPlay) {
      const raf = requestAnimationFrame(() => runScramble());
      return () => cancelAnimationFrame(raf);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [autoPlay, runScramble]);

  return (
    <span
      onMouseEnter={triggerOnHover ? runScramble : undefined}
      className={`inline-block tabular-nums ${className}`}
    >
      {display}
    </span>
  );
}

