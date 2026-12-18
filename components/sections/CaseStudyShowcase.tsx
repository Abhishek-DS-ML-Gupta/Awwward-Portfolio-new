"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  AnimatePresence,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { CASE_STUDIES, CaseStudy } from "@/lib/data";
import { SPRING_TILT, SPRING_MODAL, EASE_EXPO_OUT } from "@/lib/motion";
import { useMotionContext } from "@/components/providers/MotionProvider";
import { MaskedText } from "@/components/motion/MaskedText";
import { MagneticButton } from "@/components/motion/MagneticButton";

const CASE_IMAGE_MAP: Record<string, string> = {
  "aether-synthesis": "/images/case-aether.jpg",
  "monolith-foundry": "/images/case-monolith.jpg",
  "chronos-observatory": "/images/case-chronos.jpg",
  "kinetix-atelier": "/images/case-kinetix.jpg",
  "veloce-hypercar": "/images/case-veloce.jpg",
};

function CaseArtwork({
  study,
  parallaxX,
}: {
  study: CaseStudy;
  parallaxX?: MotionValue<number>;
}) {
  const imageSrc = CASE_IMAGE_MAP[study.id];
  if (imageSrc) {
    return (
      <motion.div
        style={parallaxX ? { x: parallaxX } : undefined}
        className="relative h-full w-[114%] -left-[7%] flex items-center justify-center overflow-hidden will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={`${study.title} — ${study.category}`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      style={parallaxX ? { x: parallaxX } : undefined}
      className="relative h-full w-[114%] -left-[7%] flex items-center justify-center overflow-hidden will-change-transform"
    >
      {/* Ambient radial glow */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${study.palette.glow}, ${study.palette.secondary} 70%)`,
        }}
      />

      {/* Procedural SVG / Geometric Editorial Artwork */}
      {study.pattern === "orbital" && (
        <svg viewBox="0 0 400 300" className="relative z-10 w-4/5 h-4/5 opacity-90">
          <circle cx="200" cy="150" r="105" fill="none" stroke={study.palette.primary} strokeWidth="0.9" strokeDasharray="4 6" />
          <circle cx="200" cy="150" r="68" fill="none" stroke="#0B0B0E" strokeWidth="0.6" opacity="0.35" />
          <ellipse cx="200" cy="150" rx="135" ry="42" transform="rotate(-18 200 150)" fill="none" stroke={study.palette.primary} strokeWidth="1.4" />
          <circle cx="272" cy="118" r="7" fill={study.palette.primary} />
          <circle cx="132" cy="184" r="4" fill="#0B0B0E" />
        </svg>
      )}

      {study.pattern === "grid" && (
        <div className="relative z-10 grid grid-cols-4 gap-3 w-3/4 h-3/4 opacity-85">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-bone/20 flex items-end p-2 font-mono text-[9px] text-bone/70"
              style={{
                backgroundColor: idx === 5 ? "rgba(10, 88, 255, 0.1)" : "rgba(255,255,255,0.5)",
                borderColor: idx === 5 ? study.palette.primary : undefined,
              }}
            >
              0{idx + 1}
            </div>
          ))}
        </div>
      )}

      {study.pattern === "wave" && (
        <svg viewBox="0 0 400 300" className="relative z-10 w-4/5 h-4/5">
          {[0, 1, 2, 3, 4].map((row) => (
            <path
              key={row}
              d={`M 20 ${100 + row * 24} Q 110 ${60 + row * 18}, 200 ${110 + row * 22} T 380 ${95 + row * 20}`}
              fill="none"
              stroke={row === 2 ? study.palette.primary : "#0B0B0E"}
              strokeOpacity={row === 2 ? 0.95 : 0.25}
              strokeWidth={row === 2 ? 1.8 : 0.8}
            />
          ))}
        </svg>
      )}

      {study.pattern === "prism" && (
        <svg viewBox="0 0 400 300" className="relative z-10 w-4/5 h-4/5">
          <polygon points="200,35 320,235 80,235" fill="none" stroke={study.palette.primary} strokeWidth="1.5" />
          <polygon points="200,72 285,215 115,215" fill="none" stroke="#0B0B0E" strokeOpacity="0.35" strokeWidth="0.8" />
          <line x1="200" y1="35" x2="200" y2="235" stroke="#0B0B0E" strokeOpacity="0.22" strokeDasharray="3 4" />
        </svg>
      )}

      {study.pattern === "monolith" && (
        <div className="relative z-10 flex items-center justify-center gap-3 w-3/4 h-3/4">
          {[0.45, 0.72, 1, 0.65, 0.38].map((h, idx) => (
            <div
              key={idx}
              className="w-8 border border-bone/25"
              style={{
                height: `${h * 75}%`,
                backgroundColor: idx === 2 ? "rgba(10, 88, 255, 0.12)" : "rgba(255, 255, 255, 0.65)",
                borderColor: idx === 2 ? study.palette.primary : undefined,
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

function CaseCard({
  study,
  onSelect,
}: {
  study: CaseStudy;
  onSelect: (study: CaseStudy) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { setCursor, resetCursor } = useMotionContext();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawParallaxX = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, SPRING_TILT);
  const rotateY = useSpring(rawRotateY, SPRING_TILT);
  const parallaxX = useSpring(rawParallaxX, SPRING_TILT);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-yPct * 12);
    rawRotateY.set(xPct * 12);
    rawParallaxX.set(-xPct * 18);
  };

  const handleMouseEnter = () => {
    setCursor("view", "VIEW CASE");
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawParallaxX.set(0);
    resetCursor();
  };

  return (
    <div style={{ perspective: 1100 }} className="shrink-0 w-[85vw] sm:w-[68vw] md:w-[44vw] lg:w-[36vw]">
      <motion.article
        ref={cardRef}
        layoutId={`card-container-${study.id}`}
        onClick={() => onSelect(study)}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative flex flex-col justify-between rounded-[20px] border border-outline bg-surface p-6 md:p-[25.72px] transition-colors duration-200 hover:border-volt/50 will-change-transform"
      >
        {/* Top Index & Category */}
        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-muted uppercase mb-5">
          <span>
            <span className="text-volt">{study.index}</span> / 05
          </span>
          <span>{study.year} · {study.category}</span>
        </div>

        {/* Media Viewport with Inner Parallax & Shery-style Hover Scale */}
        <motion.div
          layoutId={`card-media-${study.id}`}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-outline bg-surface-low mb-6"
        >
          <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04] will-change-transform">
            <CaseArtwork study={study} parallaxX={parallaxX} />
          </div>
          {/* Ochi-style hover-masked floating center badge */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <span className="rounded-full bg-bone px-4 py-1.5 font-mono text-[10px] tracking-[0.16em] text-surface-low uppercase">
              OPEN {study.index}
            </span>
          </div>
          <div className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-outline bg-surface-low text-bone transition-transform duration-200 group-hover:scale-110 group-hover:border-volt group-hover:text-volt">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </motion.div>

        {/* Card Footer */}
        <div>
          <motion.h3
            layoutId={`card-title-${study.id}`}
            className="font-display text-[clamp(1.5rem,2.4vw,2.15rem)] font-bold tracking-[-0.02em] text-bone"
          >
            {study.title}
          </motion.h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {study.summary}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {study.stack.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-bone/75 uppercase"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function CaseStudyShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [maxScroll, setMaxScroll] = useState(1200);
  const { resetCursor } = useMotionContext();

  React.useEffect(() => {
    const measure = () => {
      if (!trackRef.current || !trackWrapperRef.current) return;
      const overflow = trackRef.current.scrollWidth - trackWrapperRef.current.clientWidth;
      setMaxScroll(Math.max(0, overflow));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Exact pixel translation so the 5th (last) card reveals completely inside the viewport
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxScroll]);
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  const handleClose = () => {
    setSelectedStudy(null);
    resetCursor();
  };

  const handleNextStudy = () => {
    if (!selectedStudy) return;
    const idx = CASE_STUDIES.findIndex((s) => s.id === selectedStudy.id);
    const next = CASE_STUDIES[(idx + 1) % CASE_STUDIES.length];
    setSelectedStudy(next);
  };

  return (
    <section id="work" ref={containerRef} className="relative w-full md:h-[300vh]">
      {/* Sticky Viewport on Desktop */}
      <div className="md:sticky md:top-0 md:h-screen w-full overflow-hidden flex flex-col justify-center py-20 md:py-0 px-5 md:px-12">
        <div className="mx-auto w-full max-w-[1440px]">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 md:mb-12">
            <div>
              <span className="font-mono text-[11px] tracking-[0.16em] text-volt uppercase block mb-2">
                01 // SELECTED ARCHIVE
              </span>
              <MaskedText
                text="FLAGSHIP CASE STUDIES"
                mode="words"
                as="h2"
                className="font-display text-[clamp(2rem,4.5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-bone uppercase"
              />
            </div>

            {/* Scroll Progress Indicator */}
            <div className="hidden md:flex flex-col items-end gap-2">
              <div className="h-[2px] w-44 bg-hairline overflow-hidden">
                <motion.div
                  style={{ scaleX: progressScaleX }}
                  className="h-full w-full origin-left bg-volt will-change-transform"
                />
              </div>
            </div>
          </div>

          {/* Desktop Horizontal Track */}
          <div ref={trackWrapperRef} className="hidden md:block overflow-visible">
            <motion.div ref={trackRef} style={{ x }} className="flex w-max gap-7 will-change-transform">
              {CASE_STUDIES.map((study) => (
                <CaseCard
                  key={study.id}
                  study={study}
                  onSelect={setSelectedStudy}
                />
              ))}
            </motion.div>
          </div>

          {/* Mobile Responsive Horizontal / Vertical List */}
          <div className="flex md:hidden flex-col gap-6">
            {CASE_STUDIES.map((study) => (
              <CaseCard
                key={study.id}
                study={study}
                onSelect={setSelectedStudy}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Shared-Element Case Study Modal / Drawer */}
      <AnimatePresence>
        {selectedStudy && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Backdrop */}
            <motion.div
              onClick={handleClose}
              className="absolute inset-0 bg-obsidian/85 backdrop-blur-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Shared Layout Card */}
            <motion.div
              layoutId={`card-container-${selectedStudy.id}`}
              transition={SPRING_MODAL}
              className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[20px] border border-outline bg-surface p-6 md:p-10"
            >
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
                  <span className="text-volt">{selectedStudy.index}</span> {"//"} {selectedStudy.client} · {selectedStudy.year}
                </div>
                <MagneticButton
                  onClick={handleClose}
                  ariaLabel="Close case study"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-obsidian text-bone hover:border-volt hover:text-volt"
                >
                  <X className="h-4 w-4" />
                </MagneticButton>
              </div>

              <motion.div
                layoutId={`card-media-${selectedStudy.id}`}
                className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-hairline bg-obsidian mb-8"
              >
                <CaseArtwork study={selectedStudy} />
              </motion.div>

              <motion.h3
                layoutId={`card-title-${selectedStudy.id}`}
                className="font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-[-0.03em] text-bone"
              >
                {selectedStudy.title}
              </motion.h3>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12, ease: EASE_EXPO_OUT }}
                className="mt-6 space-y-8"
              >
                <p className="text-lg leading-relaxed text-bone/90">
                  {selectedStudy.summary}
                </p>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-4 border-y border-hairline py-6">
                  {selectedStudy.metrics.map((metric) => (
                    <div key={metric.label}>
                      <div className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                        {metric.label}
                      </div>
                      <div className="mt-1 font-display text-2xl md:text-3xl font-bold text-volt">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Challenge & Solution */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-mono text-[11px] tracking-[0.14em] text-volt uppercase mb-2">
                      THE CHALLENGE
                    </h4>
                    <p className="text-sm leading-relaxed text-muted">
                      {selectedStudy.challenge}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-mono text-[11px] tracking-[0.14em] text-volt uppercase mb-2">
                      MOTION ARCHITECTURE
                    </h4>
                    <p className="text-sm leading-relaxed text-muted">
                      {selectedStudy.solution}
                    </p>
                  </div>
                </div>

                {/* Tech Stack */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap gap-2">
                    {selectedStudy.stack.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-hairline bg-obsidian px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-bone uppercase"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
                    ROLE: {selectedStudy.role}
                  </span>
                </div>

                {/* Project-to-Project Seamless Transition Footer */}
                <div className="flex items-center justify-between border-t border-hairline pt-6">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                    CONTINUE ARCHIVE
                  </span>
                  <MagneticButton
                    onClick={handleNextStudy}
                    className="group flex items-center gap-2 rounded-full border border-hairline bg-obsidian px-5 py-2.5 font-mono text-xs tracking-[0.12em] text-bone uppercase transition-colors hover:border-volt hover:text-volt"
                  >
                    <span>NEXT CASE STUDY</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
