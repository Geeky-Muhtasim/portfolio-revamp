import { loader, ui } from "@/config/sumi";
import { loaderGlyphs, loaderInk, loaderText } from "./loaderGlyphs";

/*
 * The page loader: the name written in katakana in red ink, one brush stroke
 * at a time, then the paper lifts away. It is plain markup and CSS, in the
 * HTML itself, so it starts on first paint without waiting for JavaScript;
 * Effects.tsx only adds the extras (skip on any input, scroll lock, and
 * starting the hero as the paper lifts). Reduced motion never shows it.
 *
 * Timing, in seconds. Every delay is set inline from these numbers; the exit
 * time (loader.exit in config) is shared with Effects.tsx.
 */
const START = 0.15;
const STEP = 0.085; // between characters
const DOT_STEP = 0.05; // the middle dots are a quick touch
const STROKE_STEP = 0.07; // between the strokes inside one character
const FILL_LAG = 0.26; // the ink floods in once the outline is under way

const byChar = new Map(loaderGlyphs.map((g, i) => [g.ch, { ...g, id: `lg${i}` }]));
const glyph = (ch: string) => {
  const g = byChar.get(ch);
  if (!g) throw new Error(`no loader outline for ${ch}: run scripts/loader-glyphs.py`);
  return g;
};

/** Writing order: when each character starts, counting the dots as quick touches. */
const chars = [...loaderText];
const startAt: number[] = [];
chars.reduce((t, ch) => {
  startAt.push(t);
  return t + (ch === "・" ? DOT_STEP : STEP);
}, START);
const WRITTEN = startAt.at(-1)! + 0.75;

/** Narrow screens: one line per part of the name, split at the middle dots (which are skipped). */
const NARROW_LINES = loaderText.split("・").map((text) => ({
  text,
  from: [...loaderText.slice(0, loaderText.indexOf(text))].length,
}));

const H = loaderInk.bottom - loaderInk.top;
const LINE_GAP = 140;

interface Placed {
  ch: string;
  index: number;
  x: number;
  y: number;
}

/** Lays the characters out in lines; returns each placed character and the box around them. */
function lay(lines: Array<{ text: string; from: number }>) {
  const widths = lines.map((l) => [...l.text].reduce((w, ch) => w + glyph(ch).advance, 0));
  const width = Math.max(...widths);
  const placed: Placed[] = [];
  lines.forEach((l, row) => {
    let x = (width - widths[row]!) / 2;
    [...l.text].forEach((ch, k) => {
      placed.push({ ch, index: l.from + k, x, y: row * (H + LINE_GAP) - loaderInk.top });
      x += glyph(ch).advance;
    });
  });
  return { placed, width, height: lines.length * H + (lines.length - 1) * LINE_GAP };
}

function Writing({ className, lines }: { className: string; lines: Array<{ text: string; from: number }> }) {
  const { placed, width, height } = lay(lines);
  return (
    <svg className={`loader-name ${className}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      {placed.map((p) => {
        const g = glyph(p.ch);
        const t = startAt[p.index]!;
        return (
          <g key={p.index} transform={`translate(${p.x} ${p.y})`}>
            <use href={`#${g.id}`} className="lw-fill" style={{ animationDelay: `${(t + FILL_LAG).toFixed(3)}s` }} />
            {g.strokes.map((_, j) => (
              <use key={j} href={`#${g.id}-${j}`} className="lw-stroke" style={{ animationDelay: `${(t + j * STROKE_STEP).toFixed(3)}s` }} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Loader({ latin }: { latin: string }) {
  // Wide screens write one line; narrow ones break at the middle dots, one part per line.
  return (
    <div className="loader" aria-hidden="true" style={{ ["--exit" as string]: `${loader.exit}s`, ["--written" as string]: `${WRITTEN.toFixed(2)}s` }}>
      <svg className="loader-defs" width="0" height="0" focusable="false">
        <defs>
          {loaderGlyphs.map((g, i) => (
            <g key={g.ch}>
              <path id={`lg${i}`} d={g.strokes.join("")} />
              {g.strokes.map((d, j) => (
                <path key={j} id={`lg${i}-${j}`} d={d} pathLength={1} />
              ))}
            </g>
          ))}
        </defs>
      </svg>
      <div className="loader-ink">
        <Writing className="is-wide" lines={[{ text: loaderText, from: 0 }]} />
        <Writing className="is-narrow" lines={NARROW_LINES} />
        <svg className="loader-swash" viewBox="0 0 600 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d="M6 18 C150 8 300 6 440 11 C510 13 560 13 594 8" pathLength={1} />
        </svg>
        <p className="loader-latin">{latin}</p>
        <span className="seal loader-seal">{ui.logo}</span>
      </div>
      <span className="loader-skip">{loader.skip}</span>
    </div>
  );
}
