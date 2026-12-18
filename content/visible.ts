import type { Links } from "./portfolio.ts";

/** Unfinished text starts with "TODO" and must never reach a visitor. */
export const isReady = (text: string) => text.trim() !== "" && !text.trim().startsWith("TODO");

const LABELS: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  email: "Email",
  resume: "Resume",
  demo: "Live demo",
};

/** Finished links only, labelled and ready for an <a>. */
export function visibleLinks(links: Links = {}) {
  return Object.entries(links)
    .filter(([, value]) => isReady(value))
    .map(([key, value]) => ({ label: LABELS[key] ?? key, href: key === "email" ? `mailto:${value}` : value }));
}

/** Paths of every unfinished string inside a value, e.g. "profile.links.resume". */
export function findTodos(value: unknown, path = ""): string[] {
  if (typeof value === "string") return isReady(value) ? [] : [path];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => findTodos(child, path ? `${path}.${key}` : key));
}
