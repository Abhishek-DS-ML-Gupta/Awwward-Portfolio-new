import { Preloader } from "@/components/sections/Preloader";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { OchiEyesSection } from "@/components/sections/OchiEyesSection";
import { CaseStudyShowcase } from "@/components/sections/CaseStudyShowcase";
import { VelocityMarqueeSkills } from "@/components/sections/VelocityMarqueeSkills";
import { ManifestoTimeline } from "@/components/sections/ManifestoTimeline";
import { MagneticFooter } from "@/components/sections/MagneticFooter";
import { ScrollTelemetryHUD } from "@/components/motion/ScrollTelemetryHUD";

export default function Home() {
  return (
    <>
      <Preloader />
      <Navbar />
      <ScrollTelemetryHUD />
      <main data-scroll-container className="relative w-full">
        <HeroSection />
        <OchiEyesSection />
        <CaseStudyShowcase />
        <VelocityMarqueeSkills />
        <ManifestoTimeline />
        <MagneticFooter />
      </main>
    </>
  );
}
