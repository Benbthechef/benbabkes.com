import type { CSSProperties } from "react";

// Names one piece of a ticket so the browser can pair it with the same piece of the open sheet.
// Tickets are named only while their own project is opening or closing; names must be unique on a page.
export const pull = (on: boolean, part: "paper" | "photo", slug: string) =>
  (on ? { viewTransitionName: `${part}-${slug}`, viewTransitionClass: `pull ${part}` } : {}) as CSSProperties;
