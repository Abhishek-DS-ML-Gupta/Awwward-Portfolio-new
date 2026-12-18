"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useAnimationFrame,
  AnimatePresence,
} from "framer-motion";
import { EASE_EXPO_OUT } from "@/lib/motion";

export interface UserCursorProps {
  name?: string;
  color?: string;
  textColor?: string;
  ringColor?: string;
  ringWidth?: number;
  arrowSize?: number;
  tilt?: boolean;
  maxTilt?: number;
  pressScale?: number;
  pulseOnPress?: boolean;
  visible?: boolean;
}

interface PulseItem {
  id: number;
  x: number;
  y: number;
}

/**
 * Collaborator-style UserCursor inspired by React Bits Pro:
 * - Precision vector arrow locked to pointer tip
 * - Direction-aware arrow tilt & spring-damped swaying name tag
 * - Tip-pivoted press scale + expanding click pulse ring
 */
export function UserCursor({
  name = "VISITOR",
  color = "#FF2F00",
  textColor = "#FFFFFF",
  ringColor = "#FFFFFF",
  ringWidth = 1.75,
  arrowSize = 22,
  tilt = true,
  maxTilt = 16,
  pressScale = 0.85,
  pulseOnPress = true,
  visible = true,
}: UserCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [pulses, setPulses] = useState<PulseItem[]>([]);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  // Snappy spring for arrow tip
  const x = useSpring(rawX, { stiffness: 780, damping: 42, mass: 0.28 });
  const y = useSpring(rawY, { stiffness: 780, damping: 42, mass: 0.28 });

  // Slightly looser spring for label sway & direction tilt
  const rawTilt = useMotionValue(0);
  const rawSway = useMotionValue(0);
  const arrowTilt = useSpring(rawTilt, { stiffness: 280, damping: 20, mass: 0.5 });
  const labelSway = useSpring(rawSway, { stiffness: 220, damping: 16, mass: 0.6 });

  const prevPos = useRef({ x: -120, y: -120 });
  const pulseIdRef = useRef(0);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    const rafEnable = requestAnimationFrame(() => setEnabled(true));
    document.body.classList.add("custom-cursor-active");

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setPointerInside(true);
    };

    const handleDown = (e: MouseEvent) => {
      setIsPressed(true);
      if (pulseOnPress) {
        const id = ++pulseIdRef.current;
        setPulses((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
        setTimeout(() => {
          setPulses((prev) => prev.filter((p) => p.id !== id));
        }, 520);
      }
    };

    const handleUp = () => setIsPressed(false);
    const handleLeave = () => setPointerInside(false);
    const handleEnter = () => setPointerInside(true);

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mousedown", handleDown, { passive: true });
    window.addEventListener("mouseup", handleUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    document.addEventListener("mouseenter", handleEnter);

    return () => {
      cancelAnimationFrame(rafEnable);
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
      document.removeEventListener("mouseenter", handleEnter);
    };
  }, [rawX, rawY, pulseOnPress]);

  useAnimationFrame(() => {
    if (!enabled || !tilt) return;
    const cx = x.get();
    const cy = y.get();
    const dx = cx - prevPos.current.x;
    const dy = cy - prevPos.current.y;
    prevPos.current = { x: cx, y: cy };

    const speed = Math.hypot(dx, dy);
    if (speed > 0.4) {
      const clampedTilt = Math.max(-maxTilt, Math.min(maxTilt, dx * 0.9));
      const clampedSway = Math.max(-maxTilt * 1.25, Math.min(maxTilt * 1.25, -dx * 1.15 + dy * 0.35));
      rawTilt.set(clampedTilt);
      rawSway.set(clampedSway);
    } else {
      rawTilt.set(0);
      rawSway.set(0);
    }
  });

  if (!enabled) return null;

  const isVisible = visible && pointerInside;

  return (
    <>
      {/* Expanding Click Pulse Rings */}
      <AnimatePresence>
        {pulses.map((pulse) => (
          <motion.div
            key={pulse.id}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[99] -translate-x-1/2 -translate-y-1/2 rounded-full border"
            style={{
              left: pulse.x,
              top: pulse.y,
              borderColor: color,
              width: 14,
              height: 14,
            }}
            initial={{ scale: 0.4, opacity: 0.85 }}
            animate={{ scale: 3.2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: EASE_EXPO_OUT }}
          />
        ))}
      </AnimatePresence>

      {/* Main UserCursor (Arrow Tip at 0,0 + Swaying Name Tag) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[101] will-change-transform"
        style={{ x, y, originX: 0, originY: 0 }}
        animate={{
          opacity: isVisible ? 1 : 0,
          scale: isVisible ? (isPressed ? pressScale : 1) : 0.6,
        }}
        transition={{ duration: 0.18, ease: EASE_EXPO_OUT }}
      >
        {/* Vector Pointer Arrow */}
        <motion.svg
          width={arrowSize}
          height={arrowSize}
          viewBox="0 0 24 24"
          fill="none"
          style={{ rotate: arrowTilt, originX: 0, originY: 0 }}
          className="block will-change-transform"
        >
          <path
            d="M3.5 2.5L20.5 10.2L12.6 13.1L9.7 21L3.5 2.5Z"
            fill={color}
            stroke={ringColor}
            strokeWidth={ringWidth}
            strokeLinejoin="round"
          />
        </motion.svg>

        {/* Swaying Collaborator Name Tag */}
        <motion.div
          style={{
            rotate: labelSway,
            backgroundColor: color,
            color: textColor,
            borderColor: ringColor,
            borderWidth: ringWidth,
            originX: 0,
            originY: 0,
          }}
          className="ml-4 -mt-1 inline-flex items-center rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap will-change-transform"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={name}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: EASE_EXPO_OUT }}
            >
              {name}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </>
  );
}
