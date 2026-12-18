export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  role: string;
  category: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  palette: {
    primary: string;
    secondary: string;
    glow: string;
  };
  pattern: "orbital" | "grid" | "wave" | "prism" | "monolith";
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "aether-synthesis",
    index: "01",
    title: "Aether Synthesis",
    client: "Aether Audio Labs",
    year: "2026",
    role: "Lead Creative Developer",
    category: "WebGL / Spatial Audio UI",
    summary:
      "An interactive spatial synthesizer in the browser with real-time FFT harmonic visualization and tactile rotary physics.",
    challenge:
      "Translate hardware modular synth tactility into a zero-latency browser interface without dropping below 60fps during multi-voice playback.",
    solution:
      "Engineered a custom GPU-accelerated shader canvas paired with Framer Motion spring physics for knobs, patch cables, and frequency ribbons.",
    metrics: [
      { label: "Frame Budget", value: "60 FPS" },
      { label: "Awwwards", value: "SOTD" },
      { label: "Avg. Session", value: "6m 42s" },
    ],
    stack: ["Next.js", "WebGL", "GSAP", "Web Audio API"],
    palette: {
      primary: "#FF2F00",
      secondary: "#EDEDED",
      glow: "rgba(255, 47, 0, 0.08)",
    },
    pattern: "orbital",
  },
  {
    id: "monolith-foundry",
    index: "02",
    title: "Monolith Foundry",
    client: "Monolith Type Berlin",
    year: "2025",
    role: "Motion Architect & UI",
    category: "Editorial / Type Specimen",
    summary:
      "Variable font playground and editorial specimen showcase where scroll velocity warps glyph axes in real time.",
    challenge:
      "Allow typographers to stress-test 14 variable axes simultaneously while maintaining crisp hairline Swiss grid discipline.",
    solution:
      "Coupled Lenis inertial scroll velocity directly to CSS variable font-variation-settings via GSAP ticker for butter-smooth typographic morphing.",
    metrics: [
      { label: "Type Trials", value: "+310%" },
      { label: "FWA", value: "FOTD" },
      { label: "Lighthouse", value: "99 / 100" },
    ],
    stack: ["TypeScript", "Lenis", "GSAP ScrollTrigger", "Framer Motion"],
    palette: {
      primary: "#000000",
      secondary: "#EDEDED",
      glow: "rgba(0, 0, 0, 0.04)",
    },
    pattern: "grid",
  },
  {
    id: "chronos-observatory",
    index: "03",
    title: "Chronos Observatory",
    client: "Chronos Aerospace",
    year: "2025",
    role: "Principal Frontend Engineer",
    category: "Data Choreography / 3D",
    summary:
      "Orbital telemetry narrative transforming live satellite ephemeris streams into a choreographed scrollytelling experience.",
    challenge:
      "Present dense orbital mechanics and telemetry matrices in an emotional, cinematic sequence accessible to non-engineers.",
    solution:
      "Built a 300vh pinned narrative timeline with scrubbed SVG trajectory paths, masked kinetic counters, and shared-element inspection drawers.",
    metrics: [
      { label: "Press Mentions", value: "42+" },
      { label: "Bounce Rate", value: "14.2%" },
      { label: "Render Time", value: "4.1 ms" },
    ],
    stack: ["React 19", "Framer Motion", "Canvas 2D", "Tailwind CSS"],
    palette: {
      primary: "#FFB700",
      secondary: "#EDEDED",
      glow: "rgba(255, 183, 0, 0.10)",
    },
    pattern: "wave",
  },
  {
    id: "kinetix-atelier",
    index: "04",
    title: "Kinetix Atelier",
    client: "Kinetix Architecture",
    year: "2024",
    role: "Creative Technologist",
    category: "Spatial Portfolio / Brutalist",
    summary:
      "Asymmetric architectural monograph featuring 3D perspective card physics, split-curtain transitions, and ambient grain.",
    challenge:
      "Showcase high-resolution brutalist concrete photography with museum-grade stillness punctuated by responsive micro-interactions.",
    solution:
      "Designed a spring-damped 3D tilt system with parallax inner media and contextual morphing cursor states.",
    metrics: [
      { label: "Awwwards", value: "Dev Award" },
      { label: "Client Leads", value: "3.4x" },
      { label: "CLS Score", value: "0.00" },
    ],
    stack: ["Next.js", "Framer Motion", "Lenis", "GLSL"],
    palette: {
      primary: "#FF2F00",
      secondary: "#EDEDED",
      glow: "rgba(255, 47, 0, 0.08)",
    },
    pattern: "prism",
  },
  {
    id: "veloce-hypercar",
    index: "05",
    title: "Veloce Telemetry",
    client: "Veloce Automobili",
    year: "2024",
    role: "Motion & Interaction Lead",
    category: "Automotive / Interactive",
    summary:
      "Real-time aerodynamic wind-tunnel configurator with velocity-reactive typography and tactile haptic-inspired UI.",
    challenge:
      "Convey 340 km/h downforce physics through 2D/3D web motion without overwhelming mobile and desktop GPUs.",
    solution:
      "Used strictly transform and clip-path composited layers synchronized to scroll velocity for wind-shear marquee streaks.",
    metrics: [
      { label: "Reservations", value: "1,200+" },
      { label: "FPS Stability", value: "99.4%" },
      { label: "CSSDA", value: "WOTD" },
    ],
    stack: ["TypeScript", "GSAP", "Framer Motion", "Tailwind CSS"],
    palette: {
      primary: "#000000",
      secondary: "#EDEDED",
      glow: "rgba(0, 0, 0, 0.04)",
    },
    pattern: "monolith",
  },
];

