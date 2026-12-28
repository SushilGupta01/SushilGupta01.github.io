import { ArrowUpRight, Download } from "lucide-react";
import type { ReactNode } from "react";
import { resumes } from "../../content";
import { to } from "../../lib/paths";

const grounds = {
  /** solid, for the main action */
  light: "[--ground:var(--color-ink)] [--label:var(--color-night)]",
  /** outlined, for the second action in a pair */
  quiet: "[--ground:transparent] [--label:currentColor] ring-[1.5px] ring-inset ring-current hover:ring-transparent",
};

export type Ground = keyof typeof grounds;

export const buttonClass = (ground: Ground) => `button ${grounds[ground]}`;

export function ButtonLink({ href, ground, children }: { href: string; ground: Ground; children: ReactNode }) {
  return (
    <a href={href} className={buttonClass(ground)}>
      {children}
    </a>
  );
}

export function ResumeButton({ ground }: { ground: Ground }) {
  return (
    <a href={to(resumes[0].file)} download className={buttonClass(ground)}>
      <Download size={18} aria-hidden="true" />
      Download résumé
    </a>
  );
}

/** A link that leaves the site. */
export function OutLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`link inline-flex items-center gap-1 ${className}`}>
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
