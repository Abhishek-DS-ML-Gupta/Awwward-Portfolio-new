/**
 * Motion System Tokens — derived from DESIGN.md
 * Strictly GPU-accelerated transitions, springs, and easing curves.
 */

export const EASE_EXPO_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_QUINT_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;

export const SPRING_CURSOR = {
  stiffness: 420,
  damping: 32,
  mass: 0.45,
} as const;

export const SPRING_MAGNETIC = {
  stiffness: 260,
  damping: 20,
  mass: 0.6,
} as const;

export const SPRING_TILT = {
  stiffness: 180,
  damping: 24,
  mass: 0.8,
} as const;

export const SPRING_MODAL = {
  stiffness: 300,
  damping: 30,
  mass: 0.9,
} as const;

export const STAGGER_CHAR = 0.022;
export const STAGGER_LINE = 0.085;
export const STAGGER_ROW = 0.06;
