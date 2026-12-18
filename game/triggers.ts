import { profile } from "../content/portfolio.ts";
import { isReady, visibleLinks } from "../content/visible.ts";

export type TriggerId = "pc" | "bookshelf" | "stairs";

export type Panel = {
  title: string;
  subtitle?: string;
  bullets: string[];
  tags?: string[];
  links: { label: string; href: string }[];
};

/** Dialog pages, then optionally a panel. `confirm` asks Yes/No on the last page first. */
export type Interaction = { pages: string[]; confirm?: boolean; panel?: Panel };

export const WAKE_UP: Interaction = {
  pages: ["RAUL woke up.", "Today's the day to show the world what he can build."],
};

/** One dialog page per sentence. */
export const toPages = (text: string) => text.split(/(?<=[.!?])\s+/);

export const TRIGGERS: Record<TriggerId, () => Interaction> = {
  pc: () => ({
    pages: ["Boot up the PC?"],
    confirm: true,
    panel: {
      title: profile.name,
      subtitle: profile.title,
      bullets: [`Focus: ${profile.focus}`, `Location: ${profile.location}`],
      links: visibleLinks(profile.links),
    },
  }),
  bookshelf: () => ({ pages: isReady(profile.about) ? toPages(profile.about) : ["It's packed with books."] }),
  // Phase 3 replaces this with a warp to the town.
  stairs: () => ({ pages: ["The way to town isn't open yet."] }),
};
