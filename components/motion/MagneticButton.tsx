"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SPRING_MAGNETIC } from "@/lib/motion";
import { useMotionContext } from "@/components/providers/MotionProvider";

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  cursorVariant?: "magnetic" | "default" | "view";
}

export function MagneticButton({
  children,
  className = "",
  strength = 0.32,
  onClick,
  href,
  target,
  rel,
  ariaLabel,
  cursorVariant = "magnetic",
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { setCursor, resetCursor } = useMotionContext();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, SPRING_MAGNETIC);
  const y = useSpring(rawY, SPRING_MAGNETIC);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    rawX.set((e.clientX - centerX) * strength);
    rawY.set((e.clientY - centerY) * strength);
  };

  const handleMouseEnter = () => {
    setCursor(cursorVariant);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    resetCursor();
  };

  const content = (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.96 }}
      className={`inline-flex items-center justify-center will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className="bg-transparent border-0 p-0">
      {content}
    </button>
  );
}
