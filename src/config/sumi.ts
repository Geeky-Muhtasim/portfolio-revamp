/*
 * Sumi: the site's own voice and interface words for the ink design.
 * Facts (names, numbers, dates, papers, projects) never live here: they
 * come from content/portfolio.md. Every brush kanji used anywhere must be
 * in src/app/fonts/yuji-subset.txt (a test checks this).
 */

export type SectionId = "research" | "papers" | "work" | "path" | "contact";

/** The numbered sections, in page order. The numerals are brush kanji. */
export const sections: ReadonlyArray<{ id: SectionId; kanji: string; label: string; heading: string }> = [
  { id: "research", kanji: "一", label: "Research", heading: "Research focus" },
  { id: "papers", kanji: "二", label: "Papers", heading: "Publications" },
  { id: "work", kanji: "三", label: "Work", heading: "Selected work" },
  { id: "path", kanji: "四", label: "Path", heading: "The path" },
  { id: "contact", kanji: "五", label: "Contact", heading: "Let's begin a conversation." },
];

export const hero = {
  /** Written between 「 」 under the name. */
  statement:
    "I study how language models understand the people their data leaves out, and I build the AI and security systems a financial institution runs on.",
  openTo: "MSc and PhD positions",
  /** Hero facts. The title and city already sit under the name, so these say what is not said there. */
  nowLabel: "Now",
  now: "Building AI and security systems at Bangladesh Finance PLC",
  researchLabel: "Research",
  research: "Bangla NLP, multilingual vision-language models and reinforcement learning",
  /** The ensō around the portrait: one brush stroke, the path still being walked. */
  ensoLabel: "Portrait inside an ensō, a Zen circle drawn in one brush stroke",
  /** 一期一会: one time, one meeting. */
  verticalPhrase: "一期一会",
} as const;

export const statLabels = {
  publications: "Publications",
  citations: "Citations",
  hIndex: "h-index",
  yearsResearch: "Years in research",
  yearsIndustry: "Years in industry",
  officialProjects: "Systems shipped at work",
} as const;

export const papers = {
  all: "All",
  cite: "Cite",
  copied: "Copied",
  abstract: "Abstract",
  close: "Close",
  myPart: "My part",
  impact: "Impact",
  citedBy: "cited by",
} as const;

export const work = {
  showAll: "Show every project",
  showLess: "Show fewer",
  impact: "Impact",
  stack: "Stack",
  inside: "Inside",
  atWork: "At Bangladesh Finance PLC",
  ownWork: "Research, client and personal",
} as const;

export const path = {
  recognition: "Recognition",
} as const;

/** The CV, a file in public/. Rebuild it when portfolio.md changes. */
export const cv = {
  href: "/Muhtasim-Ibteda-Shochcho-CV.pdf",
  label: "CV (PDF)",
} as const;

export const contact = {
  line: "PhD supervision, research collaborations and engineering roles.",
  send: "Send an email",
  sent: "Sealed. Your mail app is opening.",
  copy: "Copy email",
  copied: "Copied",
  /** 縁: the bond between people. */
  seal: "縁",
  plain: "Plain text version",
  updated: "Updated",
  top: "Back to top",
} as const;

export const ui = {
  skip: "Skip to content",
  night: "Switch to night",
  day: "Switch to day",
  nightGlyph: "夜",
  dayGlyph: "昼",
  logo: "影",
  wayGlyph: "道",
} as const;

/**
 * Kage: a tiny katana that keeps you company. One tip per section, shown
 * as you arrive; tapping Kage cycles through the extra lines.
 */
export const kage = {
  name: "Kage",
  glyph: "影",
  open: "Show Kage",
  next: "Next tip from Kage",
  close: "Hide Kage",
  bySection: {
    top: "I am Kage. Scroll, or pick a section above, and my katana follows you.",
    research: "Six questions I keep returning to. Hover a card to dip it in ink.",
    papers: "Filter by type, open an abstract, or press Cite to copy a reference.",
    work: "Open a row for the story, the stack and what it changed.",
    path: "Hover a seal to stamp it. Newest first.",
    contact: "縁 means the bond between people. Press the button to seal it.",
  } as Record<"top" | SectionId, string>,
  extra: [
    "Night owl? The 夜 button turns the paper to ink.",
    "Move your cursor across the top of the page. The ink dries on its own.",
    "Everything here comes from one content file, and a plain text version is linked at the bottom.",
  ],
} as const;

/**
 * The sword buddy: Kage's katana leaves the corner and floats under the
 * cursor. A click cuts, a double click spins, holding the button charges a
 * cross cut, and links and buttons get a small bow instead of a cut.
 */
export const buddy = {
  toggleOn: "Turn the sword buddy on",
  toggleOff: "Turn the sword buddy off",
  hello: "Kage here. Click to cut, double click to spin, press and hold to draw.",
  combo: ["Two cuts.", "Three in a row. Clean.", "Five. You've done this before.", "Ten. Kage bows."],
  charged: "Charged. Let go.",
  cross: "Cross cut.",
  spin: "Flourish.",
  rest: "Resting. Move to wake me.",
} as const;

export const notFound = {
  line: "Even the best swordsmen get lost.",
  back: "Back to the start",
} as const;
