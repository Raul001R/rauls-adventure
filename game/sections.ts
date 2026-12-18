import { achievements, education, experience, profile, projects, skills } from "../content/portfolio.ts";
import { isReady, visibleLinks } from "../content/visible.ts";

export type SectionId = "projects" | "experience" | "education" | "achievements" | "about" | "contact";

export type Slide = {
  title: string;
  subtitle?: string;
  text?: string;
  bullets?: string[];
  tags?: string[];
  links?: { label: string; href: string }[];
};

export type Section = { label: string; slides: Slide[] };

const joined = (...parts: string[]) => parts.filter(isReady).join(" · ");

/** Every part of the portfolio, as slides. Adding an item to portfolio.ts adds a slide here. */
export const SECTIONS: Record<SectionId, Section> = {
  projects: {
    label: "Projects",
    slides: projects.map((project) => ({
      title: project.name,
      subtitle: joined(project.context ?? ""),
      bullets: project.bullets.filter(isReady),
      tags: project.tags,
      links: visibleLinks(project.links),
    })),
  },
  experience: {
    label: "Experience",
    slides: experience.map((job) => ({
      title: job.role,
      subtitle: joined(job.org, job.dates),
      bullets: job.bullets.filter(isReady),
      tags: job.tags,
      links: visibleLinks(job.links),
    })),
  },
  education: {
    label: "Education",
    slides: education.map((school) => ({
      title: school.school,
      subtitle: joined(school.degree, school.dates),
      bullets: school.notes.filter(isReady),
    })),
  },
  achievements: {
    label: "Achievements",
    slides: achievements.map((achievement) => ({
      title: achievement.title,
      subtitle: joined(achievement.date),
      bullets: achievement.details.filter(isReady),
    })),
  },
  about: {
    label: "About me",
    slides: [
      {
        title: profile.name,
        subtitle: profile.title,
        text: isReady(profile.about) ? profile.about : undefined,
        bullets: [`Focus: ${profile.focus}`, `Location: ${profile.location}`],
      },
      { title: "Skills", bullets: skills.map(({ group, items }) => `${group}: ${items}`) },
    ],
  },
  contact: {
    label: "Contact",
    slides: [
      {
        title: "Contact Raul",
        text: `Based in ${profile.location}.`,
        bullets: [
          `Email: ${profile.links.email}`,
          `GitHub: ${profile.links.github.replace("https://", "")}`,
          `LinkedIn: ${profile.links.linkedin.replace("https://", "")}`,
        ],
        links: visibleLinks(profile.links),
      },
    ],
  },
};

/** Menu order: what a recruiter looks for first. */
export const SECTION_IDS: SectionId[] = ["projects", "experience", "education", "achievements", "about", "contact"];

/** The slide `step` places away, looping around at both ends. */
export const turnSlide = (index: number, step: number, count: number) => (index + step + count) % count;

export const wakeUp = (touch: boolean) => [
  "RAUL woke up.",
  "Today's the day to show the world what he can build.",
  touch
    ? "Walk with the pad. When you're next to something, press A to look at it."
    : "Walk with the arrow keys or WASD. When you're next to something, press Z or Enter to look at it.",
  touch ? "In a hurry? The Menu button opens everything." : "In a hurry? Press M for a menu of everything.",
];
