"use client";

import { useState } from "react";
import { contact } from "@/config/sumi";

/** The closing call: a mail link that presses a seal, and a copy button. */
export function ContactActions({ email }: { email: string }) {
  const [sealed, setSealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard refused: the address is printed just below */
    }
  };

  return (
    <>
      <div className="contact-actions">
        <a className="btn-ink" href={`mailto:${email}`} onClick={() => setSealed(true)}>
          {contact.send}
        </a>
        <button type="button" className="chip" onClick={copy}>
          {copied ? `${contact.copied} ✓` : contact.copy}
        </button>
        {sealed && (
          <span className="seal stamp" aria-hidden="true">
            {contact.seal}
          </span>
        )}
      </div>
      <span className="email" aria-live="polite">
        {sealed ? contact.sent : email}
      </span>
    </>
  );
}
