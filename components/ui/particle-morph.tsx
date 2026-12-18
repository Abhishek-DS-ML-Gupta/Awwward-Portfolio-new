"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type VsParticleShape = "name" | "github" | "x" | "linkedin";
export type VsIconName = "github" | "x" | "linkedin";

export interface VsParticleMorphHandle {
  go: (target: number | VsParticleShape) => void;
  goWord: (nextWord: string) => void;
  goIcon: (icon: VsIconName) => void;
  next: () => void;
  prev: () => void;
  set: (opts?: {
    shape?: number | VsParticleShape;
    palette?: [string, string];
    turbulence?: number;
    paper?: string;
  }) => void;
  destroy: () => void;
  readonly index: number;
}

export interface VsParticleMorphElement extends HTMLDivElement {
  vsParticleMorph?: VsParticleMorphHandle;
}

interface ParticleMorphProps {
  word?: string;
  count?: number;
  enableWheel?: boolean;
  className?: string;
  onShapeChange?: (detail: { index: number; shape: VsParticleShape }) => void;
}

const VERT = /* glsl */ `
  attribute vec3 aA; attribute vec3 aB; attribute vec4 aR;
  uniform float uP, uTime, uSize, uDpr, uCalm, uTurb; uniform vec3 uPtr; uniform float uPtrK;
  uniform vec3 uKey; uniform mat3 uRotN;
  varying float vShade; varying float vA; varying float vHot;
  vec3 hash3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0; }
  vec3 swirl(vec3 p, float t){
    return vec3(sin(p.y * 1.7 + t) + cos(p.z * 1.3 - t * 0.7),
                sin(p.z * 1.5 + t * 0.8) + cos(p.x * 1.9 + t),
                sin(p.x * 1.4 - t * 0.9) + cos(p.y * 1.6 + t * 0.6));
  }
  float ease(float x){ return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
  void main(){
    float p = clamp((uP - aR.x * 0.36) / 0.64, 0.0, 1.0);
    float e = ease(p);
    float flight = sin(3.14159 * e);
    float smoothFlight = flight * flight;
    vec3 pos = mix(aA, aB, e);
    pos += swirl(pos * 0.85 + aR.w * 0.5, uTime * 0.55 + aR.w) * smoothFlight * 0.68 * uTurb;
    pos += hash3(aA * 5.0 + aR.w) * smoothFlight * 0.045 * uTurb;
    pos += swirl(pos * 1.15 + aR.w * 0.2, uTime * 0.32) * 0.014 * uCalm * (0.4 + uTurb);
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vec2 d = wp.xy - uPtr.xy;
    float r2 = dot(d, d);
    float push = uPtrK * exp(-r2 / 0.16) * (0.55 + 0.9 * fract(aR.w * 7.13));
    wp.xy += normalize(d + 1e-4) * push * 0.3;
    wp.z += push * 0.45;
    vec4 mv = viewMatrix * wp;
    gl_Position = projectionMatrix * mv;
    vec3 n = normalize(uRotN * pos + 1e-4);
    float lit = clamp(dot(n, normalize(uKey)) * 0.5 + 0.5, 0.0, 1.0);
    float depth = clamp(0.5 - wp.z * 0.35, 0.0, 1.0);
    vShade = lit;
    vHot = clamp(flight * 1.2 + push, 0.0, 1.0);
    vA = mix(0.92, 0.42, smoothstep(0.25, 0.95, lit)) * (0.65 + 0.35 * aR.z) * mix(1.0, 0.78, depth);
    float sz = (0.62 + aR.y * 0.78) * uSize * (1.0 + flight * 0.3);
    gl_PointSize = max(sz * uDpr * (18.0 / -mv.z), 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uInkA, uInkB;
  varying float vShade; varying float vA; varying float vHot;
  void main(){
    vec2 c = gl_PointCoord - 0.5; float r = length(c);
    float a = 1.0 - smoothstep(0.28, 0.5, r);
    if (a < 0.01) discard;
    vec3 ink = mix(uInkA, uInkB, clamp(smoothstep(0.35, 0.95, vShade) + vHot * 0.8, 0.0, 1.0));
    gl_FragColor = vec4(ink, a * vA);
  }
`;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function word(N: number, R: () => number, text: string, portrait: boolean) {
  const c = document.createElement("canvas");
  const W = 1200;
  const H = 600;
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return new Float32Array(N * 3);

  const lines = [text];
  let size = 330;
  g.font = `700 ${size}px Syne, "Arial Black", sans-serif`;
  const wd = Math.max(...lines.map((l) => g.measureText(l).width));
  size *= Math.min(1, (W * 0.92) / wd, lines.length > 1 ? 1 : 1.4);
  g.font = `700 ${size}px Syne, "Arial Black", sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  lines.forEach((l, i) =>
    g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 0.9)
  );
  const px = g.getImageData(0, 0, W, H).data;
  const pts: number[] = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (px[(y * W + x) * 4 + 3] > 140) pts.push(x, y);
    }
  }
  const out = new Float32Array(N * 3);
  const sc = (portrait ? 3.1 : 4.6) / W;
  const n = pts.length / 2 || 1;
  for (let i = 0; i < N; i++) {
    const k = Math.floor(R() * n) * 2;
    out.set(
      [
        (pts[k] - W / 2 + (R() - 0.5) * 2) * sc,
        -(pts[k + 1] - H / 2 + (R() - 0.5) * 2) * sc,
        (R() - 0.5) * 0.22,
      ],
      i * 3
    );
  }
  return out;
}

function iconForm(N: number, R: () => number, icon: VsIconName, portrait: boolean) {
  const c = document.createElement("canvas");
  const S = 600;
  c.width = S;
  c.height = S;
  const g = c.getContext("2d");
  if (!g) return new Float32Array(N * 3);

  g.save();
  g.translate(S / 2, S / 2);
  g.fillStyle = "#fff";
  g.strokeStyle = "#fff";

  if (icon === "github") {
    // Classic Octocat silhouette inside circle
    g.beginPath();
    g.arc(0, 0, 220, 0, Math.PI * 2);
    g.fill();

    // Carve inner contrast silhouette
    g.globalCompositeOperation = "destination-out";
    // Head + ears
    g.beginPath();
    g.arc(0, -18, 95, 0, Math.PI * 2);
    g.fill();
    // Left & right ears
    g.beginPath();
    g.moveTo(-78, -68);
    g.lineTo(-94, -145);
    g.lineTo(-32, -104);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(78, -68);
    g.lineTo(94, -145);
    g.lineTo(32, -104);
    g.closePath();
    g.fill();
    // Shoulders / body
    g.beginPath();
    g.ellipse(0, 145, 78, 90, 0, 0, Math.PI * 2);
    g.fill();
    // Tail curve
    g.lineWidth = 26;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-60, 130);
    g.bezierCurveTo(-135, 135, -140, 75, -175, 70);
    g.stroke();
  } else if (icon === "x") {
    // Modern X logo: thick diagonal bar + outlined crossing bar
    g.lineCap = "butt";
    g.lineWidth = 44;
    g.beginPath();
    g.moveTo(-165, -180);
    g.lineTo(165, 180);
    g.stroke();

    g.lineWidth = 28;
    g.beginPath();
    g.moveTo(165, -180);
    g.lineTo(-165, 180);
    g.stroke();

    // Hollow center of the wide stroke for authentic X look
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 18;
    g.beginPath();
    g.moveTo(-135, -152);
    g.lineTo(135, 152);
    g.stroke();
  } else if (icon === "linkedin") {
    // Rounded square badge with "in" carved out
    const r = 44;
    const x = -185;
    const y = -185;
    const w = 370;
    const h = 370;
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
    g.fill();

    g.globalCompositeOperation = "destination-out";
    g.font = "800 230px Syne, Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("in", 0, 14);
  }

  g.restore();

  const px = g.getImageData(0, 0, S, S).data;
  const pts: number[] = [];
  for (let y = 0; y < S; y += 2) {
    for (let x = 0; x < S; x += 2) {
      if (px[(y * S + x) * 4 + 3] > 128) pts.push(x, y);
    }
  }

  const out = new Float32Array(N * 3);
  const sc = (portrait ? 2.4 : 3.0) / S;
  const n = pts.length / 2 || 1;
  for (let i = 0; i < N; i++) {
    const k = Math.floor(R() * n) * 2;
    out.set(
      [
        (pts[k] - S / 2 + (R() - 0.5) * 2) * sc,
        -(pts[k + 1] - S / 2 + (R() - 0.5) * 2) * sc,
        (R() - 0.5) * 0.24,
      ],
      i * 3
    );
  }
  return out;
}

const css = (el: HTMLElement, n: string, f: string) =>
  getComputedStyle(el).getPropertyValue(n).trim() || f;
const SHAPES: VsParticleShape[] = ["name", "github", "x", "linkedin"];

export function ParticleMorph({
  word: wordProp = "ABHISHEK",
  count = 65000,
  enableWheel = false,
  className = "",
  onShapeChange,
}: ParticleMorphProps) {
  const rootRef = useRef<VsParticleMorphElement>(null);
  const onShapeChangeRef = useRef(onShapeChange);

  useEffect(() => {
    onShapeChangeRef.current = onShapeChange;
  }, [onShapeChange]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    // Create a fresh canvas per mount so React StrictMode double-mount never collides on one WebGL context
    const canvas = document.createElement("canvas");
    canvas.className = "vs-particle-morph-canvas";
    el.appendChild(canvas);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      el.dataset.vsState = "nogl";
      return;
    }
    if (!renderer.getContext()) {
      el.dataset.vsState = "nogl";
      return;
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const paper = new THREE.Color().setStyle(
      css(el, "--vs-particle-morph-paper", "#fafafa"),
      THREE.LinearSRGBColorSpace
    );
    renderer.setClearColor(paper, 1);

    const small =
      Math.min(el.clientWidth, el.clientHeight) < 600 ||
      matchMedia("(pointer: coarse)").matches;
    const N = Math.round(
      parseInt(el.dataset.count || String(count), 10) * (small ? 0.45 : 1)
    );
    const R = rng(20260930);
    let portrait = el.clientWidth / Math.max(1, el.clientHeight) < 0.8;
    const wordCache = new Map<string, Float32Array>();
    let currentWord = el.dataset.word || wordProp;
    let currentIcon: VsIconName | null = null;
    const getWordForm = (label: string, isPortrait: boolean) => {
      const key = `word__${label}__${isPortrait ? "p" : "l"}`;
      let cached = wordCache.get(key);
      if (!cached) {
        cached = word(N, rng(label.length * 97 + 7), label, isPortrait);
        wordCache.set(key, cached);
      }
      return cached;
    };
    const getIconForm = (icon: VsIconName, isPortrait: boolean) => {
      const key = `icon__${icon}__${isPortrait ? "p" : "l"}`;
      let cached = wordCache.get(key);
      if (!cached) {
        cached = iconForm(N, rng(icon.length * 131 + 19), icon, isPortrait);
        wordCache.set(key, cached);
      }
      return cached;
    };

    const forms = [
      getWordForm(currentWord, portrait),
      getIconForm("github", portrait),
      getIconForm("x", portrait),
      getIconForm("linkedin", portrait),
    ];

    const geo = new THREE.BufferGeometry();
    const aA = new THREE.BufferAttribute(new Float32Array(forms[0]), 3);
    const aB = new THREE.BufferAttribute(new Float32Array(forms[0]), 3);
    const aR = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      aR.set([R(), Math.pow(R(), 3), Math.pow(R(), 2), R() * 6.283], i * 4);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    geo.setAttribute("aA", aA);
    geo.setAttribute("aB", aB);
    geo.setAttribute("aR", new THREE.BufferAttribute(aR, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);

    const lin = (c: string) => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace);
    const U = {
      uP: { value: 1 },
      uTime: { value: 0 },
      uSize: {
        value:
          parseFloat(css(el, "--vs-particle-morph-size", "1")) * (small ? 1.2 : 1),
      },
      uDpr: { value: 1 },
      uCalm: { value: reduced ? 0 : 1 },
      uTurb: { value: 1 },
      uPtr: { value: new THREE.Vector3(99, 99, 0) },
      uPtrK: { value: 0 },
      uKey: { value: new THREE.Vector3(-0.65, 0.75, 0.55) },
      uRotN: { value: new THREE.Matrix3() },
      uInkA: { value: lin(css(el, "--vs-particle-morph-a", "#000000")) },
      uInkB: { value: lin(css(el, "--vs-particle-morph-b", "#ff2f00")) },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
    });

    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(pts);
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

    const S: {
      cur: number;
      to: number;
      p: number;
      dur: number;
      pending: number;
      t: number;
      last: number;
      raf: number;
      visible: boolean;
      ptr: THREE.Vector3;
      ptrK: number;
      ptrT: number;
      yaw: number;
      yawV: number;
      tiltX: number;
      tiltY: number;
      hx: number;
      hy: number;
      wheelAt: number;
      inkFrom: [THREE.Color, THREE.Color] | null;
      inkTo: THREE.Color[] | null;
      inkMix: number;
      gal: number;
    } = {
      cur: 0,
      to: 0,
      p: 1,
      dur: 2.4,
      pending: -1,
      t: 0,
      last: 0,
      raf: 0,
      visible: true,
      ptr: new THREE.Vector3(99, 99, 0),
      ptrK: 0,
      ptrT: 0,
      yaw: 0,
      yawV: 0,
      tiltX: 0,
      tiltY: 0,
      hx: 0,
      hy: 0,
      wheelAt: 0,
      inkFrom: null,
      inkTo: null,
      inkMix: 1,
      gal: 0,
    };

    const kick = () => {
      if (!S.raf && S.visible) {
        S.last = performance.now();
        S.raf = requestAnimationFrame(frame);
      }
    };

    function go(target: number | VsParticleShape) {
      let i = typeof target === "string" ? SHAPES.indexOf(target) : target;
      i = ((i % forms.length) + forms.length) % forms.length;
      if (i === S.to && S.p < 1) return;
      if (S.p < 1) {
        S.pending = i;
        return;
      }
      if (i === S.cur) return;
      (aA.array as Float32Array).set(forms[S.cur]);
      (aB.array as Float32Array).set(forms[i]);
      aA.needsUpdate = aB.needsUpdate = true;
      S.to = i;
      S.p = reduced ? 1 : 0;
      if (reduced) {
        S.cur = i;
        (aA.array as Float32Array).set(forms[i]);
        aA.needsUpdate = true;
      }
      S.yawV += 0.9;
      const detail = { index: i, shape: SHAPES[i] };
      el?.dispatchEvent(new CustomEvent("vs-particle-morph:change", { detail }));
      onShapeChangeRef.current?.(detail);
      kick();
    }

    function goWord(nextWord: string) {
      if (!nextWord) return;
      if (!currentIcon && nextWord === currentWord && S.to === 0 && S.p >= 1) return;
      currentIcon = null;
      currentWord = nextWord;
      const targetForm = getWordForm(nextWord, portrait);
      forms[0] = targetForm;

      if (S.p < 1) {
        (aA.array as Float32Array).set(aB.array as Float32Array);
      } else {
        (aA.array as Float32Array).set(forms[S.cur]);
      }
      (aB.array as Float32Array).set(targetForm);
      aA.needsUpdate = aB.needsUpdate = true;
      S.to = 0;
      S.p = reduced ? 1 : 0;
      if (reduced) {
        S.cur = 0;
        (aA.array as Float32Array).set(targetForm);
        aA.needsUpdate = true;
      }
      S.yawV += 0.5;
      const detail = { index: 0, shape: "name" as VsParticleShape };
      el?.dispatchEvent(new CustomEvent("vs-particle-morph:change", { detail }));
      onShapeChangeRef.current?.(detail);
      kick();
    }

    function goIcon(icon: VsIconName) {
      const iconIdx = SHAPES.indexOf(icon);
      if (currentIcon === icon && S.to === iconIdx && S.p >= 1) return;
      currentIcon = icon;
      const targetForm = getIconForm(icon, portrait);
      forms[iconIdx] = targetForm;

      if (S.p < 1) {
        (aA.array as Float32Array).set(aB.array as Float32Array);
      } else {
        (aA.array as Float32Array).set(forms[S.cur]);
      }
      (aB.array as Float32Array).set(targetForm);
      aA.needsUpdate = aB.needsUpdate = true;
      S.to = iconIdx;
      S.p = reduced ? 1 : 0;
      if (reduced) {
        S.cur = iconIdx;
        (aA.array as Float32Array).set(targetForm);
        aA.needsUpdate = true;
      }
      S.yawV += 0.5;
      const detail = { index: iconIdx, shape: icon as VsParticleShape };
      el?.dispatchEvent(new CustomEvent("vs-particle-morph:change", { detail }));
      onShapeChangeRef.current?.(detail);
      kick();
    }

    const next = () => go((S.pending >= 0 ? S.pending : S.to) + 1);
    const prev = () => go((S.pending >= 0 ? S.pending : S.to) - 1);

    function set(o: {
      shape?: number | VsParticleShape;
      palette?: [string, string];
      turbulence?: number;
      paper?: string;
    } = {}) {
      if (o.shape != null) go(o.shape);
      if (o.turbulence != null) U.uTurb.value = Math.max(0, +o.turbulence);
      if (o.palette) {
        S.inkFrom = [U.uInkA.value.clone(), U.uInkB.value.clone()];
        S.inkTo = o.palette.map(lin);
        S.inkMix = reduced ? 0.999 : 0;
      }
      if (o.paper && el) {
        paper.copy(lin(o.paper));
        renderer.setClearColor(paper, 1);
        el.style.setProperty("--vs-particle-morph-paper", o.paper);
      }
      kick();
    }

    function resize() {
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      const nowPortrait = w / h < 0.8;
      U.uDpr.value = (dpr * h) / 900 * (nowPortrait ? 1.25 : 1);
      camera.aspect = w / h;
      const fit = 3.35 / Math.min(1, camera.aspect * (nowPortrait ? 1.04 : 0.9));
      camera.position.set(
        0,
        0,
        fit / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      );
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      if (nowPortrait !== portrait) {
        portrait = nowPortrait;
        wordCache.clear();
        forms[0] = getWordForm(currentWord, portrait);
        forms[1] = getIconForm("github", portrait);
        forms[2] = getIconForm("x", portrait);
        forms[3] = getIconForm("linkedin", portrait);
        (aB.array as Float32Array).set(forms[S.to]);
        aB.needsUpdate = true;
      }
    }

    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const ndc = new THREE.Vector2();

    function frame(now: number) {
      S.raf = 0;
      const dt = Math.min(0.05, (now - (S.last || now)) / 1000);
      S.last = now;
      S.t += dt;
      if (S.p < 1) {
        S.p = Math.min(1, S.p + dt / S.dur);
        if (S.p >= 1) {
          S.cur = S.to;
          (aA.array as Float32Array).set(forms[S.cur]);
          aA.needsUpdate = true;
          if (S.pending >= 0) {
            const q = S.pending;
            S.pending = -1;
            go(q);
          }
        }
      }
      if (S.inkMix < 1 && S.inkFrom && S.inkTo) {
        S.inkMix = Math.min(1, S.inkMix + dt / 0.6);
        U.uInkA.value.copy(S.inkFrom[0]).lerp(S.inkTo[0], S.inkMix);
        U.uInkB.value.copy(S.inkFrom[1]).lerp(S.inkTo[1], S.inkMix);
      }
      S.yawV *= Math.exp(-dt * 2.2);
      const home =
        Math.round(S.yaw / 6.2831853) * 6.2831853 +
        (reduced ? 0 : Math.sin(S.t * 0.38) * 0.09);
      S.yaw += (home - S.yaw) * (1 - Math.exp(-dt * 3.4));
      const k = 1 - Math.exp(-dt * 4.2);
      S.tiltX += (S.hy * 0.22 - S.tiltX) * k;
      S.tiltY += (S.hx * 0.32 - S.tiltY) * k;
      pts.rotation.set(S.tiltX, S.yaw + S.tiltY, 0);
      pts.updateMatrixWorld();
      U.uRotN.value.setFromMatrix4(pts.matrixWorld);
      S.ptrK += (S.ptrT - S.ptrK) * (1 - Math.exp(-dt * 7.5));
      U.uPtr.value.copy(S.ptr);
      U.uPtrK.value = S.ptrK;
      U.uP.value = S.p;
      U.uTime.value = S.t;
      renderer.render(scene, camera);
      if (el && el.dataset.vsState !== "ready") el.dataset.vsState = "ready";
      if (
        S.visible &&
        !document.hidden &&
        (!reduced || S.p < 1 || S.ptrK > 0.01 || S.inkMix < 1)
      ) {
        S.raf = requestAnimationFrame(frame);
      }
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      );
      S.hx = ndc.x;
      S.hy = -ndc.y;
      ray.setFromCamera(ndc, camera);
      ray.ray.intersectPlane(plane, S.ptr);
      S.ptrT = e.pointerType === "touch" ? 0.6 : 1;
      kick();
    };
    const onLeave = () => {
      S.ptrT = 0;
      S.hx = S.hy = 0;
      kick();
    };
    const onClick = () => next();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (!("wheel" in el.dataset) || Math.abs(e.deltaY) < 4) return;
      const dir = Math.sign(e.deltaY);
      const target = (S.pending >= 0 ? S.pending : S.to) + dir;
      if (target < 0 || target >= forms.length) return;
      e.preventDefault();
      const now = performance.now();
      if (now - S.wheelAt < 700) return;
      S.wheelAt = now;
      go(target);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);
    el.addEventListener("keydown", onKey);
    el.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      resize();
      renderer.render(scene, camera);
      el.dataset.vsState = "ready";
      kick();
    });
    ro.observe(el);

    const onVis = () => {
      if (!document.hidden) kick();
    };
    document.addEventListener("visibilitychange", onVis);

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(S.raf);
      S.raf = 0;
    };
    const onRestored = () => {
      S.visible = true;
      resize();
      renderer.render(scene, camera);
      kick();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    let durTimer: ReturnType<typeof setTimeout> | undefined;

    function destroy() {
      if (durTimer) clearTimeout(durTimer);
      cancelAnimationFrame(S.raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el?.removeEventListener("pointermove", onMove);
      el?.removeEventListener("pointerleave", onLeave);
      el?.removeEventListener("click", onClick);
      el?.removeEventListener("keydown", onKey);
      el?.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (el && canvas.parentElement === el) {
        el.removeChild(canvas);
      }
    }

    resize();
    renderer.render(scene, camera);
    el.dataset.vsState = "ready";
    canvas.style.opacity = "1";

    if (document.fonts) {
      document.fonts
        .load("700 100px Syne")
        .then(() => {
          wordCache.clear();
          forms[0] = getWordForm(currentWord, portrait);
          if (S.to === 0 || S.cur === 0) {
            (aB.array as Float32Array).set(forms[0]);
            aB.needsUpdate = true;
          }
          renderer.render(scene, camera);
        })
        .catch(() => {});
    }

    if (!reduced) {
      const scatter = new Float32Array(N * 3);
      for (let i = 0; i < N * 3; i++) scatter[i] = (R() - 0.5) * 9;
      (aA.array as Float32Array).set(scatter);
      aA.needsUpdate = true;
      S.p = 0;
      S.dur = 2.8;
      durTimer = setTimeout(() => {
        S.dur = 2.4;
      }, 3000);
    }

    kick();

    el.vsParticleMorph = {
      go,
      goWord,
      goIcon,
      next,
      prev,
      set,
      destroy,
      get index() {
        return S.to;
      },
    };

    return () => {
      destroy();
      delete el.vsParticleMorph;
    };
  }, [count, wordProp]);

  return (
    <div
      ref={rootRef}
      className={`vs-particle-morph ${className}`}
      data-word={wordProp}
      data-count={String(count)}
      {...(enableWheel ? { "data-wheel": "" } : {})}
      tabIndex={0}
      role="img"
      aria-label="A particle cloud printed like ink that morphs between forms. Click to change form."
    />
  );
}
