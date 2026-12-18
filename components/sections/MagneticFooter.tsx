"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Check, Copy, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { HairlineRule } from "@/components/motion/HairlineRule";
import {
  ParticleMorph,
  type VsIconName,
  type VsParticleMorphElement,
  type VsParticleShape,
} from "@/components/ui/particle-morph";
import { ScrambleText } from "@/components/motion/ScrambleText";
import { useMotionContext } from "@/components/providers/MotionProvider";
import { EASE_EXPO_OUT } from "@/lib/motion";

const SOCIALS: { label: string; href: string; morphIcon: VsIconName }[] = [
  {
    label: "GitHub",
    href: "https://github.com/Abhishek-DS-ML-Gupta",
    morphIcon: "github",
  },
  {
    label: "X / Twitter",
    href: "https://x.com/Abhishek932423",
    morphIcon: "x",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/abhishek-gupta-0442132b6/",
    morphIcon: "linkedin",
  },
];

const EMAIL = "amansg710@gmail.com";

export function MagneticFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const { setCursor, resetCursor } = useMotionContext();
  const [copied, setCopied] = useState(false);
  const [activeShape, setActiveShape] = useState<VsParticleShape>("name");
  const [activeIcon, setActiveIcon] = useState<VsIconName | null>(null);
  const [activeWord, setActiveWord] = useState<string | null>("ABHISHEK");

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });

  const headlineScale = useTransform(scrollYProgress, [0, 1], [0.88, 1.0]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.7], [0.4, 1]);

  const triggerIconMorph = (icon: VsIconName) => {
    const el = footerRef.current?.querySelector(
      ".vs-particle-morph"
    ) as VsParticleMorphElement | null;
    el?.vsParticleMorph?.goIcon(icon);
    setActiveShape(icon);
    setActiveIcon(icon);
    setActiveWord(null);
  };

  const triggerWordMorph = (nameWord: string) => {
    const el = footerRef.current?.querySelector(
      ".vs-particle-morph"
    ) as VsParticleMorphElement | null;
    el?.vsParticleMorph?.goWord(nameWord);
    setActiveShape("name");
    setActiveIcon(null);
    setActiveWord(nameWord);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // Fallback ignored if clipboard blocked in headless context
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative w-full overflow-hidden pt-20 pb-12 px-4 sm:px-6 md:px-12"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <HairlineRule className="mb-14 md:mb-20" />

        {/* VividSites 42,000-Particle Risograph Social Reveal Stage */}
        <div className="relative mb-16 overflow-hidden rounded-[30px] border border-outline bg-surface">
          <ParticleMorph
            word="ABHISHEK"
            count={100000}
            onShapeChange={(detail) => {
              setActiveShape(detail.shape);
              if (detail.shape === "name") {
                setActiveIcon(null);
                setActiveWord("ABHISHEK");
              } else {
                setActiveIcon(detail.shape);
                setActiveWord(null);
              }
            }}
          />

          {/* Top & Bottom Overlay Controls (390px-safe) */}
          <div className="pointer-events-none absolute top-4 right-4 flex flex-wrap items-center justify-end gap-2 font-mono text-[10px] tracking-[0.14em] text-bone uppercase">
            <span className="rounded-full border border-outline bg-surface-low/90 px-3 py-1 text-volt">
              {activeWord
                ? activeWord
                : activeIcon
                  ? `${activeIcon.toUpperCase()} ICON`
                  : activeShape.toUpperCase()}
            </span>
          </div>

          {/* Interactive Social Media + Email Pills Overlaid at Bottom */}
          <div className="pointer-events-auto absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {SOCIALS.map((social) => {
              const isActive = activeIcon === social.morphIcon;
              return (
                <div
                  key={social.label}
                  onMouseEnter={() => triggerIconMorph(social.morphIcon)}
                  onFocus={() => triggerIconMorph(social.morphIcon)}
                >
                  <MagneticButton
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-200 ${
                      isActive
                        ? "border-volt bg-volt text-surface-low"
                        : "border-outline bg-surface-low/90 text-bone hover:border-volt"
                    }`}
                  >
                    <ScrambleText text={social.label} />
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                </div>
              );
            })}

            {/* Email Pill right alongside Social Pills */}
            <div
              onMouseEnter={() => triggerWordMorph("ABHISHEK")}
              onFocus={() => triggerWordMorph("ABHISHEK")}
            >
              <MagneticButton
                onClick={handleCopyEmail}
                className={`group flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-200 ${
                  activeWord === "ABHISHEK"
                    ? "border-volt bg-volt text-surface-low"
                    : "border-outline bg-surface-low/90 text-bone hover:border-volt"
                }`}
              >
                <ScrambleText text={copied ? "COPIED" : "EMAIL"} />
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </MagneticButton>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <span className="font-mono text-[11px] tracking-[0.16em] text-volt uppercase mb-5">
            05 // INITIATE COLLABORATION
          </span>

          {/* Oversized Kinetic Headline Scaling on Scroll */}
          <motion.div
            style={{ scale: headlineScale, opacity: headlineOpacity }}
            onMouseEnter={() => setCursor("text")}
            onMouseLeave={resetCursor}
            className="will-change-transform"
          >
            <h2 className="font-display text-[clamp(2.5rem,10.5vw,9.25rem)] font-extrabold leading-[0.88] tracking-[-0.04em] text-bone uppercase">
              LET&apos;S BUILD
              <span className="block text-volt">SOMETHING ICONIC</span>
            </h2>
          </motion.div>

          {/* One-Click Email Copy Button with Morphing Checkmark & Name Particle Morph */}
          <div
            className="relative mt-10 md:mt-14"
            onMouseEnter={() => triggerWordMorph("ABHISHEK")}
            onFocus={() => triggerWordMorph("ABHISHEK")}
          >
            <MagneticButton
              onClick={handleCopyEmail}
              strength={0.28}
              className="group relative flex items-center gap-3 rounded-full border border-outline bg-surface px-5 sm:px-7 py-3.5 sm:py-4 transition-colors duration-200 hover:border-volt"
            >
              <span className="font-mono text-xs sm:text-sm md:text-base tracking-wide text-bone">
                <ScrambleText text={EMAIL} />
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-volt text-surface-low">
                <AnimatePresence mode="wait">
                  {copied ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0.4, rotate: -45, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                    >
                      <Check className="h-4 w-4" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                    >
                      <Copy className="h-4 w-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </MagneticButton>

            {/* Toast Feedback */}
            <AnimatePresence>
              {copied && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: -12, scale: 1 }}
                  exit={{ opacity: 0, y: -22, scale: 0.92 }}
                  transition={{ duration: 0.28, ease: EASE_EXPO_OUT }}
                  className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-outline bg-volt px-3.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-surface-low uppercase"
                >
                  ✦ COPIED TO CLIPBOARD
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Copyright & Telemetry Strip */}
        <div className="mt-20 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-hairline pt-6 font-mono text-[11px] tracking-[0.12em] text-subtle uppercase text-center sm:text-left">
          <span>© 2026 ABHISHEK GUPTA. ALL RIGHTS RESERVED.</span>
          <span>BUILT WITH NEXT.JS · THREE.JS · FRAMER MOTION · GSAP</span>
        </div>
      </div>
    </footer>
  );
}
