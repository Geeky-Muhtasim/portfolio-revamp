"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { buddy, kage } from "@/config/sumi";
import { isBuddyOn, subscribeBuddy } from "./events";
import { Kage } from "./Kage";

/*
 * The sword buddy: one ink stroke of a katana that keeps you company.
 *
 * Everything moves through one animation loop so the poses blend instead
 * of snapping: a spring follows the pointer, the blade trails behind the
 * motion and tilts as you scroll, and each action (cut, spin, quick draw)
 * is an angle curve laid over that. It never takes a click from the page:
 * it only reacts to the clicks you make.
 *
 *   move          follows, trailing behind like something carried
 *   click         a short cut where you clicked; three in a row cut red
 *   double click  a full turn
 *   press, hold   a ring fills around the pointer; let go for a quick draw
 *   drag          steps aside while you select text
 *   link, button  turns to point at it
 *   scroll        tilts against the scroll
 *   rest          after a few still seconds it lowers and fades a little
 */

const GRIP = { x: 16, y: 18 };
const REST = 42;
const HOLD_MS = 320;
const CHARGE_MS = 520;
const IDLE_MS = 5000;
const DRAG_PX = 6;
const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='button']";
const HELLO_KEY = "sumi-buddy-hello";

type ActionName = "cut" | "spin" | "draw";
/** Angle offsets (degrees) at points in time (0 to 1) for each action. */
const CURVES: Record<ActionName, { ms: number; keys: Array<[number, number]> }> = {
  cut: { ms: 300, keys: [[0, 0], [0.3, -70], [0.68, 58], [1, 0]] },
  spin: { ms: 620, keys: [[0, 0], [1, 360]] },
  draw: { ms: 440, keys: [[0, -95], [0.42, 88], [1, 0]] },
};

const smooth = (t: number) => t * t * (3 - 2 * t);
function curveAt(keys: Array<[number, number]>, t: number) {
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i]!;
    const [t0, v0] = keys[i - 1]!;
    if (t <= t1) return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0 || 1));
  }
  return keys.at(-1)![1];
}

interface Cut {
  id: number;
  x: number;
  y: number;
  r: number;
  long: boolean;
  red: boolean;
}

