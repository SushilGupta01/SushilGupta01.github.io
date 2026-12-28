import type { CSSProperties } from "react";
import { timeline, timelineRange, type Lane } from "../../content";

const month = (value: string) => {
  const [year = 0, m = 1] = value.split("-").map(Number);
  return year * 12 + m - 1;
};

const start = month(timelineRange.from);
const end = month(timelineRange.to) + 1;
const now = month(timelineRange.today) + 1;
const at = (value: number) => `${((value - start) / (end - start)) * 100}%`;
const years = [2024, 2025, 2026, 2027];
const lanes: Lane[] = ["Study", "Work", "Projects", "Campus"];

const label = (value: string) =>
  new Date(`${value}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

const colour: Record<Lane, string> = {
  Study: "var(--color-ice)",
  Work: "var(--color-ember)",
  Projects: "var(--color-amber)",
  Campus: "#6ea6b8",
};

/** Each stretch of time is a trail of light, brightest at its latest month. */
export function Timeline() {
  return (
    <figure className="relative mt-20 md:mt-32" aria-label="Study, work, projects and campus roles since August 2023">
      <figcaption className="type-heading">How it all overlapped</figcaption>
      <div className="relative mt-8 pt-10">
        {years.map((year) => (
          <span
            key={year}
            className="type-small absolute inset-y-0 border-l border-line pl-2 text-ink-soft"
            style={{ left: at(year * 12) }}
            aria-hidden="true"
          >
            {year}
          </span>
        ))}
        <span className="absolute bottom-0 top-9 w-px bg-ink" style={{ left: at(now) }} aria-hidden="true">
          <span className="type-small absolute left-3 top-1/2 hidden font-semibold md:block">Now</span>
        </span>

        {lanes.map((lane) => (
          <div key={lane} className="relative pb-6" style={{ "--lane": colour[lane] } as CSSProperties}>
            <h3
              className={`type-small font-semibold ${lane === "Study" ? "sr-only" : "mb-1 md:absolute md:left-0 md:top-2 md:mb-0 md:leading-6"}`}
            >
              {lane}
            </h3>
            <ul>
              {timeline
                .filter((item) => item.lane === lane)
                .map((item) => {
                  const from = month(item.from);
                  const to = item.to ? month(item.to) + 1 : now;
                  const early = from - start < 8;
                  return (
                    <li key={item.name} className={`relative h-13 ${early ? "md:h-14" : "md:h-10"}`}>
                      <span
                        className={`lane-bar absolute bottom-1.5 h-[3px] ${early ? "md:bottom-3" : "md:bottom-auto md:top-[1.2rem]"}`}
                        style={{ left: at(from), width: `calc(${at(to)} - ${at(from)})` }}
                      />
                      <span
                        className={`type-small absolute top-1.5 whitespace-nowrap max-md:text-[0.8125rem] md:top-2 md:leading-6 ${
                          early ? "left-0" : "max-md:left-0 md:right-(--end)"
                        }`}
                        style={{ "--end": `calc(100% - ${at(from)} + 0.9rem)` } as CSSProperties}
                      >
                        <strong className="font-semibold">{item.name}</strong>
                        {item.detail && <span className="text-ink-soft max-[374px]:hidden md:max-xl:hidden">, {item.detail}</span>}
                        <span className="sr-only">
                          , {label(item.from)} to {item.to ? label(item.to) : "now"}
                        </span>
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </figure>
  );
}
