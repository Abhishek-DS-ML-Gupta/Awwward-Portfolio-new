"use client";

import React, { useEffect, useRef } from "react";

interface ProceduralCrystalCanvasProps {
  seedKey: string;
  accentColor?: string;
  className?: string;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Deterministic procedural crystal-enclosure renderer inspired by Igloo Inc.
 * Generates a unique 3D faceted crystal lattice per project seed.
 */
export function ProceduralCrystalCanvas({
  seedKey,
  accentColor = "#FF2F00",
  className = "",
}: ProceduralCrystalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rng = createRng(hashString(seedKey));

    const count = 16;
    const vertices: [number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      const r = 0.55 + rng() * 0.45;
      vertices.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 1.18,
        r * Math.cos(phi),
      ]);
    }

    const edges: [number, number, boolean][] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = vertices[i][0] - vertices[j][0];
        const dy = vertices[i][1] - vertices[j][1];
        const dz = vertices[i][2] - vertices[j][2];
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 1.15) {
          edges.push([i, j, dist < 0.78]);
        }
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = prefersReduced ? 0.6 : (now - start) * 0.00055;
      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      const cosY = Math.cos(t);
      const sinY = Math.sin(t);
      const cosX = Math.cos(t * 0.55 + 0.35);
      const sinX = Math.sin(t * 0.55 + 0.35);

      const projected = vertices.map(([vx, vy, vz]) => {
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;
        const persp = 2.6 / (2.6 - z2);
        return {
          x: cx + x1 * scale * persp,
          y: cy + y2 * scale * persp,
          z: z2,
        };
      });

      for (const [a, b, isInner] of edges) {
        const p1 = projected[a];
        const p2 = projected[b];
        const depthAlpha = Math.max(0.12, Math.min(0.65, (p1.z + p2.z + 2) * 0.16));

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = isInner ? accentColor : `rgba(0, 0, 0, ${depthAlpha})`;
        ctx.globalAlpha = isInner ? 0.55 : 1;
        ctx.lineWidth = isInner ? 1.4 : 1;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      for (const p of projected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.z > 0.2 ? 2.4 : 1.5, 0, Math.PI * 2);
        ctx.fillStyle = p.z > 0.35 ? accentColor : "rgba(0, 0, 0, 0.45)";
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [seedKey, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
