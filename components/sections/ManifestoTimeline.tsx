"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { EXPERIENCE_TIMELINE, type ExperienceItem } from "@/lib/data";
import { MaskedText } from "@/components/motion/MaskedText";

const MANIFESTO_TEXT =
  "Motion is never decoration. It is spatial punctuation — guiding attention, revealing hierarchy, and turning sterile pixels into tactile instruments that feel alive at sixty frames per second.";

function ScrubWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className="inline-block mr-[0.26em] will-change-[opacity]"
    >
      {word}
    </motion.span>
  );
}

interface VertexLayout {
  xPct: number;
  yPct: number;
  threshold: number;
  alignRight?: boolean;
}

// Organic scattered positions across a tall long-range scroll graph (0 -> 3)
const VERTEX_LAYOUTS: VertexLayout[] = [
  { xPct: 8, yPct: 7, threshold: 0.04, alignRight: false },
  { xPct: 62, yPct: 33, threshold: 0.34, alignRight: true },
  { xPct: 18, yPct: 61, threshold: 0.62, alignRight: false },
  { xPct: 54, yPct: 87, threshold: 0.86, alignRight: true },
];

function DesktopVertexNode({
  item,
  layout,
  edgeProgress,
}: {
  item: ExperienceItem;
  layout: VertexLayout;
  edgeProgress: MotionValue<number>;
}) {
  const t = layout.threshold;
  const end = Math.min(1, t + 0.16);

  const vertexScale = useTransform(edgeProgress, [Math.max(0, t - 0.04), t + 0.04], [0.82, 1]);
  const vertexBg = useTransform(
    edgeProgress,
    [Math.max(0, t - 0.02), t + 0.03],
    ["#EDEDED", "#FF2F00"]
  );
  const vertexText = useTransform(
    edgeProgress,
    [Math.max(0, t - 0.02), t + 0.03],
    ["#000000", "#FFFFFF"]
  );

  const contentOpacity = useTransform(edgeProgress, [t, end], [0.1, 1]);
  const contentY = useTransform(edgeProgress, [t, end], [26, 0]);

  return (
    <div
      style={{
        left: `${layout.xPct}%`,
        top: `${layout.yPct}%`,
      }}
      className="absolute -translate-x-4 -translate-y-5 z-20 flex flex-col items-start max-w-[440px]"
    >
      {/* Year Vertex Pill */}
      <motion.div
        style={{
          scale: vertexScale,
          backgroundColor: vertexBg,
          color: vertexText,
        }}
        className="inline-flex items-center gap-2.5 rounded-full border-2 border-surface-low px-5 py-2.5 font-mono text-xs md:text-sm font-semibold tracking-[0.12em] uppercase whitespace-nowrap will-change-transform"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-current" />
        <span>{item.period}</span>
      </motion.div>

      {/* Transparent Content Revealed One-by-One as Snake Edge Connects */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="mt-4 bg-transparent pl-2 will-change-transform"
      >
        <h3 className="font-display text-2xl md:text-3xl font-bold text-bone leading-tight">
          {item.role}
        </h3>
        <div className="mt-1 font-mono text-xs md:text-sm tracking-[0.1em] text-volt uppercase">
          {item.studio} · {item.location}
        </div>
        <p className="mt-2.5 text-base md:text-lg leading-relaxed text-muted">
          {item.highlight}
        </p>
      </motion.div>
    </div>
  );
}

export function ManifestoTimeline() {
  const manifestoRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [graphSize, setGraphSize] = useState({ w: 1200, h: 2100 });

  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setGraphSize({ w: el.clientWidth, h: el.clientHeight });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: manifestoRef,
    offset: ["start 0.82", "end 0.45"],
  });

  const { scrollYProgress: rawTimelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.8", "end 0.96"],
  });

  // High-response spring so the snake edge tracks scroll fast with zero lag
  const edgeProgress = useSpring(rawTimelineProgress, {
    stiffness: 650,
    damping: 44,
    mass: 0.12,
  });

  const words = MANIFESTO_TEXT.split(" ");

  // 1:1 pixel coordinates matching VERTEX_LAYOUTS (prevents non-uniform viewBox pathLength truncation)
  const { w, h } = graphSize;
  const p0 = [w * 0.08, h * 0.07];
  const p1 = [w * 0.62, h * 0.33];
  const p2 = [w * 0.18, h * 0.61];
  const p3 = [w * 0.54, h * 0.87];
  const snakePath =
    `M ${p0[0]} ${p0[1]} ` +
    `C ${w * 0.34} ${h * 0.04}, ${w * 0.74} ${h * 0.16}, ${p1[0]} ${p1[1]} ` +
    `C ${w * 0.51} ${h * 0.49}, ${w * 0.09} ${h * 0.44}, ${p2[0]} ${p2[1]} ` +
    `C ${w * 0.27} ${h * 0.78}, ${w * 0.69} ${h * 0.71}, ${p3[0]} ${p3[1]}`;

  return (
    <section id="manifesto" className="relative w-full py-24 md:py-36 px-5 md:px-12">
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Scrubbed Word-by-Word Opacity Manifesto */}
        <div ref={manifestoRef} className="mb-28 md:mb-40">
          <span className="font-mono text-[11px] tracking-[0.16em] text-volt uppercase block mb-6">
            03 // PHILOSOPHY &amp; MANIFESTO
          </span>
          <p className="font-display text-[clamp(1.75rem,3.6vw,3.45rem)] font-bold leading-[1.18] tracking-[-0.025em] text-bone">
            {words.map((word, idx) => {
              const start = idx / words.length;
              const end = start + 1 / words.length;
              return (
                <ScrubWord
                  key={idx}
                  word={word}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
          </p>
        </div>

        {/* Long-Range Scattered Year Vertices + Snake Edge Line */}
        <div>
          <div className="mb-12">
            <span className="font-mono text-[11px] tracking-[0.16em] text-volt uppercase block mb-2">
              04 // EXPERIENCE LEDGER
            </span>
            <MaskedText
              text="CHRONOLOGY"
              mode="words"
              as="h2"
              className="font-display text-[clamp(2.5rem,5.5vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-bone uppercase"
            />
          </div>

          {/* Desktop Long-Range Scattered Graph */}
          <div ref={timelineRef} className="hidden md:block relative w-full h-[280vh] min-h-[2100px]">
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${w} ${h}`}
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible z-10"
            >
              {/* Thick Vivid Red Snake Edge Line drawing forward & erasing on reverse scroll */}
              <motion.path
                d={snakePath}
                fill="none"
                stroke="#FF2F00"
                strokeWidth="9"
                strokeLinecap="round"
                style={{ pathLength: edgeProgress }}
              />
            </svg>

            {EXPERIENCE_TIMELINE.map((item, idx) => (
              <DesktopVertexNode
                key={item.period}
                item={item}
                layout={VERTEX_LAYOUTS[idx] || VERTEX_LAYOUTS[0]}
                edgeProgress={edgeProgress}
              />
            ))}
          </div>

          {/* Mobile Responsive Stacked Graph */}
          <div className="flex md:hidden flex-col gap-10 border-l-4 border-volt pl-6">
            {EXPERIENCE_TIMELINE.map((item) => (
              <motion.div
                key={item.period}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8%" }}
                transition={{ duration: 0.55 }}
                className="bg-transparent"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-volt px-4 py-1.5 font-mono text-xs font-semibold text-surface-low uppercase">
                  {item.period}
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-bone">
                  {item.role}
                </h3>
                <div className="mt-1 font-mono text-xs tracking-[0.1em] text-volt uppercase">
                  {item.studio} · {item.location}
                </div>
                <p className="mt-2 text-base text-muted leading-relaxed">
                  {item.highlight}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
