import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { projects, type Project } from "../content";
import { to } from "../lib/paths";
import { OutLink } from "./ui/links";

const order: Project[] = [projects.bearing, projects.captions, projects.alumnihub];

interface Props {
  project: Project;
  headline: string;
  /** where the headline should break, in characters */
  measure?: string;
  /** what the page opens on, behind the title */
  scene: ReactNode;
  /** one line about the scene */
  note?: ReactNode;
  children: ReactNode;
}

export function CaseStudy({ project, headline, measure = "13ch", scene, note, children }: Props) {
  const next = order[(order.indexOf(project) + 1) % order.length]!;
  return (
    <article className="on-dark" data-tone="dark">
      <header className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-night pt-28 md:pt-[max(7.5rem,15svh)]">
        <div className="absolute inset-0 -z-10">{scene}</div>
        <div className="wrap">
          <p className="type-lead text-ink-soft">{project.name}</p>
          <h1 style={{ maxWidth: measure }} className="type-title mt-3 !text-[clamp(2.55rem,min(7.1vw,13svh),8.5rem)]">{headline}</h1>
        </div>
        <div className="wrap pb-7 pt-[58vw] md:pb-10 md:pt-56">
          <dl className="type-body grid gap-x-12 gap-y-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <dt className="sr-only">Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
            <div className="md:col-span-3">
              <dt className="sr-only">When</dt>
              <dd>{project.when}</dd>
            </div>
            <div className="md:col-span-4">
              <dt className="sr-only">Links</dt>
              <dd className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
                {project.links.map((link) => (
                  <OutLink key={link.href} href={link.href}>
                    {link.label}
                  </OutLink>
                ))}
              </dd>
            </div>
          </dl>
          {note && <p className="type-small mt-4 text-ink-soft">{note}</p>}
        </div>
      </header>

      <div>{children}</div>

      <a href={to(`/work/${next.slug}/`)} className="next group block bg-linear-to-b from-night to-slate py-20 md:py-36">
        <span className="wrap block">
          <span className="type-lead text-ink-soft">Next project</span>
          <span className="type-title mt-3 block !text-[clamp(2.7rem,8.6vw,10rem)] transition-colors duration-500 group-hover:text-amber">
            {next.name}{" "}
            <ArrowRight className="inline size-[0.7em] transition-transform duration-500 ease-out group-hover:translate-x-4" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="type-lead mt-5 block max-w-[38rem]">{next.summary}</span>
        </span>
      </a>
    </article>
  );
}

/** One chapter: heading on the left, prose on the right, and anything wide underneath. */
export function Chapter({ title, children, wide }: { title: string; children: ReactNode; wide?: ReactNode }) {
  return (
    <section className="wrap py-14 first:pt-24 last:pb-28 md:py-24 md:first:pt-40 md:last:pb-44">
      <div className="grid gap-x-12 gap-y-4 md:grid-cols-12">
        <h2 className="type-chapter md:col-span-5">{title}</h2>
        <div className="type-body space-y-4 md:col-span-7 lg:col-span-6 lg:col-start-7">{children}</div>
      </div>
      {wide}
    </section>
  );
}
