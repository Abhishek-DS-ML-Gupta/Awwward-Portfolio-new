"use client";

import React from "react";
import { useMotionContext } from "@/components/providers/MotionProvider";
import SketchReveal from "@/components/ui/sketch-reveal";

export function OchiEyesSection() {
  const { setCursor, resetCursor } = useMotionContext();

  return (
    <section
      data-scroll-section
      className="relative w-full py-12 md:py-20 px-5 md:px-12 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div
          data-scroll
          data-scroll-speed="-0.08"
          suppressHydrationWarning
          onMouseEnter={() => setCursor("view", "HOVER REVEAL")}
          onMouseLeave={resetCursor}
          className="relative w-full h-[58vh] md:h-[72vh] rounded-[20px] border border-outline bg-surface-low overflow-hidden"
        >
          <SketchReveal
            from="/images/sketch-before.svg"
            to="/images/sketch-after.svg"
            mode="hover"
            edgeColor="#FF2F00"
            sparkle={1.2}
            height="100%"
            className="h-full w-full"
          />
        </div>
      </div>
    </section>
  );
}
