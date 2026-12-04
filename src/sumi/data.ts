import { roadStations, shortOrg, venueShort } from "@/content/derive";
import type { Portfolio, Project, Publication } from "@/content/schema";

/*
 * Views of portfolio.md for the Sumi home page. Nothing here adds a fact:
 * every value is read or regrouped from the content file, and the shapes
 * are plain data so they can be handed to client components.
 */

export interface PubView {
  id: string;
  year: number;
  type: Publication["type"];
  title: string;
  authors: Array<{ name: string; self: boolean }>;
  venue: string;
  venueFull: string;
  citations?: number;
  abstract?: string;
  contribution?: string;
  impact?: string;
  links: Array<{ label: string; href: string }>;
  cite: string;
}

const LINK_LABELS: Record<string, string> = {
  publisher: "Publisher",
  pdf: "PDF",
  arxiv: "arXiv",
  code: "Code",
  dataset: "Dataset",
  github: "GitHub",
};

/** "Muhtasim Ibteda Shochcho" -> "M. I. Shochcho". */
export function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const last = parts.pop() ?? name;
  return [...parts.map((p) => `${p[0]!.toUpperCase()}.`), last].join(" ");
}

/** A plain reference: authors, title, venue, year. */
export function citation(pub: Publication): string {
  const names = pub.authors.map((a) => initials(a.name));
  const authors = names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}` : names.join(" and ");
  const title = pub.title.replace(/^Thesis:\s*/, "");
  return `${authors}. ${pub.year}. ${title}. ${pub.venue}.`;
}

export function pubViews(p: Portfolio): PubView[] {
  return [...p.publications]
    .sort((a, b) => b.year - a.year)
    .map((pub) => ({
      id: pub.id,
      year: pub.year,
      type: pub.type,
      title: pub.title.replace(/^Thesis:\s*/, ""),
      authors: pub.authors.map((a) => ({ name: a.name, self: a.isSelf })),
      venue: venueShort(pub.venue),
      venueFull: pub.venue,
      citations: pub.citations,
      abstract: pub.abstract,
      contribution: pub.contribution,
      impact: pub.impact,
      links: Object.entries(pub.links)
        .filter(([, href]) => Boolean(href))
        .map(([key, href]) => ({ label: LINK_LABELS[key] ?? key, href })),
      cite: citation(pub),
    }));
}

export interface WorkView {
  id: string;
  title: string;
  category: string;
  status: string;
  role: string;
  period: string;
  description: string;
  highlights: string[];
  /** Named parts of the system, such as Prohori's NETSCOPE or GRC's audit module. */
  modules: Array<{ name: string; description: string }>;
  impact?: string;
  stack: string[];
  links: Array<{ label: string; href: string }>;
  atWork: boolean;
}

function workView(x: Project, atWork: boolean): WorkView {
  return {
    id: x.id,
    title: x.title.split(":")[0]!.trim(),
    category: x.category,
    status: x.status,
    role: x.role,
    period: x.period.raw,
    description: x.description,
    highlights: x.highlights,
    modules: x.modules,
    impact: x.impact,
    stack: x.techStack,
    links: Object.entries(x.links)
      .filter(([, href]) => Boolean(href))
      .map(([key, href]) => ({ label: LINK_LABELS[key] ?? key, href })),
    atWork,
  };
}

/** Featured projects first, from work and from research and personal builds. */
export function workViews(p: Portfolio): { featured: WorkView[]; rest: WorkView[] } {
  const all = [...p.officialProjects.map((x) => workView(x, true)), ...p.personalProjects.map((x) => workView(x, false))];
  const featuredIds = new Set([...p.officialProjects, ...p.personalProjects].filter((x) => x.featured).map((x) => x.id));
  return { featured: all.filter((w) => featuredIds.has(w.id)), rest: all.filter((w) => !featuredIds.has(w.id)) };
}

export interface PathView {
  id: string;
  period: string;
  title: string;
  where: string;
  kind: string;
}

const KIND: Record<string, string> = { study: "Study", research: "Research", industry: "Industry", volunteer: "Volunteer" };

/** Education and experience, newest first. */
export function pathViews(p: Portfolio): PathView[] {
  return roadStations(p)
    .slice()
    .reverse()
    .map((s) => ({ id: s.id, period: s.period.replace(/\s*[–-]\s*/, " to "), title: s.title, where: s.name, kind: KIND[s.line] ?? s.line }));
}

/** The current full-time role and research home, for the hero's meta line. */
export function currentRoles(p: Portfolio): string[] {
  return p.experience
    .filter((e) => e.period.end === "present" && (e.type === "Full-time" || e.type === "Research"))
    .map((e) => `${e.title.split(",")[0]!.replace(/\s*\(.*\)/, "")}, ${shortOrg(e.organization)}`);
}

/** "Muhtasim Ibteda Shochcho" with nickname "Shochcho" -> ["Muhtasim Ibteda", "Shochcho"]. */
export function splitName(name: string, nickname: string): [string, string] {
  const i = name.lastIndexOf(nickname);
  return i > 0 ? [name.slice(0, i).trim(), nickname] : [name, nickname];
}
