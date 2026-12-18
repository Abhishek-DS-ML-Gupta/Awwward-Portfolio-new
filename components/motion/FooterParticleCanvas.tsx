"use client";

import React, { useEffect, useRef } from "react";

export type ParticleShape = "vortex" | "crystal" | "torus" | "grid" | "sphere" | "helix";

interface FooterParticleCanvasProps {
  shape: ParticleShape;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  seed: number;
}

function getTargetPoint(shape: ParticleShape, i: number, total: number, t: number): [number, number, number] {
  const u = i / total;
  const angle = u * Math.PI * 2;

  switch (shape) {
    case "crystal": {
      const layer = (i % 6) / 6;
      const a = angle * 3 + t * 0.4;
      const r = (1 - Math.abs(layer * 2 - 1)) * 1.1;
      return [Math.cos(a) * r, (layer * 2 - 1) * 1.1, Math.sin(a) * r];
    }
    case "torus": {
      const major = 0.85;
      const minor = 0.34;
      const phi = angle * 11;
      const theta = angle + t * 0.35;
      return [
        (major + minor * Math.cos(phi)) * Math.cos(theta),
        minor * Math.sin(phi),
        (major + minor * Math.cos(phi)) * Math.sin(theta),
      ];
    }
    case "grid": {
      const side = Math.ceil(Math.cbrt(total));
      const ix = i % side;
      const iy = Math.floor(i / side) % side;
      const iz = Math.floor(i / (side * side));
      const norm = (v: number) => (v / (side - 1) - 0.5) * 1.5;
      return [norm(ix), norm(iy), norm(iz)];
    }
    case "sphere": {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / total));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + t * 0.3;
      return [
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta),
      ];
    }
    case "helix": {
      const turns = angle * 4 + t * 0.5;
      const strand = i % 2 === 0 ? 1 : -1;
      return [
        Math.cos(turns) * 0.65 * strand,
        (u - 0.5) * 1.9,
        Math.sin(turns) * 0.65 * strand,
      ];
    }
    case "vortex":
    default: {
      const r = 0.45 + (i % 17) * 0.055;
      const a = angle * 5 + t * 0.45;
      return [
        Math.cos(a) * r,
        Math.sin(u * Math.PI * 4 + t * 0.5) * 0.45,
        Math.sin(a) * r,
      ];
    }
  }
}

/**
 * Interactive 3D particle simulation inspired by Igloo Inc's footer:
 * Swirling points coalesce into distinct 3D geometries on link hover,
 * shifting color from Near Black (#000000) to Vivid Red (#FF2F00) by velocity.
 */
export function FooterParticleCanvas({ shape, className = "" }: FooterParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shapeRef = useRef<ParticleShape>(shape);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = 340;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: (Math.random() - 0.5) * 2,
      vx: 0,
      vy: 0,
      vz: 0,
      seed: i,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const t = prefersReduced ? 0 : (now - start) * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      const cosY = Math.cos(t * 0.25);
      const sinY = Math.sin(t * 0.25);

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const [tx, ty, tz] = getTargetPoint(shapeRef.current, i, count, t);

        p.vx = (p.vx + (tx - p.x) * 0.065) * 0.82;
        p.vy = (p.vy + (ty - p.y) * 0.065) * 0.82;
        p.vz = (p.vz + (tz - p.z) * 0.065) * 0.82;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        const rx = p.x * cosY - p.z * sinY;
        const rz = p.x * sinY + p.z * cosY;
        const persp = 2.8 / (2.8 - rz);

        const sx = cx + rx * scale * persp;
        const sy = cy + p.y * scale * persp;

        const speed = Math.hypot(p.vx, p.vy, p.vz);
        const radius = Math.max(1.2, 2.2 * persp);

        if (speed > 0.025) {
          ctx.fillStyle = speed > 0.06 ? "#FF2F00" : "#FFB700";
          ctx.globalAlpha = Math.min(0.95, 0.45 + speed * 8);
        } else {
          ctx.fillStyle = "#000000";
          ctx.globalAlpha = Math.max(0.14, Math.min(0.55, (rz + 1.5) * 0.22));
        }

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}

