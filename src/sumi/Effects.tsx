"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { loader } from "@/config/sumi";

gsap.registerPlugin(ScrollTrigger);

/**
 * Page-wide motion, driven by GSAP and ScrollTrigger. It has no markup of its own:
 * it finds the hooks the page already renders (.hero-chars, .mask, [data-reveal],
 * [data-count], the timeline) and gives each section its own entrance, played once.
 *
 * Before this runs, html.js hides the targets briefly, with a CSS fallback that
 * shows them after 2.5 s if the script never arrives. Adding html.m-on hands control
 * to GSAP in the same tick, so nothing flashes. Reduced motion gets html.m-off and
 * a plain, fully visible page.
 */
export function Effects() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("m-off");
      return;
    }
    root.classList.add("m-on");
    const once = (trigger: Element, start = "top 86%") => ({ trigger, start, once: true });

    /* 0. The page loader (Loader.tsx) runs on CSS alone. Here: any input skips it, and the
       hero starts as the paper lifts instead of playing unseen underneath. */
    const paper = document.querySelector<HTMLElement>(".loader");
    const elapsed = performance.now() / 1000;
    const showing = !!paper && getComputedStyle(paper).display !== "none" && elapsed < loader.exit + 1;
    let hero: gsap.core.Timeline | undefined;
    let lifted = false;
    const lift = () => {
      if (lifted) return;
      lifted = true;
      hero?.play();
    };
    const skip = () => {
      if (!paper || lifted) return;
      paper.classList.add("is-skipped");
      lift();
    };
    const inputs = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    const onEnd = (e: AnimationEvent) => {
      if (e.target === paper && (e.animationName === "lw-lift" || e.animationName === "lw-skip")) paper!.classList.add("is-done");
    };
    const onStart = (e: AnimationEvent) => {
      if (e.target === paper && e.animationName === "lw-lift") lift();
    };
    if (showing) {
      // Scrolling, a tap or a key skips the intro, so the page never scrolls unseen beneath it.
      inputs.forEach((t) => window.addEventListener(t, skip, { passive: true, once: true }));
      paper!.addEventListener("animationstart", onStart);
      paper!.addEventListener("animationend", onEnd);
    } else {
      paper?.classList.add("is-done");
      lifted = true;
    }
    // The loader's own exit may already be running by the time this script arrives.
    const late = showing ? window.setTimeout(lift, Math.max(0, (loader.exit - elapsed) * 1000)) : 0;

    const ctx = gsap.context(() => {
      /* 1. Hero, on load (or once the loader lifts) */
      hero = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.1, paused: !lifted });
      hero
        .from(".hero-first", { y: 16, autoAlpha: 0, duration: 0.8 })
        .from(".hero-chars .ch", { yPercent: 115, duration: 1.05, stagger: 0.05, ease: "expo.out" }, 0.25)
        .from(".hero h1 .dot", { scale: 0, rotation: -70, duration: 0.55, ease: "back.out(3)" }, 0.95)
        .fromTo(".brush-line path", { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, 0.75)
        .from(".hero-title", { y: 12, autoAlpha: 0, duration: 0.7 }, 1.05)
        .from(".enso-photo", { scale: 0.92, autoAlpha: 0, duration: 1.2 }, 0.35)
        .fromTo(".enso-ring", { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.9, ease: "power2.inOut" }, 0.3)
        .from(".enso-phrase", { y: -12, autoAlpha: 0, duration: 0.9 }, 1.2)
        .fromTo(
          ".enso .seal",
          { autoAlpha: 0, scale: 1.7, rotation: -18 },
          { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.5, ease: "back.out(2.5)" },
          1.9,
        )
        .from(".meta > div", { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 1.25);

      /* 2. Section titles: the numeral inks in top to bottom, the heading rises, the rule extends */
      gsap.utils.toArray<HTMLElement>(".section-head").forEach((head) => {
        const tl = gsap.timeline({ scrollTrigger: once(head) });
        const kanji = head.querySelector(".section-title .brush");
        if (kanji) tl.fromTo(kanji, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power2.inOut" });
        tl.from(head.querySelectorAll(".mask > span"), { yPercent: 110, duration: 0.95, ease: "expo.out" }, 0.15);
        const rule = head.querySelector(".head-rule");
        if (rule) tl.fromTo(rule, { "--line": 0 }, { "--line": 1, duration: 1.2, ease: "power3.inOut" }, 0.25);
        const aside = head.querySelector(":scope > :not(.section-title):not(.head-rule)");
        if (aside) tl.from(aside, { y: 12, autoAlpha: 0, duration: 0.7 }, 0.45);
      });

      /* Anything else marked [data-reveal] (statement, stats, recognition) rises in */
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 28, autoAlpha: 0, duration: 1, ease: "power3.out", clearProps: "transform,opacity,visibility", scrollTrigger: once(el) });
      });

      /* 3. Research cards, one after another */
      const busy = (els: Element[], on: boolean) => els.forEach((e) => e.classList.toggle("m-busy", on));
      gsap.set(".card", { autoAlpha: 0 });
      ScrollTrigger.batch(".card", {
        start: "top 88%",
        once: true,
        onEnter: (els) => {
          busy(els, true);
          gsap.fromTo(els, { y: 56, rotation: 0.6, autoAlpha: 0 }, {
            y: 0,
            rotation: 0,
            autoAlpha: 1,
            duration: 1,
            stagger: 0.11,
            ease: "power3.out",
            clearProps: "transform,opacity,visibility",
            onComplete: () => busy(els, false),
          });
        },
      });

      /* 7. Stats count up as they arrive */
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        if (!Number.isFinite(target)) return;
        const decimals = (el.dataset.count?.split(".")[1] ?? "").length;
        const n = { v: 0 };
        el.textContent = (0).toFixed(decimals);
        gsap.to(n, {
          v: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: once(el, "top 90%"),
          onUpdate: () => {
            el.textContent = n.v.toFixed(decimals);
          },
        });
      });

      /* 4 and 5. Publications and work rows: slide in while their rule draws */
      const lines = (selector: string, from: gsap.TweenVars, to: gsap.TweenVars) => {
        gsap.set(selector, { autoAlpha: 0, "--line": 0 });
        ScrollTrigger.batch(selector, {
          start: "top 90%",
          once: true,
          onEnter: (els) => {
            gsap.fromTo(els, { ...from, autoAlpha: 0 }, { ...to, autoAlpha: 1, duration: 0.85, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity,visibility" });
            gsap.fromTo(els, { "--line": 0 }, { "--line": 1, duration: 1.1, stagger: 0.09, ease: "power3.inOut" });
          },
        });
      };
      lines(".pubs .pub", { x: -28 }, { x: 0 });
      lines(".rows .row", { y: 26 }, { y: 0 });

      /* 6. Path: the line grows with the scroll; each stage stamps in as the tip reaches it */
      const timeline = document.querySelector(".timeline");
      if (timeline) {
        gsap.fromTo(
          timeline,
          { "--grow": 0 },
          { "--grow": 1, ease: "none", scrollTrigger: { trigger: timeline, start: "top 72%", end: "bottom 72%", scrub: 0.6 } },
        );
        gsap.utils.toArray<HTMLElement>(".timeline li").forEach((li) => {
          const node = li.querySelector(".node");
          const tl = gsap.timeline({ scrollTrigger: once(li, "top 72%") });
          if (node) {
            tl.add(() => node.classList.add("m-busy"));
            tl.fromTo(node, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.6)", clearProps: "transform" });
            tl.add(() => node.classList.remove("m-busy"));
          }
          tl.from(li.querySelectorAll(":scope > :not(.node)"), { x: 18, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: "power3.out" }, 0.05);
        });
      }

      /* 8. Contact: the line writes in word by word */
      const contact = document.querySelector(".contact");
      if (contact) {
        const tl = gsap.timeline({ scrollTrigger: once(contact, "top 78%") });
        const kanji = contact.querySelector(".brush.big");
        if (kanji) tl.fromTo(kanji, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power2.inOut" });
        tl.from(contact.querySelectorAll("h2 .mask > span"), { yPercent: 110, duration: 1, stagger: 0.07, ease: "expo.out" }, 0.2);
        tl.from(contact.querySelectorAll(":scope > :not(.brush):not(h2)"), { y: 18, autoAlpha: 0, duration: 0.75, stagger: 0.08, ease: "power3.out" }, 0.6);
      }
    });

    /* Opening a project, an abstract or the full list moves everything below it */
    let raf = 0;
    const main = document.getElementById("main");
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    if (main) ro.observe(main);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      window.clearTimeout(late);
      inputs.forEach((t) => window.removeEventListener(t, skip));
      paper?.removeEventListener("animationstart", onStart);
      paper?.removeEventListener("animationend", onEnd);
      ro.disconnect();
      cancelAnimationFrame(raf);
      ctx.revert();
      root.classList.remove("m-on");
    };
  }, []);

  return null;
}
