import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/sumi.css", "utf8");
const [day, night] = css.split(':root[data-theme="night"]') as [string, string];

const pick = (block: string, name: string) => {
  const value = new RegExp(`--sumi-${name}:\\s*(#[0-9a-fA-F]{6});`).exec(block)?.[1];
  if (!value) throw new Error(`missing --sumi-${name}`);
  return value;
};
const dayHex = (name: string) => pick(day, name);
const nightHex = (name: string) => {
  try {
    return pick(night, name);
  } catch {
    return dayHex(name);
  }
};

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

describe("Sumi text contrast is WCAG AA in day and night", () => {
  const pairs: Array<[string, string]> = [
    ["fg", "bg"],
    ["muted", "bg"],
    ["red", "bg"],
    ["pine", "bg"],
    ["fg", "card"],
    ["muted", "card"],
    ["seal-text", "seal"],
  ];
  it.each(pairs)("day: %s on %s", (fg, bg) => {
    expect(contrast(dayHex(fg), dayHex(bg))).toBeGreaterThanOrEqual(4.5);
  });
  it.each(pairs)("night: %s on %s", (fg, bg) => {
    expect(contrast(nightHex(fg), nightHex(bg))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("brush kanji", () => {
  const subset = readFileSync("src/app/fonts/yuji-subset.txt", "utf8");
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const full = path.join(dir, n);
      return statSync(full).isDirectory() ? files(full) : /\.tsx?$/.test(n) ? [full] : [];
    });
  it("every CJK character in the Sumi code is in the font subset", () => {
    const used = new Set(
      [...files("src/sumi"), "src/config/sumi.ts", "src/app/not-found.tsx"].flatMap((f) => readFileSync(f, "utf8").match(/[　-ヿ㐀-鿿]/g) ?? []),
    );
    for (const ch of used) expect(subset, `add ${ch} to the Yuji Syuku subset`).toContain(ch);
  });
});
