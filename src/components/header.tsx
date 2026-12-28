import { AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import * as m from "motion/react-m";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile, resumes } from "../content";
import { to } from "../lib/paths";
import { GitHubMark, LinkedInMark } from "./ui/icons";

const sections = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

/** What lies under the header right now: its colour scheme and which menu entry it belongs to. */
function readGround(): { dark: boolean; section: string | null } {
  let dark = false;
  let section: string | null = null;
  for (const el of document.querySelectorAll<HTMLElement>("[data-tone]")) {
    const box = el.getBoundingClientRect();
    if (box.top <= 40 && box.bottom > 40) {
      dark = el.dataset.tone === "dark";
      section = el.dataset.section ?? null;
    }
  }
  return { dark, section };
}

export function Header({ path }: { path: string }) {
  const home = path === "/";
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [ground, setGround] = useState<{ dark: boolean; section: string | null }>({ dark: true, section: null });
  const toggle = useRef<HTMLButtonElement>(null);
  const { scrollY } = useScroll();

  const settle = useRef(0);

  const look = () =>
    setGround((old) => {
      const next = readGround();
      return next.dark === old.dark && next.section === old.section ? old : next;
    });

  const update = (y: number, before: number) => {
    setLifted(y > 90);
    if (Math.abs(y - before) > 2) setHidden(y > before && y > 160);
    look();
    // The opening scene repaints a frame after the scroll, so look once more when it has settled.
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(look, 140);
  };

  useEffect(() => {
    update(window.scrollY, window.scrollY);
    return () => window.clearTimeout(settle.current);
  }, []);
  useMotionValueEvent(scrollY, "change", (y) => update(y, scrollY.getPrevious() ?? 0));

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const widen = window.matchMedia("(min-width: 768px)");
    const onWiden = () => setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    widen.addEventListener("change", onWiden);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", close);
      widen.removeEventListener("change", onWiden);
    };
  }, [open]);

  const dark = open || ground.dark;
  const plate = open ? "bg-night" : lifted ? "bg-night/88 backdrop-blur-sm" : "bg-transparent";

  return (
    <header
      onFocus={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-40 transition-[translate,background-color,color] duration-500 ease-out ${plate} ${
        dark ? "text-ink" : "morning"
      } ${hidden && !open ? "-translate-y-full" : ""}`}
    >
      <div className="wrap flex h-16 items-center justify-between md:h-[4.5rem]">
        <a href={to("/")} className="-my-3 py-3 text-[1.0625rem] font-semibold tracking-tight">
          {profile.name}
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {sections.map(({ id, label }) => {
            const current = home && ground.section === id;
            return (
              <a
                key={id}
                href={to(`/#${id}`)}
                aria-current={current ? "true" : undefined}
                className="type-small group relative py-2 font-medium"
              >
                {label}
                <span
                  className={`absolute inset-x-0 bottom-1 h-0.5 origin-left bg-current transition-transform duration-300 ease-out group-hover:scale-x-100 ${
                    current ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            );
          })}
          <a href={to(resumes[0].file)} download className="type-small group relative py-2 font-medium">
            Résumé
            <span className="absolute inset-x-0 bottom-1 h-0.5 origin-right bg-current transition-transform duration-300 ease-out group-hover:scale-x-0" />
          </a>
        </nav>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="-mr-3 flex min-h-11 items-center gap-2 px-3 text-[1.0625rem] font-semibold tracking-tight md:hidden"
        >
          {open ? "Close" : "Menu"}
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <m.div
            id="menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.6, 0, 0.2, 1] }}
            className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col justify-between overflow-y-auto bg-night px-(--gutter) pb-8 pt-6 md:hidden"
          >
            <nav aria-label="Main">
              <ul>
                {sections.map(({ id, label }, i) => (
                  <m.li
                    key={id}
                    initial={{ y: 24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.12 + i * 0.05, duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    <a href={to(`/#${id}`)} onClick={() => setOpen(false)} className="type-title block py-2">
                      {label}
                    </a>
                  </m.li>
                ))}
              </ul>
            </nav>
            <div className="type-body flex flex-wrap items-center gap-x-7 gap-y-4 pt-10">
              <a href={to(resumes[0].file)} download className="link">
                Résumé
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2">
                <GitHubMark /> GitHub
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2">
                <LinkedInMark /> LinkedIn
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
