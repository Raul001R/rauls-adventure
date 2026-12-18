import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { achievements, education, experience, profile, projects, skills, type Links } from "@/content/portfolio";
import { isReady, visibleLinks } from "@/content/visible";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.title}`,
  description: `Projects, experience and contact details for ${profile.name}, a computer science student at UCF. Focus: ${profile.focus.toLowerCase()}.`,
  alternates: { canonical: "/classic" },
};

/** Tells search engines who the page is about. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Computer Science Student",
  affiliation: { "@type": "CollegeOrUniversity", name: education[0].school },
  sameAs: [profile.links.github, profile.links.linkedin],
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-5 border-b-4 border-grass-dark pb-2 font-pixel text-2xl">{title}</h2>
      <div className="space-y-7">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  const ready = items.filter(isReady);
  if (ready.length === 0) return null;
  return <ul className="mt-2 list-disc space-y-1 pl-5">{ready.map((item) => <li key={item}>{item}</li>)}</ul>;
}

function LinkRow({ links }: { links?: Links }) {
  const ready = visibleLinks(links);
  if (ready.length === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
      {ready.map(({ label, href }) => (
        <a key={label} href={href} className="font-semibold underline underline-offset-4">{label}</a>
      ))}
    </p>
  );
}

export default function Classic() {
  return (
    <div className="min-h-dvh bg-wall text-outline">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <main className="mx-auto max-w-3xl px-6 py-12 leading-relaxed">
        <Link href="/" className="font-semibold underline underline-offset-4">Play the adventure version</Link>
        <h1 className="mt-8 font-pixel text-4xl">{profile.name}</h1>
        <p className="mt-2">{profile.title} · {profile.location}</p>
        <p>{profile.focus}</p>
        <LinkRow links={profile.links} />

        {isReady(profile.about) && <Section title="About"><p>{profile.about}</p></Section>}
        <Section title="Experience">
          {experience.map((job) => (
            <article key={job.role + job.org}>
              <h3 className="text-lg font-bold">{job.role}</h3>
              <p>{job.org} · {job.dates}</p>
              <Bullets items={job.bullets} />
              {job.tags && <p className="mt-2 text-sm">{job.tags.join(" · ")}</p>}
              <LinkRow links={job.links} />
            </article>
          ))}
        </Section>
        <Section title="Projects">
          {projects.map((project) => (
            <article key={project.name}>
              <h3 className="text-lg font-bold">{project.name}</h3>
              {project.context && <p>{project.context}</p>}
              <Bullets items={project.bullets} />
              <p className="mt-2 text-sm">{project.tags.join(" · ")}</p>
              <LinkRow links={project.links} />
            </article>
          ))}
        </Section>
        <Section title="Skills">
          <ul className="list-disc space-y-1 pl-5">
            {skills.map(({ group, items }) => <li key={group}><strong>{group}:</strong> {items}</li>)}
          </ul>
        </Section>
        <Section title="Education">
          {education.map((item) => (
            <article key={item.school}>
              <h3 className="text-lg font-bold">{item.school}</h3>
              <p>{item.degree} · {item.dates}</p>
              <Bullets items={item.notes} />
            </article>
          ))}
        </Section>
        <Section title="Achievements">
          {achievements.map((item) => (
            <article key={item.title}>
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p>{item.date}</p>
              <Bullets items={item.details} />
            </article>
          ))}
        </Section>
        <Section title="Contact"><LinkRow links={profile.links} /></Section>
      </main>
    </div>
  );
}
