# Abhishek Gupta — Interactive Motion & UI Portfolio

An Awwwards-inspired personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **GSAP**, **Locomotive Scroll v5**, and **Three.js / WebGL**, following the **Pangram Pangram** flat tonal design system (`#FAFAFA` Snow, `#FFFFFF` White, `#EDEDED` Mist, `#000000` Near Black, `#FF2F00` Vivid Red).

---

## Features & Choreographed Sections

1. **Kinetic Preloader (`components/sections/Preloader.tsx`):**
   - Monospace `000` → `100%` counter with glyph-scrambling telemetry and a `clipPath` split-curtain reveal.
2. **Collaborator `UserCursor` (`components/ui/user-cursor.tsx`, `components/motion/CustomCursor.tsx`):**
   - Direction-aware tilting vector arrow with a swaying pill tag (`ABHISHEK GUPTA`, `VIEW CASE ↗`, `HYPER FOCUS`, `INTERACT`, `READ`) and expanding click-pulse rings.
3. **Ochi Tracking-Eyes Hero (`components/sections/HeroSection.tsx`):**
   - Full-viewport (`100svh`) hero featuring `KINETIC DIGITAL INTERFACES`, scroll-linked horizontal split, and interactive twin tracking eyes (`PLAY` / `LOCKED` hyper-focus toggle).
4. **Three.js `SketchReveal` Stage (`components/sections/OchiEyesSection.tsx`, `components/ui/sketch-reveal.tsx`):**
   - Unified WebGL fragment shader running 3×3 Sobel edge detection (`"कुछ अंदर हैं?"`) followed by a ragged, pixelated burning-circle dissolve with sparks revealing `"Welcome To My Portfolio"`.
5. **Horizontal Scroll Case Study Showcase (`components/sections/CaseStudyShowcase.tsx`):**
   - Sticky `300vh` horizontal scrub across 5 flagship projects with 3D perspective tilt (`rotateX` / `rotateY`), procedural crystal-lattice enclosures (`ProceduralCrystalCanvas.tsx`), studio renders, and shared-element `layoutId` inspection drawers with seamless **Next Case Study** navigation.
6. **Velocity Marquee & Fixed-Background Craft (`components/sections/VelocityMarqueeSkills.tsx`):**
   - Dual-row infinite marquee reactive to vertical scroll velocity (`useVelocity`), paired with full-viewport `bg-fixed` Technical Craft bands and vertical dot navigation.
7. **Manifesto & Experience Graph (`components/sections/ManifestoTimeline.tsx`):**
   - Scroll-scrubbed word-by-word opacity manifesto (`0.18 → 1.0`) and a long-range (`280vh`) scattered Year Vertex graph connected by a thick `9px` `#FF2F00` snake-shaped SVG edge path.
8. **42,000-Particle Social Footer (`components/sections/MagneticFooter.tsx`, `components/ui/particle-morph.tsx`):**
   - Interactive Three.js risograph particle cloud (`42,000` fine stipple points) that morphs into **GitHub**, **X / Twitter**, **LinkedIn** icons and **`ABHISHEK`** on hover/focus, plus one-click email copy (`amansg710@gmail.com`).

---

## Tech Stack

- **Framework:** Next.js `16.5.0` (App Router, Turbopack)
- **Language:** TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3`
- **Motion & Scroll:** Framer Motion, GSAP (`ScrollTrigger`), Locomotive Scroll `5.1.2`
- **3D & Shaders:** Three.js + custom GLSL shaders
- **Icons:** Lucide React

---

## Project Structure

```text
├── app/
│   ├── globals.css                 # Pangram Pangram tokens & .vs-particle-morph styles
│   ├── layout.tsx                  # Fonts, MotionProvider, CustomCursor
│   └── page.tsx                    # Main section composition
├── components/
│   ├── motion/                     # CustomCursor, MaskedText, MagneticButton, HairlineRule,
│   │                               # ParallaxImage, ProceduralCrystalCanvas, ScrambleText, ScrollTelemetryHUD
│   ├── providers/
│   │   └── MotionProvider.tsx      # <MotionConfig reducedMotion="user"> + Locomotive Scroll v5
│   ├── sections/                   # Preloader, Navbar, HeroSection, OchiEyesSection,
│   │                               # CaseStudyShowcase, VelocityMarqueeSkills, ManifestoTimeline, MagneticFooter
│   └── ui/                         # UserCursor, SketchReveal, ParticleMorph, MagneticText
├── lib/
│   ├── data.ts                     # Case studies, skills, experience timeline
│   ├── motion.ts                   # Easing curves & spring physics constants
│   └── utils.ts                    # Class name helper (clsx + tailwind-merge)
├── public/images/                  # Generated 4:3 studio renders & SketchReveal SVGs
└── DESIGN.md                       # Design system & color/type specification
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Lint & production build
npm run lint
npm run build
```

---

## Contact

- **Email:** `amansg710@gmail.com`
- **GitHub:** [Abhishek-DS-ML-Gupta](https://github.com/Abhishek-DS-ML-Gupta)
- **LinkedIn:** [abhishek-gupta-0442132b6](https://www.linkedin.com/in/abhishek-gupta-0442132b6/)
- **X / Twitter:** [@Abhishek932423](https://x.com/Abhishek932423)
