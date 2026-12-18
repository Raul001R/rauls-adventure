import { expect, test } from "vitest";
import * as portfolio from "../content/portfolio.ts";
import { findTodos, isReady, visibleLinks } from "../content/visible.ts";

test("unfinished links are hidden and email becomes mailto", () => {
  expect(visibleLinks({ github: "https://x.test", resume: "TODO: add", email: "a@b.test" })).toEqual([
    { label: "GitHub", href: "https://x.test" },
    { label: "Email", href: "mailto:a@b.test" },
  ]);
  expect(visibleLinks(undefined)).toEqual([]);
});

test("findTodos reports nested paths", () => {
  expect(findTodos({ a: { b: ["ok", "TODO: x"] }, c: "" })).toEqual(["a.b.1", "c"]);
});

test("every item has a finished name and date", () => {
  for (const p of portfolio.projects) expect(isReady(p.name)).toBe(true);
  for (const e of portfolio.experience) expect(isReady(e.role) && isReady(e.org) && isReady(e.dates)).toBe(true);
  for (const e of portfolio.education) expect(isReady(e.school) && isReady(e.dates)).toBe(true);
  for (const a of portfolio.achievements) expect(isReady(a.title) && isReady(a.date)).toBe(true);
});
