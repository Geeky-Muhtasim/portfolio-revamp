"use client";

import { useEffect, useRef } from "react";

/**
 * Sumi ink that follows the pointer across the hero and dries away on its
 * own. Off for touch screens and for visitors who prefer reduced motion.
 */
export function InkTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const drops: Array<{ x: number; y: number; r: number }> = [];
    let last: { x: number; y: number } | null = null;
    let raf = 0;
    let running = false;

    const size = () => {
      canvas.width = host.offsetWidth * dpr;
      canvas.height = host.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const ink = () => getComputedStyle(document.documentElement).getPropertyValue("--sumi-fg").trim() || "#1c1814";

    const frame = () => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = ink();
      ctx.globalAlpha = 0.16;
      for (const d of drops.splice(0)) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      const p = { x: e.clientX - box.left, y: e.clientY - box.top };
      const from = last ?? p;
      const dist = Math.hypot(p.x - from.x, p.y - from.y);
      const steps = Math.min(14, Math.max(1, Math.ceil(dist / 4)));
      // Fast strokes thin out, slow ones pool: like a brush.
      const r = Math.max(1.2, 6 - dist / 12);
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        drops.push({ x: from.x + (p.x - from.x) * t, y: from.y + (p.y - from.y) * t, r });
      }
      last = p;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    const onLeave = () => {
      last = null;
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", size);
    };
  }, []);

  return <canvas ref={ref} className="hero-ink" aria-hidden="true" />;
}
