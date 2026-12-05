import Image from "next/image";
import { contact, cv, hero, path, sections, statLabels, ui } from "@/config/sumi";
import type { Portfolio } from "@/content/schema";
import { ContactActions } from "./Contact";
import { pathViews, pubViews, splitName, workViews } from "./data";
import { Effects } from "./Effects";
import { Header } from "./Header";
import { InkTrail } from "./InkTrail";
import { Loader } from "./Loader";
import { Publications } from "./Publications";
import { SwordBuddy } from "./SwordBuddy";
import { Work } from "./Work";

const heading = (id: (typeof sections)[number]["id"]) => sections.find((s) => s.id === id)!;

function SectionTitle({ id, aside }: { id: (typeof sections)[number]["id"]; aside?: React.ReactNode }) {
  const s = heading(id);
  return (
    <div className="section-head" data-reveal>
      <div className="section-title">
        <span className="brush" aria-hidden="true">
          {s.kanji}
        </span>
        <h2>
          <span className="mask">
            <span>{s.heading}</span>
          </span>
        </h2>
      </div>
      {aside}
      <span className="head-rule" aria-hidden="true" />
    </div>
  );
}

/** The Sumi home page: ink on washi, every fact from portfolio.md. */
export function SumiHome({ portfolio }: { portfolio: Portfolio }) {
  const { profile, scholar } = portfolio;
  const [first, last] = splitName(profile.name, profile.nickname);
  const pubs = pubViews(portfolio);
  const { featured, rest } = workViews(portfolio);
  const steps = pathViews(portfolio);
  const socials = [
    profile.socials.scholar && { label: "Google Scholar", href: profile.socials.scholar },
    profile.socials.github && { label: "GitHub", href: profile.socials.github },
    profile.socials.linkedin && { label: "LinkedIn", href: profile.socials.linkedin },
  ].filter((x): x is { label: string; href: string } => Boolean(x));
  /** Research identities, linked with rel="me" so search engines can tie them to this site. */
  const identities = [
    profile.socials.orcid && { label: "ORCID", href: profile.socials.orcid },
    profile.socials.acl && { label: "ACL Anthology", href: profile.socials.acl },
    profile.socials.dblp && { label: "DBLP", href: profile.socials.dblp },
    profile.socials.huggingface && { label: "Hugging Face", href: profile.socials.huggingface },
  ].filter((x): x is { label: string; href: string } => Boolean(x));
  const stats = [
    { value: profile.stats.publications, label: statLabels.publications },
    { value: scholar.citations, label: statLabels.citations },
    { value: scholar.hIndex, label: statLabels.hIndex },
    { value: profile.stats.yearsResearch, label: statLabels.yearsResearch },
    { value: profile.stats.yearsIndustry, label: statLabels.yearsIndustry },
    { value: profile.stats.officialProjects, label: statLabels.officialProjects },
  ];
  const ticker = portfolio.researchInterests.map((r) => r.title);

  return (
    <div className="sumi">
      <Loader latin={profile.name} />
      <svg className="sumi-grain" aria-hidden="true">
        <filter id="washi">
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.035" numOctaves={2} seed={4} />
          <feColorMatrix values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .3  0 0 0 .22 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#washi)" />
      </svg>
      <a className="sumi-skip" href="#main">
        {ui.skip}
      </a>
      <Header />

      <main id="main">
        <section id="top" className="hero">
          <InkTrail />
          <div className="sumi-wrap">
            <div className="hero-top">
              <div className="hero-name">
                <h1>
                  <span className="hero-first">{first} </span>
                  <span className="hero-last">
                    <span className="hero-chars">
                      {[...last].map((c, i) => (
                        <span className="ch" key={i}>
                          {c}
                        </span>
                      ))}
                    </span>
                    <span className="dot" aria-hidden="true" />
                  </span>
                </h1>
                <svg className="brush-line" viewBox="0 0 900 40" preserveAspectRatio="none" aria-hidden="true">
                  <path className="draw" d="M6 26 C200 10 420 8 640 14 C740 17 820 16 894 10" strokeWidth="7" fill="none" strokeLinecap="round" />
                </svg>
                <p className="hero-title">
                  {profile.title} <span>· {profile.location}</span>
                </p>
              </div>
              <figure className="enso" role="img" aria-label={hero.ensoLabel} style={{ margin: 0 }}>
                <div className="enso-photo">
                  <Image src="/muhtasim-ibteda-shochcho.jpg" alt={`${profile.name}, ${profile.title} in ${profile.location}`} width={400} height={400} priority />
                </div>
                <svg viewBox="0 0 400 400" aria-hidden="true">
                  <defs>
                    <filter id="brush">
                      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={8} result="t" />
                      <feDisplacementMap in="SourceGraphic" in2="t" scale="7" />
                    </filter>
                  </defs>
                  <g filter="url(#brush)" fill="none" strokeLinecap="round">
                    <path className="draw enso-ring" d="M290 93 A140 140 0 1 0 332 152" strokeWidth="20" />
                  </g>
                </svg>
                <span className="seal stamp-in" aria-hidden="true">
                  {ui.wayGlyph}
                </span>
                <span className="enso-phrase" aria-hidden="true">
                  {hero.verticalPhrase}
                </span>
              </figure>
            </div>

            <dl className="meta">
              <div>
                <dt>{hero.nowLabel}</dt>
                <dd>{hero.now}</dd>
              </div>
              <div>
                <dt>{hero.researchLabel}</dt>
                <dd>{hero.research}</dd>
              </div>
              <div>
                <dt>Open to</dt>
                <dd className="status">{hero.openTo}</dd>
              </div>
              <div className="links">
                <a className="chip chip-ink" href={cv.href} target="_blank" rel="noopener">
                  {cv.label} ↓
                </a>
                {socials.map((s) => (
                  <a key={s.href} className="chip" href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label} ↗
                  </a>
                ))}
              </div>
            </dl>

            <p className="statement" data-reveal>
              <span className="brush" aria-hidden="true">
                「
              </span>
              {hero.statement}
              <span className="brush" aria-hidden="true">
                」
              </span>
            </p>
          </div>

          <div className="ticker" aria-label={`Research interests: ${ticker.join(", ")}`}>
            <div className="ticker-track" aria-hidden="true">
              {[...ticker, ...ticker].map((t, i) => (
                <span key={`${t}-${i}`}>
                  {t}
                  <i />
                </span>
              ))}
            </div>
          </div>
        </section>

        <div className="sumi-wrap">
          <section id="research" className="section">
            <SectionTitle id="research" />
            <div className="stats" data-reveal>
              {stats.map((s) => (
                <div className="stat" key={s.label}>
                  <b data-count={s.value}>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
            <div className="cards">
              {portfolio.researchInterests.map((r, i) => (
                <article className="card" key={r.title}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="papers" className="section">
            <SectionTitle
              id="papers"
              aside={
                <p>
                  {scholar.citations} citations · h-index {scholar.hIndex} · i10-index {scholar.i10Index}
                  {profile.socials.scholar && (
                    <>
                      {" · "}
                      <a href={profile.socials.scholar} target="_blank" rel="noopener noreferrer">
                        Google Scholar ↗
                      </a>
                    </>
                  )}
                </p>
              }
            />
            <div>
              <Publications pubs={pubs} />
            </div>
          </section>

          <section id="work" className="section">
            <SectionTitle id="work" />
            <div>
              <Work featured={featured} rest={rest} />
            </div>
          </section>

          <section id="path" className="section">
            <SectionTitle id="path" />
            <div className="path">
              <ol className="timeline">
                {steps.map((s) => (
                  <li key={s.id}>
                    <span className="node" aria-hidden="true" />
                    <div className="when">
                      {s.period}
                      <span className="kind">{s.kind}</span>
                    </div>
                    <h3>{s.title}</h3>
                    <div className="where">{s.where}</div>
                  </li>
                ))}
              </ol>
              {portfolio.awards.length > 0 && (
                <div className="recognition" data-reveal>
                  <h3>{path.recognition}</h3>
                  <ul>
                    {portfolio.awards.map((a) => (
                      <li key={a.title}>
                        {a.title}
                        {(a.description || a.organization || a.year) && (
                          <span>{[a.description, a.organization, a.year].filter(Boolean).join(" · ")}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          <section id="contact" className="contact">
            <span className="brush big" aria-hidden="true">
              {heading("contact").kanji}
            </span>
            <h2>
              {heading("contact")
                .heading.split(" ")
                .map((w, i) => (
                  <span key={i}>
                    {i > 0 && " "}
                    <span className="mask">
                      <span>{w}</span>
                    </span>
                  </span>
                ))}
            </h2>
            <p>{contact.line}</p>
            <ContactActions email={profile.email} />
            <a className="chip" href={cv.href} target="_blank" rel="noopener">
              {cv.label} ↓
            </a>
            <div className="socials">
              {[...socials, ...identities].map((s) => (
                <a key={s.href} className="chip" href={s.href} target="_blank" rel="me noopener noreferrer">
                  {s.label} ↗
                </a>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="sumi-footer">
        <div className="sumi-wrap">
          <span>
            © {new Date().getFullYear()} {profile.name} · {profile.location.split(",")[0]}
            {profile.lastUpdated && ` · ${contact.updated} ${profile.lastUpdated}`}
          </span>
          <nav aria-label="Footer">
            <a href="/plain">{contact.plain}</a>
            <a href="#top">{contact.top} ↑</a>
          </nav>
        </div>
      </footer>

      <SwordBuddy />
      <Effects />
    </div>
  );
}