export interface SkillItem {
  id: string;
  index: string;
  name: string;
  discipline: string;
  badgeText: string;
  demoType: "spring" | "scroll" | "shader" | "type" | "cursor";
  description: string;
}

export const INTERACTIVE_SKILLS: SkillItem[] = [
  {
    id: "motion-choreography",
    index: "01",
    name: "Motion Choreography",
    discipline: "Framer Motion / Spring Physics",
    badgeText: "stiffness: 260 · damping: 20",
    demoType: "spring",
    description: "Tactile spring-damped interactions, layoutId morphs, and staggered masked entrances.",
  },
  {
    id: "scroll-storytelling",
    index: "02",
    name: "Scroll-Driven Storytelling",
    discipline: "GSAP ScrollTrigger / Lenis",
    badgeText: "0.00ms lag · ticker-synced",
    demoType: "scroll",
    description: "Inertial smooth scrolling coupled to pinned narratives, horizontal tracks, and scrubbed text.",
  },
  {
    id: "creative-shaders",
    index: "03",
    name: "Procedural & Shader Craft",
    discipline: "WebGL / GLSL / Canvas 2D",
    badgeText: "60fps GPU composited",
    demoType: "shader",
    description: "Real-time noise grain, reactive spotlights, and audio-visual procedural fields.",
  },
  {
    id: "editorial-typography",
    index: "04",
    name: "Editorial Type Systems",
    discipline: "Variable Fonts / Fluid Clamp",
    badgeText: "12:1 display-to-body ratio",
    demoType: "type",
    description: "Architectural Swiss grids, oversized display scales, and velocity-reactive letterforms.",
  },
  {
    id: "micro-physics",
    index: "05",
    name: "Tactile Micro-Physics",
    discipline: "Custom Cursors / Magnetic UI",
    badgeText: "pointer: fine · contextual",
    demoType: "cursor",
    description: "Contextual cursor morphing, magnetic hitboxes, and 3D perspective card tilt.",
  },
];

export interface ExperienceItem {
  period: string;
  role: string;
  studio: string;
  location: string;
  highlight: string;
}

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    period: "2024 — PRESENT",
    role: "Principal Creative Developer",
    studio: "Abhishek Gupta Studio (Independent)",
    location: "San Francisco / Remote",
    highlight: "Architecting Awwwards SOTD web experiences, design systems, and WebGL product launches.",
  },
  {
    period: "2022 — 2024",
    role: "Senior Motion Engineer",
    studio: "Atelier Kinetik",
    location: "Berlin",
    highlight: "Led frontend motion architecture for global luxury, automotive, and type-foundry flagships.",
  },
  {
    period: "2020 — 2022",
    role: "Interactive Frontend Developer",
    studio: "Northstar Digital",
    location: "London",
    highlight: "Built high-frequency editorial interfaces, GSAP scroll narratives, and accessible UI primitives.",
  },
  {
    period: "2018 — 2020",
    role: "UI Designer & Creative Coder",
    studio: "Monochrome Lab",
    location: "New York",
    highlight: "Bridged Swiss typographic systems with experimental Canvas 2D and CSS transform choreography.",
  },
];

export const MARQUEE_ROW_ONE = [
  "CHOREOGRAPHED MOTION",
  "60FPS GPU PIPELINE",
  "TACTILE PHYSICS",
  "SCROLL NARRATIVES",
  "EDITORIAL TYPOGRAPHY",
];

export const MARQUEE_ROW_TWO = [
  "FRAMER MOTION",
  "GSAP SCROLLTRIGGER",
  "LENIS INERTIA",
  "NEXT.JS APP ROUTER",
  "WEBGL SHADERS",
];
