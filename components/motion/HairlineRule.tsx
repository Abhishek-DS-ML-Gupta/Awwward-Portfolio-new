"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE_QUINT_OUT } from "@/lib/motion";

interface HairlineRuleProps {
  className?: string;
  delay?: number;
}

export function HairlineRule({ className = "", delay = 0 }: HairlineRuleProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={`h-px w-full origin-left bg-hairline will-change-transform ${className}`}
      initial={{ scaleX: 0, opacity: 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-6%" }}
      transition={{ duration: 0.95, delay, ease: EASE_QUINT_OUT }}
    />
  );
}
