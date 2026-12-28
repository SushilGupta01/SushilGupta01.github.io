import { Check, Copy, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile, resumes } from "../../content";
import { to } from "../../lib/paths";
import { TerrainView } from "../terrain/terrain-view";
import { GitHubMark, LinkedInMark } from "../ui/icons";
import { buttonClass } from "../ui/links";
import { Title } from "../ui/title";

export function Contact() {
  const section = useRef<HTMLElement>(null);
  /** It is still dark when you arrive. Then the sun comes up. */
  const [risen, setRisen] = useState(true);
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no");

  useEffect(() => {
    const el = section.current!;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.5) return;
    setRisen(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        setRisen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -48% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied("no"), 2500);
  }

  return (
    <section
      ref={section}
      id="contact"
      data-tone={risen ? "light" : "dark"}
      data-section="contact"
      data-risen={risen || undefined}
      className={`relative isolate overflow-hidden bg-slate ${risen ? "morning" : ""}`}
    >
      <div className="contact-night absolute inset-0 -z-10" />
      <div className="contact-day absolute inset-0 -z-10" />
      <div className="contact-copy wrap relative z-10 pt-[clamp(7rem,13vw,13rem)]">
        <div className="grid gap-x-12 gap-y-6 md:grid-cols-12 md:items-end">
          <Title className="md:col-span-8">Hiring? I’d like to hear from you.</Title>
          <p className="type-lead max-w-[32rem] md:col-span-4 md:pb-1">
            I graduate in 2027 and I’m looking for software, data and machine learning roles.
          </p>
        </div>
        <a href={`mailto:${profile.email}`} className="link contact-email mt-10 inline-block md:mt-14">
          {profile.email}
        </a>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          <button type="button" onClick={copy} className={`${buttonClass("light")} max-sm:w-full max-sm:justify-center`}>
            {copied === "yes" ? <Check size={18} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            <span aria-live="polite">
              {copied === "yes" ? "Copied" : copied === "failed" ? "Couldn’t copy, select it above" : "Copy address"}
            </span>
          </button>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 font-medium hover:text-amber">
            <LinkedInMark size={19} /> LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 font-medium hover:text-amber">
            <GitHubMark size={20} /> GitHub
          </a>
          <div className="flex flex-wrap items-center gap-x-6 lg:ml-auto">
            <p className="type-body text-ink-soft max-sm:w-full">Two résumés, depending on the role:</p>
            {resumes.map((resume) => (
              <a key={resume.file} href={to(resume.file)} download className="flex min-h-11 items-center gap-2 font-medium hover:text-amber">
                <Download size={17} aria-hidden="true" />
                {resume.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="relative mt-[3vw] md:-mt-[3vw]">
        <div className="contact-sun absolute left-[64%] top-[25%] -z-10 aspect-square w-[max(14rem,30vw)]" />
        <TerrainView className="h-[max(24rem,52vw)] w-full" skyline={0.36} day={risen ? 1 : 0} surface={section} />
      </div>
    </section>
  );
}
