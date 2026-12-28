import { about, education } from "../../content";
import { Title } from "../ui/title";
import { Timeline } from "./timeline";

export function About() {
  const [opening, ...story] = about.story;
  return (
    <section id="about" data-tone="dark" data-section="about" className="section on-dark overflow-hidden bg-linear-to-b from-night to-dusk">
      <div className="wrap">
        <Title className="max-w-[12ch]">A bit about me</Title>
        <div className="mt-10 grid gap-x-12 gap-y-8 md:mt-20 md:grid-cols-12">
          <p className="type-statement md:col-span-8">{opening}</p>
          <div className="space-y-5 md:col-span-6 md:col-start-7">
            {story.map((paragraph) => (
              <p key={paragraph} className="type-body text-ink-soft">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <dl className="mt-16 md:mt-28">
          {about.principles.map(({ rule, evidence }) => (
            <div key={rule} className="grid gap-x-12 gap-y-3 border-t border-line py-7 md:grid-cols-12 md:items-baseline md:py-9">
              <dt className="rule-line type-chapter md:col-span-7">{rule}</dt>
              <dd className="type-body text-ink-soft md:col-span-5">{evidence}</dd>
            </div>
          ))}
        </dl>

        <Timeline />

        <div className="mt-20 md:mt-32">
          <h3 className="type-heading">Education</h3>
          <ul className="mt-6">
            {education.map((item) => (
              <li key={item.what} className="type-body grid gap-x-12 border-t border-line py-5 md:grid-cols-12 md:items-baseline">
                <span className="text-[1.1875rem] font-semibold tracking-tight md:col-span-5">{item.what}</span>
                <span className="md:col-span-4">{item.where}</span>
                <span className="text-ink-soft md:col-span-1 md:whitespace-nowrap">{item.when}</span>
                <span className="font-semibold text-amber md:col-span-2 md:whitespace-nowrap md:text-right">{item.mark}</span>
              </li>
            ))}
          </ul>
          <p className="type-body border-t border-line pt-5 text-ink-soft">
            Coursework: {about.coursework.join(", ").toLowerCase()}.
          </p>
        </div>
      </div>
    </section>
  );
}
