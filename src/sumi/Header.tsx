"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { buddy, sections, ui, type SectionId } from "@/config/sumi";
import { SECTION_EVENT, isBuddyOn, setBuddyOn, subscribeBuddy } from "./events";

/** Width of the header katana; a little shorter on narrow screens where only the numerals show. */
const KATANA_W = 60;
const KATANA_W_SMALL = 44;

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
 * under whichever section is on screen: the same single ink stroke as the sword buddy.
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
    const w = window.matchMedia("(max-width: 880px)").matches ? KATANA_W_SMALL : KATANA_W;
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
              <svg viewBox="0 0 64 8">
                <rect x="0" y="2.6" width="13" height="2.8" rx="1.4" />
                <rect x="13.4" y="0.6" width="1.6" height="6.8" rx="0.8" />
                <path className="steel" d="M16 3.1 L58 3.6 Q62 4 64 4 Q62 4.2 58 4.5 L16 4.9 Z" />
                <circle className="tassel" cx="1.6" cy="4" r="1.3" />
              </svg>
            </span>
          </nav>
          <button
            type="button"
            className="theme-btn buddy-toggle"
            onClick={() => setBuddyOn(!buddyOn)}
            aria-pressed={buddyOn}
            aria-label={buddyOn ? buddy.toggleOff : buddy.toggleOn}
            title={buddyOn ? buddy.toggleOff : buddy.toggleOn}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {/* The same ink katana as the buddy, laid on the diagonal and centred in the button. */}
              <g transform="rotate(-45 12 12)">
                <rect x="1.5" y="11.1" width="5.4" height="1.8" rx="0.9" fill="currentColor" />
                <rect x="7.2" y="9.6" width="1" height="4.8" rx="0.5" fill="currentColor" />
                <path d="M8.6 11.4 L20.6 11.7 Q22.5 12 22.5 12 Q20.6 12.3 20.6 12.3 L8.6 12.6 Z" fill="currentColor" opacity=".75" />
                <circle cx="2.3" cy="12" r="0.9" fill="var(--sumi-red)" />
              </g>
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
