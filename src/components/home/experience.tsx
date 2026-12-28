import { useEffect, useRef, type CSSProperties } from "react";
import { experience, quotationCosts, quotationSteps } from "../../content";
import { Stars } from "../terrain/sky";
import { Title } from "../ui/title";

export function Experience() {
  return (
    <section id="experience" data-tone="dark" data-section="experience" className="section on-dark overflow-hidden bg-night relative">
      <Stars className="h-[44rem] opacity-60" />
      <div className="wrap relative">
        <h2 className="type-lead text-ink-soft">Where I’ve worked</h2>
        {experience.map((job, i) => {
          const [first, ...rest] = job.company.split(" ");
          return (
            <article key={job.company} className="mt-10 md:mt-14 [&+&]:mt-28 md:[&+&]:mt-44">
              <Title as="h3" className="company" style={{ "--fit": ["17.9vw", "17.7vw"][i] } as CSSProperties}>
                {first} <span className="sr-only">{rest.join(" ")}</span>
              </Title>
              <div className="mt-8 grid gap-x-12 gap-y-6 md:mt-12 md:grid-cols-12">
                <div className="md:col-span-4">
                  <p className="type-heading max-w-[17ch]">{job.role}</p>
                  <p className="type-body mt-4 text-ink-soft">
                    {job.company}
                    <br />
                    {job.kind}. {job.place}.
                    <br />
                    {job.when}
                  </p>
                </div>
                <p className="md:col-span-8 type-statement">{job.lead}</p>
              </div>
              {i === 0 ? <QuotationWire /> : <SignInBranch />}
              <ul className="mt-12 grid gap-x-12 gap-y-7 md:mt-16 md:grid-cols-3">
                {job.points.map((point) => (
                  <li key={point} className="type-body border-t border-line pt-4 text-ink-soft">
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** From a request for quotation to a price, the way the IdentifYou app handles it. */
function QuotationWire() {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = list.current!;
    const observer = new ResizeObserver(() => el.style.setProperty("--length", `${el.clientWidth}px`));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="mt-16 md:mt-24">
      <figcaption className="type-body text-ink-soft">What happens to a request for quotation</figcaption>
      <ol ref={list} className="wire mt-5 grid gap-y-8 overflow-x-clip lg:grid-cols-5">
        <li className="wire-spark max-lg:hidden" aria-hidden="true" />
        {quotationSteps.map((step, i) => (
          <li key={step.name} className="wire-step pr-6" style={{ "--i": i } as CSSProperties}>
            <span className="type-heading block">{step.name}</span>
            <span className="type-body mt-2 block text-ink-soft">{step.detail}</span>
          </li>
        ))}
      </ol>
      <p className="mt-10 flex flex-wrap items-baseline gap-x-5 gap-y-2 md:mt-14">
        <span className="type-body mr-2 text-ink-soft">Then it adds up</span>
        {quotationCosts.map((cost, i) => (
          <span key={cost} className="type-heading">
            {i > 0 && <span className="mr-5 text-ember">+</span>}
            {cost.toLowerCase()}
          </span>
        ))}
      </p>
    </figure>
  );
}

const doors = ["Doctor", "Administrator", "Patient"];

/** One sign-in, three different systems behind it. */
function SignInBranch() {
  const path = (i: number) => `M0,50 C45,50 45,${10 + i * 40} 100,${10 + i * 40}`;
  return (
    <figure className="mt-16 md:mt-24" aria-label="One sign-in leads doctors, administrators and patients to different screens">
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 md:gap-x-8" aria-hidden="true">
        <p className="type-heading">Sign in</p>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="branch h-44 w-full overflow-visible md:h-60">
          {doors.map((door, i) => (
            <path key={door} d={path(i)} />
          ))}
          {doors.map((door, i) => (
            <path key={door} d={path(i)} className="branch-spark" style={{ "--i": i } as CSSProperties} />
          ))}
        </svg>
        <div className="flex h-44 flex-col justify-between py-[0.2rem] md:h-60 md:py-0">
          {doors.map((door, i) => (
            <p key={door} className="branch-door type-heading leading-none!" style={{ "--i": i } as CSSProperties}>
              {door}
            </p>
          ))}
        </div>
      </div>
    </figure>
  );
}
