"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { buddy, kage, type SectionId } from "@/config/sumi";
import { SECTION_EVENT, isBuddyOn, subscribeBuddy } from "./events";
import { Kage } from "./Kage";

/** The katana hangs from just below and right of the pointer, blade pointing down-right. */
const HANG = { x: 12, y: 16 };
const REST_ANGLE = 48;
const HOLD_MS = 420;
const IDLE_MS = 6000;
const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='button']";

type Act = "" | "slash" | "spin" | "charge" | "cross" | "bow" | "rest";
interface Mark {
  id: number;
  x: number;
  y: number;
  r: number;
  big: boolean;
}

/** Not a touch screen, and motion is welcome. The buddy still waits for a real mouse to move before it appears. */
const FOLLOW_QUERY = "not all and (pointer: coarse)";
function canFollow() {
  return window.matchMedia(FOLLOW_QUERY).matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function subscribeMedia(onChange: () => void) {
  const mq = window.matchMedia(FOLLOW_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Where a mouse is, Kage's katana follows it like a companion: it trails a
 * little behind, leans into the motion, cuts where you click, spins on a
 * double click, charges while the button is held, bows to links and
 * buttons, and rests when you stop. Touch screens and reduced motion get
 * the quiet corner Kage instead.
 */
export function SwordBuddy() {
  const follow = useSyncExternalStore(subscribeMedia, canFollow, () => false);
  const on = useSyncExternalStore(subscribeBuddy, isBuddyOn, () => true);
  if (!follow) return <Kage />;
  if (!on) return null;
  return <Buddy />;
}

function Buddy() {
  const wrap = useRef<HTMLDivElement>(null);
  const sword = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [say, setSay] = useState<string>(buddy.hello);

  useEffect(() => {
    const el = wrap.current;
    const blade = sword.current;
    if (!el || !blade) return;

    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let lean = 0;
    let seen = false;
    let raf = 0;
    let idle = 0;
    let hold = 0;
    let charged = false;
    let combo = 0;
    let comboTimer = 0;
    let sayTimer = 0;
    let markId = 0;

    const speak = (text: string, ms = 2600) => {
      setSay(text);
      window.clearTimeout(sayTimer);
      sayTimer = window.setTimeout(() => setSay(""), ms);
    };
    speak(buddy.hello, 4200);

    /** Restart a CSS action even when it is the same one twice in a row. */
    const act = (name: Act) => {
      blade.dataset.act = "";
      void blade.offsetWidth;
      blade.dataset.act = name;
    };

    const cut = (x: number, y: number, big: boolean) => {
      const base = Math.random() * 50 - 35;
      const add = (r: number) => {
        const id = ++markId;
        setMarks((m) => [...m.slice(-8), { id, x, y, r, big }]);
        window.setTimeout(() => setMarks((m) => m.filter((k) => k.id !== id)), 1100);
      };
      add(base);
      if (big) add(base + 90);
    };

    const wake = () => {
      window.clearTimeout(idle);
      if (blade.dataset.act === "rest") blade.dataset.act = "";
      idle = window.setTimeout(() => {
        act("rest");
        speak(buddy.rest, 3000);
      }, IDLE_MS);
    };

    const frame = () => {
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      pos.x += dx * 0.2;
      pos.y += dy * 0.2;
      // Lean against the direction of travel, like something carried.
      const want = Math.max(-32, Math.min(32, -dx * 0.9));
      lean += (want - lean) * 0.15;
      el.style.transform = `translate3d(${pos.x + HANG.x}px, ${pos.y + HANG.y}px, 0)`;
      el.style.setProperty("--lean", `${REST_ANGLE + lean}deg`);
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
      }
      wake();
    };
    const onLeave = () => {
      el.dataset.seen = "false";
      seen = false;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      charged = false;
      window.clearTimeout(hold);
      if ((e.target as Element).closest?.(INTERACTIVE)) return;
      hold = window.setTimeout(() => {
        charged = true;
        act("charge");
        speak(buddy.charged, 1600);
      }, HOLD_MS);
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      window.clearTimeout(hold);
      wake();
      if ((e.target as Element).closest?.(INTERACTIVE)) {
        act("bow");
        return;
      }
      if (charged) {
        charged = false;
        act("cross");
        cut(e.clientX, e.clientY, true);
        speak(buddy.cross, 1600);
        return;
      }
      act("slash");
      cut(e.clientX, e.clientY, false);
      combo += 1;
      window.clearTimeout(comboTimer);
      comboTimer = window.setTimeout(() => (combo = 0), 900);
      const line = combo === 2 ? buddy.combo[0] : combo === 3 ? buddy.combo[1] : combo === 5 ? buddy.combo[2] : combo === 10 ? buddy.combo[3] : null;
      if (line) speak(line, 1800);
    };

    const onDouble = (e: MouseEvent) => {
      if ((e.target as Element).closest?.(INTERACTIVE)) return;
      act("spin");
      speak(buddy.spin, 1400);
    };

    const onSection = (e: Event) => {
      const id = (e as CustomEvent<SectionId | "top">).detail;
      if (id !== "top") speak(kage.bySection[id], 3600);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("dblclick", onDouble);
    window.addEventListener(SECTION_EVENT, onSection);
    return () => {
      cancelAnimationFrame(raf);
      [idle, hold, comboTimer, sayTimer].forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("dblclick", onDouble);
      window.removeEventListener(SECTION_EVENT, onSection);
    };
  }, []);

  return (
    <>
      <div className="buddy-marks" aria-hidden="true">
        {marks.map((m) => (
          <svg
            key={m.id}
            className={m.big ? "mark big" : "mark"}
            viewBox="0 0 160 24"
            style={{ left: m.x, top: m.y, ["--r" as string]: `${m.r}deg` }}
          >
            <path d="M2 14 C40 8 100 5 158 6 L156 10 C100 12 40 15 4 19 Z" />
          </svg>
        ))}
      </div>
      <div className="buddy" ref={wrap} data-seen="false" aria-hidden="true">
        <div className="buddy-sword" ref={sword}>
          <svg viewBox="0 0 240 24">
            <path d="M74 10.5 Q160 7 238 9 L234 12.5 Q158 12.6 74 14 Z" fill="var(--sumi-steel-blade)" stroke="#5f6668" strokeWidth=".8" />
            <path d="M80 12 Q120 10.8 150 11.6 T230 10.6" stroke="#8e979a" strokeWidth=".7" fill="none" />
            <rect x="68" y="8.5" width="6" height="7" rx="1" fill="var(--sumi-gold)" />
            <ellipse cx="65" cy="12" rx="3" ry="8" fill="#16120f" stroke="var(--sumi-gold)" strokeWidth=".8" />
            <rect x="16" y="9" width="46" height="6" rx="2.5" fill="#16120f" stroke="var(--sumi-gold)" strokeWidth=".4" />
            <path d="M19 9 L23 15 L27 9 L31 15 L35 9 L39 15 L43 9 L47 15 L51 9 L55 15 L59 9" stroke="#b3262b" strokeWidth="1" fill="none" />
            <rect x="12" y="8.5" width="5" height="7" rx="1.5" fill="var(--sumi-gold)" />
            <path d="M40 15 C38 22 28 23 24 19" stroke="#b3262b" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        {say && (
          <div className="buddy-say" key={say}>
            <b>
              {kage.name}
              <span className="brush">{kage.glyph}</span>
            </b>
            {say}
          </div>
        )}
      </div>
    </>
  );
}