const FOLLOW_QUERY = "not all and (pointer: coarse)";
function canFollow() {
  return window.matchMedia(FOLLOW_QUERY).matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function subscribeMedia(onChange: () => void) {
  const mq = window.matchMedia(FOLLOW_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Mouse and trackpad visitors get the buddy; touch screens and reduced motion get the quiet corner Kage. */
export function SwordBuddy() {
  const follow = useSyncExternalStore(subscribeMedia, canFollow, () => false);
  const on = useSyncExternalStore(subscribeBuddy, isBuddyOn, () => true);
  if (!follow) return <Kage />;
  if (!on) return null;
  return <Buddy />;
}

function Buddy() {
  const wrap = useRef<HTMLDivElement>(null);
  const blade = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [hello, setHello] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const sword = blade.current;
    const charge = ring.current;
    if (!el || !sword || !charge) return;

    const target = { x: -200, y: -200 };
    const pos = { x: -200, y: -200 };
    const vel = { x: 0, y: 0 };
    let angle = REST;
    let spinBase = 0;
    let aim: number | null = null;
    let scrollKick = 0;
    let seen = false;
    let action: { name: ActionName; start: number } | null = null;
    let down: { x: number; y: number } | null = null;
    let charging = false;
    let charged = false;
    let dragging = false;
    let streak = 0;
    let lastCut = 0;
    let idleTimer = 0;
    let holdTimer = 0;
    let chargeTimer = 0;
    let helloTimer = 0;
    let cutId = 0;
    let raf = 0;
    let lastScroll = window.scrollY;

    const setMode = (mode: string) => {
      el.dataset.mode = mode;
    };

    const play = (name: ActionName) => {
      action = { name, start: performance.now() };
    };

    const addCut = (x: number, y: number, r: number, long: boolean, red: boolean) => {
      const id = ++cutId;
      setCuts((c) => [...c.slice(-6), { id, x, y, r, long, red }]);
      window.setTimeout(() => setCuts((c) => c.filter((k) => k.id !== id)), 900);
    };

    const wake = () => {
      window.clearTimeout(idleTimer);
      if (el.dataset.mode === "rest") setMode("");
      idleTimer = window.setTimeout(() => setMode("rest"), IDLE_MS);
    };

    const frame = (now: number) => {
      // Spring toward the pointer: a little overshoot, then settle.
      vel.x = (vel.x + (target.x - pos.x) * 0.14) * 0.7;
      vel.y = (vel.y + (target.y - pos.y) * 0.14) * 0.7;
      pos.x += vel.x;
      pos.y += vel.y;

      // The blade trails behind the motion; pointing at a link wins over trailing.
      const trail = Math.max(-38, Math.min(38, -vel.x * 2.2 + vel.y * 0.8));
      const want = aim ?? REST + trail + scrollKick;
      angle += (want - angle) * 0.18;
      scrollKick *= 0.9;

      let offset = 0;
      let lunge = 0;
      if (action) {
        const { ms, keys } = CURVES[action.name];
        const t = (now - action.start) / ms;
        if (t >= 1) {
          action = null;
        } else {
          offset = curveAt(keys, t);
          if (action.name === "draw") lunge = Math.sin(Math.PI * t) * 26;
        }
      } else if (charging) {
        offset = -80 + Math.sin(now / 28) * 1.5;
      }
      spinBase %= 360;

      const a = angle + offset + spinBase;
      const rad = (a * Math.PI) / 180;
      el.style.transform = `translate3d(${pos.x + GRIP.x + Math.cos(rad) * lunge}px, ${pos.y + GRIP.y + Math.sin(rad) * lunge}px, 0)`;
      sword.style.transform = `rotate(${a}deg)`;
      charge.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen) {
        seen = true;
        pos.x = target.x;
        pos.y = target.y;
        el.dataset.seen = "true";
        try {
          if (!sessionStorage.getItem(HELLO_KEY)) {
            sessionStorage.setItem(HELLO_KEY, "1");
            setHello(true);
            helloTimer = window.setTimeout(() => setHello(false), 4200);
          }
        } catch {
          /* no storage: skip the greeting */
        }
      }
      if (down && !dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > DRAG_PX) {
        dragging = true;
        charging = false;
        charged = false;
        window.clearTimeout(holdTimer);
        window.clearTimeout(chargeTimer);
        charge.dataset.state = "";
        setMode("aside");
      }
      wake();
    };

    const onOver = (e: PointerEvent) => {
      const hit = (e.target as Element).closest?.(INTERACTIVE);
      if (!hit) {
        aim = null;
        if (el.dataset.mode === "aim") setMode("");
        return;
      }
      // Point the blade at the middle of what is under the pointer.
      const box = hit.getBoundingClientRect();
      const dx = box.left + box.width / 2 - (target.x + GRIP.x);
      const dy = box.top + box.height / 2 - (target.y + GRIP.y);
      let to = (Math.atan2(dy, dx) * 180) / Math.PI;
      while (to - angle > 180) to -= 360;
      while (angle - to > 180) to += 360;
      aim = to;
      setMode("aim");
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY };
      dragging = false;
      charged = false;
      if ((e.target as Element).closest?.(INTERACTIVE)) return;
      holdTimer = window.setTimeout(() => {
        charging = true;
        charge.dataset.state = "filling";
        chargeTimer = window.setTimeout(() => {
          charged = true;
          charge.dataset.state = "full";
        }, CHARGE_MS);
      }, HOLD_MS);
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      window.clearTimeout(holdTimer);
      window.clearTimeout(chargeTimer);
      const wasDragging = dragging;
      const wasCharging = charging;
      charging = false;
      dragging = false;
      down = null;
      charge.dataset.state = "";
      if (el.dataset.mode === "aside") setMode("");
      wake();
      if (wasDragging || (e.target as Element).closest?.(INTERACTIVE)) return;
      if (charged) {
        charged = false;
        play("draw");
        addCut(e.clientX, e.clientY, angle - 12, true, true);
        return;
      }
      if (wasCharging) return;
      const now = performance.now();
      streak = now - lastCut < 700 ? streak + 1 : 1;
      lastCut = now;
      play("cut");
      addCut(e.clientX, e.clientY, angle + 90 + (Math.random() * 16 - 8), false, streak >= 3);
    };

    const onDouble = (e: MouseEvent) => {
      if ((e.target as Element).closest?.(INTERACTIVE)) return;
      play("spin");
    };

    const onScroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      scrollKick = Math.max(-30, Math.min(30, scrollKick - dy * 0.35));
    };

    const onLeave = () => {
      el.dataset.seen = "false";
      seen = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("dblclick", onDouble);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      [idleTimer, holdTimer, chargeTimer, helloTimer].forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("dblclick", onDouble);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div className="buddy-cuts" aria-hidden="true">
        {cuts.map((c) => (
          <svg
            key={c.id}
            className={`cut${c.long ? " long" : ""}${c.red ? " red" : ""}`}
            viewBox="0 0 100 10"
            preserveAspectRatio="none"
            style={{ left: c.x, top: c.y, ["--r" as string]: `${c.r}deg` }}
          >
            <path d="M0 5 C30 3.4 70 3.2 100 5 C70 6.4 30 6.6 0 5 Z" />
          </svg>
        ))}
      </div>
      <div className="buddy-ring" ref={ring} aria-hidden="true">
        <svg viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="17" />
        </svg>
      </div>
      <div className="buddy" ref={wrap} data-seen="false" aria-hidden="true">
        <div className="buddy-blade" ref={blade}>
          <svg viewBox="0 0 64 8">
            <rect x="0" y="2.6" width="13" height="2.8" rx="1.4" />
            <rect x="13.4" y="0.6" width="1.6" height="6.8" rx="0.8" />
            <path className="steel" d="M16 3.1 L58 3.6 Q62 4 64 4 Q62 4.2 58 4.5 L16 4.9 Z" />
            <circle className="tassel" cx="1.6" cy="4" r="1.3" />
          </svg>
        </div>
        {hello && (
          <div className="buddy-hello">
            <b>
              {kage.name}
              <span className="brush">{kage.glyph}</span>
            </b>
            {buddy.hello}
          </div>
        )}
      </div>
    </>
  );
}
