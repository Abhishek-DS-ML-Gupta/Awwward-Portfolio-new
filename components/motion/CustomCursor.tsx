"use client";

import React from "react";
import { useMotionContext } from "@/components/providers/MotionProvider";
import { UserCursor } from "@/components/ui/user-cursor";

export function CustomCursor() {
  const { variant, label } = useMotionContext();

  const tagName =
    variant === "view"
      ? label || "VIEW CASE ↗"
      : variant === "drag"
        ? label || "DRAG"
        : variant === "magnetic"
          ? "INTERACT"
          : variant === "text"
            ? "READ"
            : "ABHISHEK GUPTA";

  const cursorColor =
    variant === "view" || variant === "magnetic" ? "#000000" : "#FF2F00";

  return (
    <UserCursor
      name={tagName}
      color={cursorColor}
      textColor="#FFFFFF"
      ringColor="#FFFFFF"
      ringWidth={1.75}
      arrowSize={22}
      tilt
      maxTilt={16}
      pressScale={0.84}
      pulseOnPress
      visible={variant !== "hidden"}
    />
  );
}
