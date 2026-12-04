/*
 * Small shared signals between the header, Kage and the sword buddy, kept
 * apart so none of them imports another.
 */

/** The section a visitor is reading: "top" or a SectionId. */
export const SECTION_EVENT = "sumi:section";

/** The sword buddy was switched on or off. */
export const BUDDY_EVENT = "sumi:buddy";
const BUDDY_STORE = "sumi-buddy";

export function isBuddyOn(): boolean {
  try {
    return localStorage.getItem(BUDDY_STORE) !== "off";
  } catch {
    return true;
  }
}

export function setBuddyOn(on: boolean) {
  try {
    localStorage.setItem(BUDDY_STORE, on ? "on" : "off");
  } catch {
    /* private mode: the choice lasts this visit only as long as the event */
  }
  window.dispatchEvent(new CustomEvent(BUDDY_EVENT, { detail: on }));
}

export function subscribeBuddy(onChange: () => void) {
  window.addEventListener(BUDDY_EVENT, onChange);
  return () => window.removeEventListener(BUDDY_EVENT, onChange);
}
