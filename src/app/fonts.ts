import localFont from "next/font/local";

/*
 * Every font is served from this site's own origin and committed under
 * src/app/fonts/: no third-party requests at build time or runtime. All of
 * them are SIL Open Font License families (texts beside the files).
 *
 * Shippori Mincho B1 (the name, headings and paper titles) and Zen Kaku
 * Gothic New (body) are their Latin subsets from Fontsource. Yuji Syuku,
 * the brush kanji, is cut down to exactly the characters the site shows,
 * listed in fonts/yuji-subset.txt (a test checks every kanji is there).
 */

export const shippori = localFont({
  src: [
    { path: "./fonts/shippori-mincho-b1-500-latin.woff2", weight: "500" },
    { path: "./fonts/shippori-mincho-b1-600-latin.woff2", weight: "600" },
    { path: "./fonts/shippori-mincho-b1-800-latin.woff2", weight: "800" },
  ],
  display: "swap",
  variable: "--font-shippori",
  fallback: ["Times New Roman", "serif"],
});

export const zen = localFont({
  src: [
    { path: "./fonts/zen-kaku-gothic-new-400-latin.woff2", weight: "400" },
    { path: "./fonts/zen-kaku-gothic-new-500-latin.woff2", weight: "500" },
    { path: "./fonts/zen-kaku-gothic-new-700-latin.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-zen",
  fallback: ["system-ui", "sans-serif"],
});

/** Brush kanji: section numerals, seals and the night switch. */
export const yuji = localFont({
  src: "./fonts/yuji-syuku-400-subset.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-yuji",
  fallback: ["serif"],
});

/** Only the Bangla the site shows (scripts/fetch-fonts.mjs, tested against site.ts). */
export const tiroBangla = localFont({
  src: "./fonts/tiro-bangla-400-subset.woff2",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-tiro-bangla",
  fallback: ["serif"],
});

export const fontVariables = [shippori, zen, yuji, tiroBangla].map((f) => f.variable).join(" ");
