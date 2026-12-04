import { shortOrg } from "./derive";
import type { Experience, Portfolio, Publication } from "./schema";

/*
 * Search metadata, built from portfolio.md like everything else: the page
 * title and description, and the JSON-LD graph that tells search engines
 * who the site is about (a Person on a ProfilePage, their roles, school,
 * profiles and papers). Nothing here is written by hand; missing data is
 * simply left out.
 */

function current(p: Portfolio, type: Experience["type"]): Experience | undefined {
  return p.experience.find((e) => e.type === type && e.period.end === "present");
}

/** Siteroot URL with a trailing slash, the one canonical form of the home page. */
export function siteUrl(p: Portfolio, path = "/"): string {
  return new URL(path, p.profile.website).href;
}

/** The country, last part of "City, Country". */
export function countryOf(p: Portfolio): string | undefined {
  return p.profile.location.split(",").map((s) => s.trim()).at(-1);
}

/** Name first, then role and country: what people search for. "Muhtasim Ibteda Shochcho | AI Engineer & NLP Researcher, Bangladesh". */
export function seoTitle(p: Portfolio): string {
  const c = countryOf(p);
  return `${p.profile.name} | ${p.profile.title}${c ? `, ${c}` : ""}`;
}

/** "AI Engineer & NLP Researcher" -> "AI engineer and NLP researcher": acronyms kept, the rest in sentence case. */
export function roleInSentence(title: string): string {
  return title
    .replace(/\s*&\s*/g, " and ")
    .split(" ")
    .map((w) => (/^[A-Z0-9]{2,}$/.test(w) ? w : w.toLowerCase()))
    .join(" ");
}

/** The roles in the title, one per occupation: "AI Engineer & NLP Researcher" -> ["AI Engineer", "NLP Researcher"]. */
export function occupations(p: Portfolio): string[] {
  return p.profile.title.split(/\s*&\s*/).map((s) => s.trim()).filter(Boolean);
}

/** Every name this person is published or known under, for search engines to merge. */
export function alternateNames(p: Portfolio): string[] {
  const { name, nickname, shortName } = p.profile;
  const parts = name.split(/\s+/);
  const withoutLast = parts.slice(0, -1).join(" ");
  const initials = [...parts.slice(0, -1).map((x) => `${x[0]}.`), parts.at(-1)].join(" ");
  return [...new Set([nickname, shortName, withoutLast, initials])].filter((n) => n && n !== name);
}

/** One sentence under about 175 characters: who, what role, where, and where they work and research. */
export function seoDescription(p: Portfolio): string {
  const job = current(p, "Full-time");
  const lab = current(p, "Research");
  const roles = [job && `building AI and security systems at ${job.organization}`, lab && `researching at ${shortOrg(lab.organization)}`].filter(Boolean);
  const role = roleInSentence(p.profile.title);
  const article = /^[aeiou]/i.test(role) ? "an" : "a";
  let s = `${p.profile.name} is ${article} ${role} in ${p.profile.location}`;
  if (roles.length) s += `, ${roles.join(" and ")}`;
  return `${s}.`;
}

function publicationNode(p: Portfolio, pub: Publication, personId: string) {
  const links = Object.values(pub.links).filter(Boolean);
  const thesis = pub.type === "Undergraduate Thesis";
  return {
    "@type": thesis ? "Thesis" : "ScholarlyArticle",
    "@id": siteUrl(p, `/#${pub.id}`),
    // The type already says "Thesis"; the title need not repeat it.
    name: thesis ? pub.title.replace(/^Thesis:\s*/, "") : pub.title,
    author: pub.authors.map((a) => (a.isSelf ? { "@id": personId } : { "@type": "Person", name: a.name })),
    datePublished: String(pub.year),
    ...(pub.abstract && { abstract: pub.abstract }),
    ...(pub.tags.length && { keywords: pub.tags.join(", ") }),
    publication: { "@type": "PublicationEvent", name: pub.venue },
    ...(links[0] && { url: links[0] }),
    ...(links.length > 1 && { sameAs: links.slice(1) }),
  };
}

/** The JSON-LD graph for the home page: WebSite, ProfilePage, Person, and the Person's papers. */
export function jsonLd(p: Portfolio) {
  const { profile } = p;
  const home = siteUrl(p);
  const personId = `${home}#person`;
  const websiteId = `${home}#website`;
  const job = current(p, "Full-time");
  const lab = current(p, "Research");
  const [locality, country] = profile.location.split(",").map((s) => s.trim());
  const sameAs = Object.values(profile.socials).filter((u): u is string => Boolean(u));

  const person = {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    alternateName: alternateNames(p),
    url: home,
    image: siteUrl(p, "/muhtasim-ibteda-shochcho.jpg"),
    email: `mailto:${profile.email}`,
    jobTitle: profile.title,
    hasOccupation: occupations(p).map((name) => ({
      "@type": "Occupation",
      name,
      ...(countryOf(p) && { occupationLocation: { "@type": "Country", name: countryOf(p) } }),
    })),
    description: seoDescription(p),
    ...(job && { worksFor: { "@type": "Organization", name: job.organization } }),
    ...(lab && { affiliation: { "@type": "ResearchOrganization", name: lab.organization } }),
    alumniOf: p.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
    ...(locality && { address: { "@type": "PostalAddress", addressLocality: locality, ...(country && { addressCountry: country }) } }),
    knowsAbout: [...new Set([...p.researchInterests.map((r) => r.title), ...(p.skills.find((g) => g.title === "AI & Machine Learning")?.items.slice(0, 6) ?? []), "Software Engineering", "Cybersecurity"])],
    sameAs,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: home,
        name: profile.name,
        alternateName: [profile.nickname, new URL(home).hostname.replace(/^www\./, "")],
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${home}#profile`,
        url: home,
        name: seoTitle(p),
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        ...(profile.lastUpdated && { dateModified: profile.lastUpdated }),
        inLanguage: "en",
      },
      person,
      ...p.publications.map((pub) => publicationNode(p, pub, personId)),
    ],
  };
}

/** JSON-LD for a <script> tag: "<" escaped so text can never close the tag early. */
export function jsonLdScript(p: Portfolio): string {
  return JSON.stringify(jsonLd(p)).replace(/</g, "\\u003c");
}
