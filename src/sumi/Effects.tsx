"use client";

import { useEffect } from "react";

/**
 * Page-wide motion with no markup of its own: sections rise in as they
 * arrive ([data-reveal]) and numbers count up once ([data-count]). Without
 * JavaScript everything is simply visible, since the hidden start state
 * only applies under html.js.
 */
export function Effects() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          reveal.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));

    const count = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          count.unobserve(el);
          const target = Number(el.dataset.count);
          const decimals = (el.dataset.count?.split(".")[1] ?? "").length;
          if (reduce || !Number.isFinite(target)) continue;
          const start = performance.now();
          const dur = 1200;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = (target * eased).toFixed(decimals);
            if (t < 1) requestAnimationFrame(tick);
          };
          el.textContent = (0).toFixed(decimals);
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 },
    );
    document.querySelectorAll("[data-count]").forEach((el) => count.observe(el));

    return () => {
      reveal.disconnect();
      count.disconnect();
    };
  }, []);

  return null;
}
