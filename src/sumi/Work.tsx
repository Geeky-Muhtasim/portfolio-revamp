"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { work } from "@/config/sumi";
import type { WorkView } from "./data";

/** Featured projects as rows that open with an ink reveal, then the full list on request. */
export function Work({ featured, rest }: { featured: WorkView[]; rest: WorkView[] }) {
  const [open, setOpen] = useState<string | null>(featured[0]?.id ?? null);
  const [all, setAll] = useState(false);
  const restWork = rest.filter((r) => r.atWork);
  const restOwn = rest.filter((r) => !r.atWork);

  /* An opened project grows to its height instead of snapping open. */
  const firstOpen = useRef(true);
  useEffect(() => {
    if (firstOpen.current) {
      firstOpen.current = false;
      return;
    }
    const body = open ? document.getElementById(`${open}-body`) : null;
    if (!body || !document.documentElement.classList.contains("m-on")) return;
    gsap.fromTo(
      body,
      { height: 0, paddingTop: 0, paddingBottom: 0, autoAlpha: 0, overflow: "hidden" },
      { height: "auto", paddingTop: 4, paddingBottom: 32, autoAlpha: 1, duration: 0.6, ease: "power3.inOut", clearProps: "all" },
    );
  }, [open]);

  return (
    <>
      <ul className="rows" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {featured.map((w, i) => {
          const isOpen = open === w.id;
          return (
            <li key={w.id} className="row">
              <button type="button" className="row-btn" aria-expanded={isOpen} aria-controls={`${w.id}-body`} onClick={() => setOpen(isOpen ? null : w.id)}>
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="t">
                    {w.title}
                    <span className="badge">{w.status}</span>
                  </span>
                  <span className="sub">
                    {w.category} · {w.role} · {w.period}
                  </span>
                </span>
                <span className="arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12h15M13 6l6 6-6 6" />
                  </svg>
                </span>
              </button>
              {isOpen && (
                <div className="row-body" id={`${w.id}-body`}>
                  <div style={{ display: "grid", gap: 16 }}>
                    <p>{w.description}</p>
                    {w.impact && (
                      <div>
                        <h4>{work.impact}</h4>
                        <p style={{ fontSize: 15.5 }}>{w.impact}</p>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
                    {w.highlights.length > 0 && (
                      <ul>
                        {w.highlights.slice(0, 4).map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    )}
                    {w.modules.length > 0 && (
                      <div>
                        <h4>{work.inside}</h4>
                        <ul className="modules">
                          {w.modules.map((m) => (
                            <li key={m.name}>
                              <b>{m.name}</b> {m.description}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {w.stack.length > 0 && (
                      <div>
                        <h4>{work.stack}</h4>
                        <div className="stack">
                          {w.stack.map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {w.links.length > 0 && (
                      <div style={{ display: "flex", gap: 14 }}>
                        {w.links.map((l) => (
                          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                            {l.label} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {rest.length > 0 && (
        <div className="more">
          <button type="button" className="chip" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? work.showLess : `${work.showAll} (${featured.length + rest.length})`}
          </button>
          {all && (
            <div className="more-list">
              {restWork.length > 0 && <h4>{work.atWork}</h4>}
              {restWork.map((r) => (
                <div key={r.id}>
                  <span className="mt">{r.title}</span>
                  <span className="mm">
                    {r.category} · {r.status}
                  </span>
                </div>
              ))}
              {restOwn.length > 0 && <h4>{work.ownWork}</h4>}
              {restOwn.map((r) => (
                <div key={r.id}>
                  <span className="mt">{r.title}</span>
                  <span className="mm">
                    {r.category} · {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
