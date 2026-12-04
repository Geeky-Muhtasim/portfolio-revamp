import Link from "next/link";
import { notFound, ui } from "@/config/sumi";

/** Wrong turn: a seal, one line, and the way back. */
export default function NotFound() {
  return (
    <main className="sumi">
      <div className="lost">
        <span className="seal" aria-hidden="true">
          {ui.wayGlyph}
        </span>
        <h1>{notFound.line}</h1>
        <Link href="/">{notFound.back}</Link>
      </div>
    </main>
  );
}
