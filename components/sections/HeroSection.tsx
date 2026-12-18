"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { MaskedText } from "@/components/motion/MaskedText";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { useMotionContext } from "@/components/providers/MotionProvider";
import { EASE_EXPO_OUT } from "@/lib/motion";

export function HeroSection() {
  const { preloaderDone, setCursor, resetCursor } = useMotionContext();
  const sectionRef = useRef<HTMLElement>(null);
  const [angle, setAngle] = useState(0);
  const [hyperFocus, setHyperFocus] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const leftLineX = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const rightLineX = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - window.innerWidth / 2;
      const deltaY = e.clientY - window.innerHeight / 2;
      const deg = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      setAngle(deg - 180);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-[120svh] min-h-[100svh] w-full overflow-hidden flex flex-col justify-between px-5 pt-24 pb-8 md:px-12 md:pt-28 md:pb-12"
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 mx-auto max-w-[1440px] px-5 md:px-12"
      >
        <div className="grid h-full grid-cols-4 md:grid-cols-12 gap-4 opacity-40">
          <div className="border-l border-hairline h-full col-span-1" />
          <div className="hidden md:block border-l border-hairline h-full col-span-3" />
          <div className="hidden md:block border-l border-hairline h-full col-span-4" />
          <div className="border-r border-hairline h-full col-span-3 md:col-span-4" />
        </div>
      </div>

      {/* Center Display Headline with Scroll-Linked Split + Inline Ochi Tracking Eyes */}
      <motion.div
        style={{ scale: heroScale, opacity: heroOpacity }}
        onMouseEnter={() => setCursor("text")}
        onMouseLeave={resetCursor}
        className="relative z-10 mx-auto my-auto w-full max-w-[1440px] py-10 md:py-14 will-change-transform"
      >
        <div className="flex flex-col gap-2 md:gap-3">
          <motion.div
            style={{ x: leftLineX }}
            className="flex flex-wrap items-center gap-5 md:gap-8 will-change-transform"
          >
            <MaskedText
              text="KINETIC"
              mode="chars"
              inView={false}
              trigger={preloaderDone}
              delay={0.18}
              as="h1"
              className="font-display text-[clamp(3rem,10vw,8.75rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-bone uppercase"
            />

            {/* Twin Ochi Tracking Eyes inside Hero */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={preloaderDone ? { scale: 1, opacity: 1 } : { scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.35, ease: EASE_EXPO_OUT }}
              onClick={() => setHyperFocus((prev) => !prev)}
              onMouseEnter={() => setCursor("view", hyperFocus ? "CALM MODE" : "HYPER FOCUS")}
              onMouseLeave={() => setCursor("text")}
              className="flex items-center gap-2.5 md:gap-4 rounded-full border border-outline bg-surface px-4 py-2.5 cursor-pointer"
            >
              {[0, 1].map((eyeIndex) => (
                <div
                  key={eyeIndex}
                  className="relative flex h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 items-center justify-center rounded-full border border-outline bg-surface-low"
                >
                  <div className="relative flex h-2/3 w-2/3 items-center justify-center rounded-full bg-bone">
                    <div
                      style={{ transform: `rotate(${angle}deg)` }}
                      className="absolute left-1/2 top-1/2 h-3.5 w-full -translate-x-1/2 -translate-y-1/2 will-change-transform"
                    >
                      <div
                        className={`ml-1 h-3 w-3 md:h-3.5 md:w-3.5 rounded-full transition-colors duration-300 ${
                          hyperFocus ? "bg-volt" : "bg-[#FFFFFF]"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            style={{ x: rightLineX }}
            className="flex flex-wrap items-center gap-x-5 md:gap-x-7 md:pl-[8%] will-change-transform"
          >
            <MaskedText
              text="DIGITAL"
              mode="chars"
              inView={false}
              trigger={preloaderDone}
              delay={0.3}
              as="span"
              className="font-display text-[clamp(3rem,10vw,8.75rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-volt uppercase"
            />
            <MaskedText
              text="INTERFACES"
              mode="chars"
              inView={false}
              trigger={preloaderDone}
              delay={0.42}
              as="span"
              className="font-display text-[clamp(3rem,10vw,8.75rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-bone uppercase"
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Editorial Bio + Magnetic Scroll CTA */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] grid grid-cols-1 md:grid-cols-12 items-end gap-8 pt-6 border-t border-hairline">
        <div className="md:col-span-6">
          <MaskedText
            text={
              "Crafting tactile physics, scroll-driven narratives,\nand high-contrast editorial web experiences."
            }
            mode="lines"
            inView={false}
            trigger={preloaderDone}
            delay={0.5}
            as="p"
            className="text-[clamp(1.05rem,1.45vw,1.35rem)] leading-[1.5] text-bone/90 font-normal"
          />
        </div>

        <div className="md:col-span-6 flex items-center justify-end gap-6">
          <MagneticButton
            href="#work"
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-outline bg-surface text-bone transition-colors duration-200 hover:border-volt hover:bg-volt hover:text-surface-low"
            ariaLabel="Scroll to selected work"
          >
            <ArrowDownRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
