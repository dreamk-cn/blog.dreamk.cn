"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";

const TAU = Math.PI * 2;
const modes = [
  { name: "Torus", note: "环面 / 双周期曲面", equation: "R + r cos(v)" },
  { name: "Knot", note: "三叶结 / 闭合空间曲线", equation: "T(2, 3)" },
  { name: "Wave", note: "波面 / 径向振荡", equation: "z = sin(ρ)" },
] as const;
type Mode = (typeof modes)[number]["name"];
type Point = [number, number, number];

function surface(mode: Mode, u: number, v: number): Point {
  if (mode === "Wave") {
    const x = 170 * (u * 2 - 1);
    const y = 170 * (v * 2 - 1);
    return [x, y, 35 * Math.sin(Math.hypot(x, y) / 25)];
  }
  const a = u * TAU;
  const b = v * TAU;
  if (mode === "Knot") {
    const radius = 111 + 46 * Math.cos(3 * a) + 17 * Math.cos(b);
    return [radius * Math.cos(2 * a), radius * Math.sin(2 * a), 46 * Math.sin(3 * a) + 17 * Math.sin(b)];
  }
  const radius = 110 + 48 * Math.cos(b);
  return [radius * Math.cos(a), radius * Math.sin(a), 48 * Math.sin(b)];
}

function project([x, y, z]: Point) {
  const horizontal = x * 0.94 - y * 0.342;
  const depth = x * 0.342 + y * 0.94;
  const scale = 520 / (520 + depth * 0.69 - z * 0.72);
  return `${(230 + horizontal * scale).toFixed(1)} ${(178 + (depth * 0.72 - z * 0.69) * scale).toFixed(1)}`;
}

function mesh(mode: Mode) {
  const rings = mode === "Knot" ? 36 : 24;
  return Array.from({ length: rings + 12 }, (_, line) => {
    const across = line < rings;
    const segments = mode === "Knot" && !across ? 96 : 48;
    return Array.from({ length: segments + 1 }, (_, step) => {
      const t = step / segments;
      const fixed = across ? line / (rings - Number(mode === "Wave")) : (line - rings) / (mode === "Wave" ? 11 : 12);
      return `${step ? "L" : "M"}${project(surface(mode, across ? fixed : t, across ? t : fixed))}`;
    }).join("");
  });
}

const initialMesh = mesh("Torus");

export function GeometryLab() {
  const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
  const paths = useMemo(() => mode.name === "Torus" ? initialMesh : mesh(mode.name), [mode.name]);
  const stage = useRef<HTMLDivElement>(null);

  function steer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    stage.current?.style.setProperty("--orbit-x", `${-y * 22}deg`);
    stage.current?.style.setProperty("--orbit-y", `${x * 26}deg`);
  }

  function reset() {
    stage.current?.style.removeProperty("--orbit-x");
    stage.current?.style.removeProperty("--orbit-y");
  }

  return (
    <figure className="geometry-lab">
      <div className="geometry-lab__header field-mono">
        <span><span className="geometry-lab__light" /> LIVE / 实时实验</span>
        <span>FIG. 01</span>
      </div>
      <div className="geometry-lab__viewport" onPointerMove={steer} onPointerLeave={reset}>
        <span aria-hidden className="geometry-lab__axis field-mono">Y +</span>
        <span aria-hidden className="geometry-lab__axis geometry-lab__axis--x field-mono">X +</span>
        <div className="geometry-lab__mesh" ref={stage}>
          <div className="geometry-lab__plot" key={mode.name}>
          <svg viewBox="0 0 460 365" role="img" aria-label={`${mode.name}：${mode.note}`}>
            <path d="M56 178H404 M230 36V327" fill="none" stroke="currentColor" opacity=".23" strokeDasharray="3 5" />
            <circle cx="230" cy="178" r="141" fill="none" stroke="currentColor" opacity=".24" strokeDasharray="2 6" />
            <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth=".78">
              {paths.map((path, index) => <path key={index} d={path} opacity={index % 5 === 0 ? 0.95 : 0.53} />)}
            </g>
            <path d="M63 63v-9h9m316 0h9v9m0 233v9h-9m-316 0h-9v-9" fill="none" stroke="currentColor" opacity=".65" />
          </svg>
          </div>
        </div>
      </div>
      <figcaption className="geometry-lab__caption">
        <div role="group" aria-label="几何模型" className="geometry-lab__controls field-mono">
          {modes.map((item) => (
            <button key={item.name} type="button" aria-pressed={mode.name === item.name} onClick={() => setMode(item)}>{item.name}</button>
          ))}
        </div>
        <span className="geometry-lab__equation field-mono" aria-hidden>{mode.equation}</span>
      </figcaption>
      <span className="sr-only" aria-live="polite">{mode.note}</span>
    </figure>
  );
}
