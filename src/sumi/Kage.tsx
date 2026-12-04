"use client";

import { useEffect, useState } from "react";
import { kage, type SectionId } from "@/config/sumi";
import { SECTION_EVENT } from "./events";

const STORE = "sumi-kage";

/** A tiny katana in the corner with one tip per section. */
export function Kage() {
  const [section, setSection] = useState<SectionId | "top">("top");
  const [extra, setExtra] = useState(-1);
  const [shown, setShown] = useState(false);
  // Kage renders nothing until it arrives, so reading storage here cannot mismatch the server render.
  const [hidden, setHidden] = useState(() => {
    try {
      return typeof window !== "undefined" && sessionStorage.getItem(STORE) === "hidden";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    // Arrive a moment after the ensō is drawn.
    const t = window.setTimeout(() => setShown(true), 2600);
    const onSection = (e: Event) => {
      setSection((e as CustomEvent<SectionId | "top">).detail);
      setExtra(-1);
    };
    window.addEventListener(SECTION_EVENT, onSection);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(SECTION_EVENT, onSection);
    };
  }, []);

  const remember = (value: "hidden" | "open") => {
    try {
      sessionStorage.setItem(STORE, value);
    } catch {
      /* ignore */
    }
  };

  if (!shown) return null;

  const tip = extra >= 0 ? kage.extra[extra % kage.extra.length] : kage.bySection[section];

  const onKage = () => {
    if (hidden) {
      setHidden(false);
      remember("open");
      return;
    }
    setExtra((n) => n + 1);
  };

  return (
    <aside className="kage" aria-label={kage.name}>
      <button type="button" className="kage-btn" onClick={onKage} aria-label={hidden ? kage.open : kage.next}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M12 19 Q26 17.5 38 18.4 L37 21 Q25 20.6 12 21.6 Z" fill="var(--sumi-steel-blade)" />
          <ellipse cx="11" cy="20.3" rx="1.6" ry="4.4" fill="var(--sumi-gold)" />
          <rect x="1" y="18.4" width="9" height="3.8" rx="1.4" fill="#b3262b" />
        </svg>
      </button>
      {!hidden && (
        <div className="kage-bubble" key={tip} role="status">
          <div className="kage-head">
            <b>
              {kage.name}
              <span className="brush">{kage.glyph}</span>
            </b>
            <button
              type="button"
              aria-label={kage.close}
              onClick={() => {
                setHidden(true);
                remember("hidden");
              }}
            >
              ×
            </button>
          </div>
          <div>{tip}</div>
        </div>
      )}
    </aside>
  );
}
