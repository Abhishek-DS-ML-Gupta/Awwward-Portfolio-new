"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { EASE_CURTAIN, EASE_EXPO_OUT } from "@/lib/motion";
import { useMotionContext } from "@/components/providers/MotionProvider";

const NAV_LINKS = [
  { label: "Work", href: "#work", index: "01", note: "05 Flagship Case Studies" },
  { label: "Craft", href: "#craft", index: "02", note: "Physics & Shader Pipeline" },
  { label: "Manifesto", href: "#manifesto", index: "03", note: "Philosophy & Chronology" },
  { label: "Contact", href: "#contact", index: "04", note: "Initiate Collaboration" },
];

export function Navbar() {
  const { preloaderDone } = useMotionContext();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={preloaderDone ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE_EXPO_OUT }}
        className="fixed top-0 left-0 right-0 z-50 px-5 py-4 md:px-12 md:py-6 pointer-events-none"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          {/* Brand mark */}
          <div className="pointer-events-auto">
            <MagneticButton href="#top" className="group px-3 py-1.5">
              <span className="font-display text-lg font-extrabold tracking-tight text-bone">
                AG<span className="text-volt">°</span>
              </span>
            </MagneticButton>
          </div>

          {/* Center Flat Tonal Pill Nav */}
          <nav
            aria-label="Primary"
            className="pointer-events-auto hidden md:flex items-center gap-1 rounded-full border border-outline bg-surface px-2 py-1.5"
          >
            {NAV_LINKS.map((item) => (
              <MagneticButton
                key={item.href}
                href={item.href}
                strength={0.22}
                className="rounded-full px-4 py-1.5 text-[14px] font-normal tracking-wide text-muted transition-colors duration-200 hover:bg-surface-low hover:text-bone"
              >
                {item.label}
              </MagneticButton>
            ))}
          </nav>

          {/* Right CTA + Menu Trigger */}
          <div className="pointer-events-auto flex items-center gap-3">
            <MagneticButton
              href="#contact"
              className="hidden sm:inline-flex rounded-full bg-volt px-5 py-1.5 text-[14px] font-normal text-bone transition-colors duration-200 hover:bg-bone hover:text-surface-low"
            >
              Let&apos;s Talk ↗
            </MagneticButton>
            <MagneticButton
              onClick={() => setMenuOpen((prev) => !prev)}
              ariaLabel={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-outline bg-surface text-bone hover:border-volt hover:text-volt"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </MagneticButton>
          </div>
        </div>
      </motion.header>

      {/* Full-Screen Awwwards Clip-Path Index Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.72, ease: EASE_CURTAIN }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-obsidian/95 px-6 pt-28 pb-12 backdrop-blur-2xl md:px-14"
          >
            <div className="mx-auto w-full max-w-[1440px] flex flex-col justify-center my-auto">
              <div className="flex flex-col divide-y divide-hairline border-y border-hairline">
                {NAV_LINKS.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.14 + idx * 0.06,
                      ease: EASE_EXPO_OUT,
                    }}
                    className="group flex items-center justify-between py-5 md:py-7"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-display text-[clamp(2rem,5.5vw,4.5rem)] font-extrabold tracking-[-0.03em] text-bone uppercase transition-transform duration-300 group-hover:translate-x-3 group-hover:text-volt">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="hidden md:inline font-mono text-xs tracking-[0.12em] text-muted uppercase">
                        {item.note}
                      </span>
                      <ArrowUpRight className="h-6 w-6 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-volt" />
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>

            <div className="mx-auto w-full max-w-[1440px] flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
              <span>ABHISHEK GUPTA — SAN FRANCISCO</span>
              <span>amansg710@gmail.com</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
