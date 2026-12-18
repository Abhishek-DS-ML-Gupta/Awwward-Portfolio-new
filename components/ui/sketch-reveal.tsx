"use client";

import React, { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

export interface SketchRevealProps {
  /** Picture that turns into a glowing line sketch (CORS enabled for external URLs). */
  from?: string;
  /** Picture revealed outward by the burning pixelated circle. */
  to?: string;
  /** Driver for the reveal: page scroll (pins section), hover, auto loop, or manual progress. */
  mode?: "scroll" | "hover" | "auto" | "manual";
  /** Manual progress value from 0 to 1 when mode="manual". */
  progress?: number;
  /** Extra scroll distance in vh the reveal plays over in scroll mode. */
  scrollLength?: number;
  /** Pixels to pin below the top in scroll mode (e.g. sticky navbar height). */
  stickyTop?: number;
  /** Color of the sketch lines and burning ember edge. */
  edgeColor?: string;
  /** Sparkle flicker intensity along the burning edge (0 = clean glow). */
  sparkle?: number;
  /** Origin of the burning circle as [0..1, 0..1] of width and height. */
  center?: [number, number];
  /** Seconds per full loop in auto mode. */
  duration?: number;
  /** Height outside scroll mode (scroll mode fills viewport). */
  height?: string;
  /** Optional foreground content rendered above the WebGL canvas. */
  children?: ReactNode;
  /** Extra Tailwind classes on the root wrapper. */
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uFromTex;
  uniform sampler2D uToTex;
  uniform vec2 uResolution;
  uniform vec2 uFromSize;
  uniform vec2 uToSize;
  uniform vec2 uCenter;
  uniform vec3 uEdgeColor;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSparkle;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texSize) {
    float screenAspect = res.x / max(res.y, 1.0);
    float texAspect = texSize.x / max(texSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > texAspect) {
      scale.y = texAspect / screenAspect;
    } else {
      scale.x = screenAspect / texAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  // Sobel 3x3 edge detection on the 'from' texture
  float sobelEdge(vec2 uv, vec2 texel) {
    float tl = luma(texture2D(uFromTex, uv + vec2(-texel.x, -texel.y)).rgb);
    float tc = luma(texture2D(uFromTex, uv + vec2(0.0, -texel.y)).rgb);
    float tr = luma(texture2D(uFromTex, uv + vec2(texel.x, -texel.y)).rgb);
    float ml = luma(texture2D(uFromTex, uv + vec2(-texel.x, 0.0)).rgb);
    float mr = luma(texture2D(uFromTex, uv + vec2(texel.x, 0.0)).rgb);
    float bl = luma(texture2D(uFromTex, uv + vec2(-texel.x, texel.y)).rgb);
    float bc = luma(texture2D(uFromTex, uv + vec2(0.0, texel.y)).rgb);
    float br = luma(texture2D(uFromTex, uv + vec2(texel.x, texel.y)).rgb);

    float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
    float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
    return clamp(length(vec2(gx, gy)) * 1.45, 0.0, 1.0);
  }

  void main() {
    vec2 uvFrom = coverUv(vUv, uResolution, uFromSize);
    vec2 uvTo = coverUv(vUv, uResolution, uToSize);

    vec3 fromCol = texture2D(uFromTex, uvFrom).rgb;
    vec3 toCol = texture2D(uToTex, uvTo).rgb;

    // 1. Sketch transformation (0.0 -> 0.35)
    float sketchMix = smoothstep(0.02, 0.34, uProgress);
    vec2 texel = 1.35 / max(uResolution, vec2(1.0));
    float edge = sobelEdge(uvFrom, texel);

    vec3 paperBg = vec3(0.06, 0.06, 0.07);
    vec3 sketchCol = mix(paperBg, uEdgeColor, smoothstep(0.14, 0.65, edge));
    vec3 baseLayer = mix(fromCol, sketchCol, sketchMix);

    // 2. Ragged pixelated burning circle outward from uCenter (0.28 -> 1.0)
    float burnPhase = smoothstep(0.24, 1.0, uProgress);
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Pixelated quantization grid
    float pixelScale = 72.0;
    vec2 gridUv = floor(vUv * vec2(pixelScale * aspect, pixelScale)) / vec2(pixelScale * aspect, pixelScale);
    vec2 delta = (gridUv - uCenter) * vec2(aspect, 1.0);
    float dist = length(delta);

    // Ragged organic perimeter distortion
    float angle = atan(delta.y, delta.x);
    float n1 = noise(vec2(cos(angle) * 3.5, sin(angle) * 3.5) + uTime * 0.25);
    float n2 = noise(gridUv * 18.0);
    float raggedDist = dist + (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.07;

    float maxRadius = length(vec2(aspect, 1.0)) * 0.92;
    float radius = burnPhase * maxRadius;

    float mask = 1.0 - smoothstep(radius - 0.015, radius + 0.015, raggedDist);

    // Glowing burn edge band
    float edgeBand = smoothstep(radius - 0.065, radius, raggedDist) *
                     (1.0 - smoothstep(radius, radius + 0.028, raggedDist));

    // Pixelated sparks along the burning perimeter
    float sparkNoise = hash(floor(vUv * vec2(140.0 * aspect, 140.0)) + floor(uTime * 14.0));
    float sparkMask = step(0.84, sparkNoise) * edgeBand * uSparkle;

    vec3 col = mix(baseLayer, toCol, mask);
    if (burnPhase > 0.001 && burnPhase < 0.995) {
      col += uEdgeColor * (edgeBand * 1.15 + sparkMask * 1.8);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([237, 237, 237, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

export default function SketchReveal({
  from = "/images/sculpture-4k.jpg",
  to = "/images/sauti-4k.jpg",
  mode = "scroll",
  progress = 0,
  scrollLength = 150,
  stickyTop = 0,
  edgeColor = "#fff4d6",
  sparkle = 1,
  center = [0.5, 0.5],
  duration = 6,
  height = "100%",
  children,
  className = "",
}: SketchRevealProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState(false);
  const [toggled, setToggled] = useState(false);
  const [manualOffset, setManualOffset] = useState(0);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const hoveredRef = useRef(false);
  const toggledRef = useRef(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    toggledRef.current = toggled;
  }, [toggled]);

  useEffect(() => {
    if (mode === "manual") {
      targetProgressRef.current = Math.max(0, Math.min(1, progress + manualOffset));
    }
  }, [mode, progress, manualOffset]);

  // Scroll mode listener
  useEffect(() => {
    if (mode !== "scroll") return;

    const updateScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const totalScrollable = rect.height - (window.innerHeight - stickyTop);
      if (totalScrollable <= 0) return;
      const scrolled = stickyTop - rect.top;
      const pct = Math.max(0, Math.min(1, scrolled / totalScrollable));
      targetProgressRef.current = pct;
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [mode, stickyTop, scrollLength]);

  // Three.js WebGL Setup & Render Loop
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = "block h-full w-full";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const fallbackFrom = createFallbackTexture();
    const fallbackTo = createFallbackTexture();

    const uniforms = {
      uFromTex: { value: fallbackFrom as THREE.Texture },
      uToTex: { value: fallbackTo as THREE.Texture },
      uResolution: { value: new THREE.Vector2(host.clientWidth || 1, host.clientHeight || 1) },
      uFromSize: { value: new THREE.Vector2(16, 9) },
      uToSize: { value: new THREE.Vector2(16, 9) },
      uCenter: { value: new THREE.Vector2(center[0], 1 - center[1]) },
      uEdgeColor: { value: new THREE.Color(edgeColor) },
      uProgress: { value: mode === "manual" ? progress : 0 },
      uTime: { value: 0 },
      uSparkle: { value: prefersReduced ? 0 : sparkle },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    let loadedFrom: THREE.Texture | null = null;
    let loadedTo: THREE.Texture | null = null;

    loader.load(from, (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      loadedFrom = tex;
      uniforms.uFromTex.value = tex;
      const img = tex.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height) {
        uniforms.uFromSize.value.set(img.width, img.height);
      }
    });

    loader.load(to, (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      loadedTo = tex;
      uniforms.uToTex.value = tex;
      const img = tex.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height) {
        uniforms.uToSize.value.set(img.width, img.height);
      }
    });

    const handleResize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);

    let rafId = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = (now - start) / 1000;
      uniforms.uTime.value = prefersReduced ? 0 : elapsed;

      if (mode === "auto") {
        if (prefersReduced) {
          targetProgressRef.current = 1;
        } else {
          const cycle = (elapsed % Math.max(0.5, duration)) / Math.max(0.5, duration);
          // Smooth ping-pong 0 -> 1 -> 0
          targetProgressRef.current = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2);
        }
      } else if (mode === "hover") {
        targetProgressRef.current = hoveredRef.current || toggledRef.current ? 1 : 0;
      }

      const lerpFactor = prefersReduced ? 1 : mode === "auto" ? 0.16 : 0.08;
      currentProgressRef.current +=
        (targetProgressRef.current - currentProgressRef.current) * lerpFactor;
      uniforms.uProgress.value = currentProgressRef.current;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      fallbackFrom.dispose();
      fallbackTo.dispose();
      loadedFrom?.dispose();
      loadedTo?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [from, to, mode, edgeColor, sparkle, center, duration, progress]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (mode === "hover" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      setToggled((prev) => !prev);
    } else if (mode === "manual") {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setManualOffset((prev) => Math.min(1 - progress, prev + 0.1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setManualOffset((prev) => Math.max(-progress, prev - 0.1));
      }
    }
  };

  if (mode === "scroll") {
    return (
      <div
        ref={wrapperRef}
        className={`relative w-full ${className}`}
        style={{ height: `calc(100vh + ${scrollLength}vh)` }}
      >
        <div
          role="region"
          aria-label="Interactive sketch to photo reveal"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          style={{
            top: `${stickyTop}px`,
            height: `calc(100vh - ${stickyTop}px)`,
          }}
          className="sticky w-full overflow-hidden bg-neutral-100 dark:bg-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white"
        >
          <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />
          {children && (
            <div className="relative z-10 h-full w-full">{children}</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Interactive sketch to photo reveal"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={() => {
        if (mode === "hover") setToggled((prev) => !prev);
      }}
      onKeyDown={handleKeyDown}
      style={{ height }}
      className={`relative w-full overflow-hidden bg-neutral-100 dark:bg-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white ${className}`}
    >
      <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />
      {children && (
        <div className="relative z-10 h-full w-full">{children}</div>
      )}
    </div>
  );
}
