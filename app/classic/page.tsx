import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { achievements, education, experience, profile, projects, type Links } from "@/content/portfolio";
import { isReady, visibleLinks } from "@/content/visible";

export const metadata: Metadata = { title: `${profile.name} | ${profile.title}` };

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
          <ul className="list-disc space-y-1 pl-5">
            {achievements.map((item) => <li key={item.title}>{item.title} · {item.date}</li>)}
          </ul>
        </Section>
        <Section title="Contact"><LinkRow links={profile.links} /></Section>
      </main>
    </div>
  );
}
