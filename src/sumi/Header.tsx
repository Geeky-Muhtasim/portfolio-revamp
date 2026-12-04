"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { buddy, sections, ui, type SectionId } from "@/config/sumi";
import { SECTION_EVENT, isBuddyOn, setBuddyOn, subscribeBuddy } from "./events";

const KATANA_W = 132;

function readTheme(): "day" | "night" {
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

/** The theme lives on <html data-theme>, set before paint; watch it there. */
function subscribeTheme(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/**
 * The header: a small seal, the numbered sections, and a katana that slides
 * under whichever section is on screen, leaving a red cut where it lands.
 */
export function Header() {
  const [active, setActive] = useState<SectionId | "top">("top");
  const [x, setX] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "day" as const);
  const buddyOn = useSyncExternalStore(subscribeBuddy, isBuddyOn, () => true);
  const links = useRef<Partial<Record<SectionId, HTMLAnchorElement | null>>>({});
  const navRef = useRef<HTMLElement>(null);

  // Which section is in the middle of the screen.
  useEffect(() => {
    const ids: Array<SectionId | "top"> = ["top", ...sections.map((s) => s.id)];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id as SectionId | "top");
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const place = useCallback(() => {
    const link = active === "top" ? null : links.current[active];
    const width = navRef.current?.offsetWidth ?? 0;
    const w = window.matchMedia("(max-width: 880px)").matches ? 96 : KATANA_W;
    if (!link) {
      setX(0);
      return;
    }
    const center = link.offsetLeft + link.offsetWidth / 2;
    setX(Math.max(0, Math.min(width - w, center - w / 2)));
  }, [active]);

  useLayoutEffect(() => {
    place();
    window.dispatchEvent(new CustomEvent(SECTION_EVENT, { detail: active }));
  }, [active, place]);

  useEffect(() => {
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  const toggleTheme = () => {
    const next = theme === "night" ? "day" : "night";
    if (next === "night") document.documentElement.dataset.theme = "night";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("sumi-theme", next);
    } catch {
      /* private mode: the choice lasts this visit */
    }
  };

  return (
    <header className="sumi-header" data-scrolled={scrolled}>
      <div className="sumi-wrap">
        <a href="#top" className="logo">
          <span className="seal" aria-hidden="true">
            {ui.logo}
          </span>
          <b>Shochcho</b>
        </a>
        <div className="nav-zone">
          <nav aria-label="Sections" className="katana-nav" ref={navRef}>
            <ul>
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    ref={(el) => {
                      links.current[s.id] = el;
                    }}
                    aria-current={active === s.id ? "true" : undefined}
                  >
                    <span className="brush" aria-hidden="true">
                      {s.kanji}
                    </span>
                    <span className="label">{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <span className="katana-rail" aria-hidden="true" />
            <span className="katana" aria-hidden="true" style={{ transform: `translateX(${x}px)` }}>
              <svg viewBox="0 0 240 24">
                <path d="M74 10.5 Q160 7 238 9 L234 12.5 Q158 12.6 74 14 Z" fill="var(--sumi-steel-blade)" stroke="#5f6668" strokeWidth=".8" />
                <path d="M80 12 Q120 10.8 150 11.6 T230 10.6" stroke="#8e979a" strokeWidth=".7" fill="none" />
                <rect x="68" y="8.5" width="6" height="7" rx="1" fill="var(--sumi-gold)" />
                <ellipse cx="65" cy="12" rx="3" ry="8" fill="#16120f" stroke="var(--sumi-gold)" strokeWidth=".8" />
                <rect x="16" y="9" width="46" height="6" rx="2.5" fill="#16120f" />
                <path d="M19 9 L23 15 L27 9 L31 15 L35 9 L39 15 L43 9 L47 15 L51 9 L55 15 L59 9" stroke="#b3262b" strokeWidth="1" fill="none" />
                <rect x="12" y="8.5" width="5" height="7" rx="1.5" fill="var(--sumi-gold)" />
              </svg>
            </span>
            {active !== "top" && (
              <span key={active} className="katana-cut" aria-hidden="true" style={{ transform: `translateX(${x + 16}px)` }}>
                <svg viewBox="0 0 110 20">
                  <path d="M0 12 C30 7 70 5 110 4 L109 7 C70 9 30 11 1 15 Z" fill="var(--sumi-red)" />
                </svg>
              </span>
            )}
          </nav>
          <button
            type="button"
            className="theme-btn buddy-toggle"
            onClick={() => setBuddyOn(!buddyOn)}
            aria-pressed={buddyOn}
            aria-label={buddyOn ? buddy.toggleOff : buddy.toggleOn}
            title={buddyOn ? buddy.toggleOff : buddy.toggleOn}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d="M12 19 Q26 17.5 38 18.4 L37 21 Q25 20.6 12 21.6 Z" fill="currentColor" opacity=".55" />
              <ellipse cx="11" cy="20.3" rx="1.6" ry="4.4" fill="var(--sumi-gold)" />
              <rect x="1" y="18.4" width="9" height="3.8" rx="1.4" fill="#b3262b" />
            </svg>
          </button>
          <button type="button" className="theme-btn" onClick={toggleTheme} aria-label={theme === "night" ? ui.day : ui.night}>
            {theme === "night" ? ui.dayGlyph : ui.nightGlyph}
          </button>
        </div>
      </div>
    </header>
  );
}
