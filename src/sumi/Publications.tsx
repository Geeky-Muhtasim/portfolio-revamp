"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { papers } from "@/config/sumi";
import type { PubView } from "./data";

/** Publications with type filters, an inline abstract and a one-tap citation. */
export function Publications({ pubs }: { pubs: PubView[] }) {
  const types = useMemo(() => [...new Set(pubs.map((p) => p.type))], [pubs]);
  const [filter, setFilter] = useState<string>(papers.all);
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const shown = filter === papers.all ? pubs : pubs.filter((p) => p.type === filter);

  /* A new filter lays the list out again with a short ink stagger instead of a jump. */
  const list = useRef<HTMLOListElement>(null);
  const firstFilter = useRef(true);
  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    if (!document.documentElement.classList.contains("m-on") || !list.current) return;
    const items = list.current.querySelectorAll(".pub");
    gsap.fromTo(items, { y: 14, autoAlpha: 0, "--line": 0 }, { y: 0, autoAlpha: 1, "--line": 1, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "transform" });
  }, [filter]);

  const copy = async (p: PubView) => {
    try {
      await navigator.clipboard.writeText(p.cite);
    } catch {
      setOpen(p.id);
    }
    setCopied(p.id);
    window.setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 1600);
  };

  return (
    <>
      <div className="filters" role="group" aria-label="Filter publications by type">
        {[papers.all, ...types].map((t) => (
          <button key={t} type="button" className="chip" aria-pressed={filter === t} onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>
      <ol ref={list} className="pubs" style={{ listStyle: "none", margin: "24px 0 0", padding: 0 }}>
        {shown.map((p) => {
          const isOpen = open === p.id;
          return (
            <li key={p.id} id={p.id} className="pub">
              <span className="year">{p.year}</span>
              <div>
                <h3>{p.title}</h3>
                <div className="by">
                  <span className="type">{p.type}</span>
                  {p.authors.map((a, i) => (
                    <span key={a.name}>
                      {a.self ? <b>{a.name}</b> : a.name}
                      {i < p.authors.length - 1 ? ", " : ""}
                    </span>
                  ))}
                  {" · "}
                  <span className="venue">{p.venue}</span>
                  {p.citations ? ` · ${papers.citedBy} ${p.citations}` : null}
                </div>
                {isOpen && (
                  <div className="pub-more" style={{ animation: "ink-in 0.6s var(--sumi-ease-cut) both" }}>
                    {p.abstract && <div>{p.abstract}</div>}
                    {(p.contribution || p.impact) && (
                      <dl>
                        {p.contribution && (
                          <>
                            <dt>{papers.myPart}</dt>
                            <dd>{p.contribution}</dd>
                          </>
                        )}
                        {p.impact && (
                          <>
                            <dt>{papers.impact}</dt>
                            <dd>{p.impact}</dd>
                          </>
                        )}
                      </dl>
                    )}
                    <p style={{ margin: "12px 0 0", fontSize: 14 }}>{p.cite}</p>
                    {p.links.length > 0 && (
                      <div className="links">
                        {p.links.map((l) => (
                          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                            {l.label} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="pub-actions">
                <button type="button" className="chip" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.id)}>
                  {isOpen ? papers.close : papers.abstract}
                </button>
                <button type="button" className="chip" onClick={() => copy(p)} aria-live="polite">
                  {copied === p.id ? `${papers.copied} ✓` : papers.cite}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
