"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useVelocity,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  useAnimationFrame,
} from "framer-motion";
import {
  INTERACTIVE_SKILLS,
  MARQUEE_ROW_ONE,
  MARQUEE_ROW_TWO,
  type SkillItem,
} from "@/lib/data";
import { EASE_EXPO_OUT } from "@/lib/motion";
import { MaskedText } from "@/components/motion/MaskedText";

function VelocityRow({
  items,
  baseVelocity = -2.2,
  accent = false,
}: {
  items: string[];
  baseVelocity?: number;
  accent?: boolean;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });

  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4], {
    clamp: false,
  });

  const directionFactor = useRef<number>(1);

  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 40) / 1000;
    let moveBy = directionFactor.current * baseVelocity * dt;

    const v = velocityFactor.get();
    if (v < 0) {
      directionFactor.current = -1;
    } else if (v > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * Math.abs(v);
    let nextX = baseX.get() + moveBy;

    if (nextX <= -50) nextX += 50;
    if (nextX > 0) nextX -= 50;

    baseX.set(nextX);
  });

  const x = useTransform(baseX, (v) => `${v}%`);
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className="overflow-hidden whitespace-nowrap py-3 select-none">
      <motion.div
        style={{ x }}
        className="inline-flex items-center gap-8 will-change-transform"
      >
        {repeated.map((word, idx) => (
          <div key={idx} className="inline-flex items-center gap-8">
            <span
              className={`font-display text-[clamp(2rem,4.8vw,4.5rem)] font-extrabold tracking-[-0.03em] uppercase ${
                accent ? "text-volt" : "text-bone/90"
              }`}
            >
              {word}
            </span>
            <span className="font-mono text-sm text-subtle">✦</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

const SKILL_IMAGE_MAP: Record<string, string> = {
  "motion-choreography": "/images/skill-motion.jpg",
  "scroll-storytelling": "/images/skill-scroll.jpg",
  "creative-shaders": "/images/skill-shader.jpg",
  "editorial-typography": "/images/skill-type.jpg",
  "micro-physics": "/images/skill-physics.jpg",
};

function FixedBgBand({
  skill,
  index,
  onEnter,
}: {
  skill: SkillItem;
  index: number;
  onEnter: (idx: number) => void;
}) {
  const bandRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > 0 && v < 1) {
      onEnter(index);
    }
  });

  const bgUrl = SKILL_IMAGE_MAP[skill.id];

  return (
    <section
      id={`craft-band-${skill.index}`}
      ref={bandRef}
      style={{
        backgroundImage: `url(${bgUrl})`,
      }}
      className="relative min-h-[88vh] md:h-screen w-full bg-cover bg-center bg-scroll md:bg-fixed flex items-center px-5 md:px-12 border-t border-outline overflow-hidden"
    >
      {/* Subtle tonal veil so editorial text remains crisp over fixed background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-obsidian/35"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-12%" }}
          transition={{ duration: 0.65, ease: EASE_EXPO_OUT }}
          className="max-w-2xl bg-transparent p-0 will-change-transform"
        >
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="font-mono text-sm tracking-[0.16em] text-volt">
              {skill.index} / 05
            </span>
            <span className="rounded-full border border-hairline bg-transparent px-3.5 py-1 font-mono text-[10px] tracking-[0.12em] text-bone uppercase">
              {skill.discipline}
            </span>
          </div>

          <h3 className="font-display text-[clamp(2rem,4.4vw,3.85rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-bone">
            {skill.name}
          </h3>

          <p className="mt-5 text-base md:text-xl leading-relaxed text-muted">
            {skill.description}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export function VelocityMarqueeSkills() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToBand = (idx: number) => {
    const target = document.getElementById(
      `craft-band-${INTERACTIVE_SKILLS[idx].index}`
    );
    target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="craft" className="relative w-full pt-24 md:pt-36">
      {/* Velocity-Reactive Dual-Row Infinite Marquee */}
      <div className="border-y border-hairline py-4 mb-16 md:mb-24 overflow-hidden">
        <VelocityRow items={MARQUEE_ROW_ONE} baseVelocity={-2.6} />
        <VelocityRow items={MARQUEE_ROW_TWO} baseVelocity={2.2} accent />
      </div>

      {/* Section Heading */}
      <div className="mx-auto w-full max-w-[1440px] px-5 md:px-12 mb-12 md:mb-16">
        <span className="font-mono text-[11px] tracking-[0.16em] text-volt uppercase block mb-2">
          02 // TECHNICAL CRAFT
        </span>
        <MaskedText
          text="CAPABILITIES & PHYSICS"
          mode="words"
          as="h2"
          className="font-display text-[clamp(2.5rem,5.5vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-bone uppercase"
        />
      </div>

      {/* Codrops Fixed Background Scrolling Layout */}
      <div ref={containerRef} className="relative w-full">
        {/* Sticky Right-Side Blueprint Dot Navigation */}
        <nav
          aria-label="Technical Craft Sections"
          className="pointer-events-none hidden lg:block sticky top-0 z-30 h-0"
        >
          <div className="pointer-events-auto absolute right-8 top-[42vh] flex flex-col gap-3 rounded-full border border-outline bg-surface-low/90 px-2.5 py-3.5 backdrop-blur-md">
            {INTERACTIVE_SKILLS.map((skill, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => scrollToBand(idx)}
                  aria-label={`Jump to ${skill.name}`}
                  className="group flex items-center justify-center p-1"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? "h-3 w-3 bg-volt scale-110"
                        : "h-2 w-2 bg-bone/30 group-hover:bg-bone"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </nav>

        {/* 5 Full-Viewport Fixed-Background Bands */}
        {INTERACTIVE_SKILLS.map((skill, idx) => (
          <FixedBgBand
            key={skill.id}
            skill={skill}
            index={idx}
            onEnter={setActiveIndex}
          />
        ))}
      </div>
    </section>
  );
}
