import type { Achievement, Education, Experience, Project } from "../content/portfolio.ts";
import { profile } from "../content/portfolio.ts";
import { isReady, visibleLinks } from "../content/visible.ts";

export type Panel = {
  title: string;
  subtitle?: string;
  bullets: string[];
  tags?: string[];
  links: { label: string; href: string }[];
};

/** Dialog pages, then optionally a panel. `confirm` asks Yes/No on the last page first. */
export type Interaction = { pages: string[]; confirm?: boolean; panel?: Panel };

/** One dialog page per sentence. */
export const toPages = (text: string) => text.split(/(?<=[.!?])\s+/);

const joined = (...parts: (string | undefined)[]) => parts.filter((part) => part && isReady(part)).join(" · ");

export const say = (...pages: string[]): Interaction => ({ pages });

export const wakeUp = say(
  "RAUL woke up.",
  "Today's the day to show the world what he can build.",
  "Walk with the arrow keys or WASD. When you're next to something, press Z or Enter to look at it.",
);

export const bookshelf = isReady(profile.about) ? say(...toPages(profile.about)) : say("It's packed with books.");

export const bedroomPc: Interaction = {
  pages: ["Boot up the PC?"],
  confirm: true,
  panel: {
    title: profile.name,
    subtitle: profile.title,
    bullets: [`Focus: ${profile.focus}`, `Location: ${profile.location}`],
    links: visibleLinks(profile.links),
  },
};

export const contact: Interaction = {
  pages: ["Welcome to the TRAINER CENTER!", "Would you like to contact Raul?"],
  confirm: true,
  panel: {
    title: "Contact Raul",
    subtitle: profile.name,
    bullets: [`Based in ${profile.location}`],
    links: visibleLinks(profile.links),
  },
};

export const aboutProject = (project: Project): Interaction => ({
  pages: [`The terminal is running "${project.name}".`],
  panel: {
    title: project.name,
    subtitle: joined(project.context),
    bullets: project.bullets.filter(isReady),
    tags: project.tags,
    links: visibleLinks(project.links),
  },
});

export const aboutJob = (job: Experience): Interaction => ({
  pages: [`The nameplate says "${job.role}".`],
  panel: {
    title: job.role,
    subtitle: joined(job.org, job.dates),
    bullets: job.bullets.filter(isReady),
    links: visibleLinks(job.links),
  },
});

export const aboutSchool = (school: Education): Interaction => ({
  pages: [`"${school.school}" is written on the board.`],
  panel: {
    title: school.school,
    subtitle: joined(school.degree, school.dates),
    bullets: school.notes.filter(isReady),
    links: [],
  },
});

export const aboutAchievement = (achievement: Achievement): Interaction => ({
  pages: [`The plaque reads "${achievement.title}".`],
  panel: { title: achievement.title, subtitle: joined(achievement.date), bullets: [], links: [] },
});
