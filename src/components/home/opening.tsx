import { ArrowDown, Play, Square } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { profile, projects } from "../../content";
import { to } from "../../lib/paths";
import { ALARM, clamp, COUNT, F_MAX, FRAMES, phase, sample } from "../terrain/data";
import { chartPose, mixPose, project, unproject, type Look } from "../terrain/engine";
import { runTerrain, type Runner } from "../terrain/run";
import { FlatRange, Stars } from "../terrain/sky";
import { valley } from "../terrain/terrain-view";
import { useBearingAudio } from "../terrain/use-bearing-audio";
import { GitHubMark, LinkedInMark } from "../ui/icons";
import { ButtonLink, buttonClass, ResumeButton } from "../ui/links";

/** Short windows and people who prefer less motion get the two scenes stacked, not pinned. */
const STACKED = "(max-height: 559px), (prefers-reduced-motion: reduce)";
/** The flight ends this far through the pinned scroll; the rest is time to read. */
const FORMED = 0.68;

/** Recordings named beside the chart. */
const LABELLED = [0, ALARM, COUNT - 1];
/** Peaks in the final recordings, in Hz. Their spacing gives the damaged part away. */
const SPIKES = [4161, 4379, 4596, 4841];

function status(index: number): string {
  if (index < 2) return "Still running in";
  if (index < ALARM) return "Healthy";
  return index === COUNT - 1 ? "Failed" : "Alarm raised";
}

const times = (value: number) => (value < 10 ? value.toFixed(1) : Math.round(value).toString());
const words = profile.headline.join(" ").split(" ");
/** The last word is the size of the sky, the rest leads up to it. */
const giant = words.pop()!;

/** Rest width of the giant word on the font's own axis, and how far a letter may swell. */
const WIDTH_AT_REST = 112;
const SWELL = 30;

/** Widens the letters nearest the pointer and narrows the others by as much, so the word keeps its length. */
function lean(word: HTMLElement, x: number, power: number) {
  const letters = [...word.querySelectorAll<HTMLElement>("[data-letter]")];
  if (!letters.length) return;
  if (power < 0.01) {
    letters.forEach((letter) => (letter.style.fontStretch = ""));
    return;
  }
  const box = word.getBoundingClientRect();
  const pull = letters.map((_, i) => {
    const d = ((i + 0.5) / letters.length - (x - box.left) / box.width) / 0.17;
    return SWELL * Math.exp(-0.5 * d * d);
  });
  const mean = pull.reduce((a, b) => a + b, 0) / pull.length;
  letters.forEach((letter, i) => {
    letter.style.fontStretch = `${clamp(WIDTH_AT_REST + (pull[i]! - mean) * power, 75, 125).toFixed(1)}%`;
  });
}

export function Opening() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const land = useRef<HTMLCanvasElement>(null);
  const chartOnly = useRef<HTMLCanvasElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const bracket = useRef<HTMLDivElement>(null);
  const axis = useRef<HTMLParagraphElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);

  const [selected, setSelected] = useState<number | null>(null);
  /** The word stays whole for readers and crawlers until a pointer needs its letters. */
  const [split, setSplit] = useState(false);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  const live = useRef({
    runners: [] as Runner[],
    stacked: false,
    morph: 0,
    shownMorph: 0,
    born: 0,
    active: -1,
    /** the chart's camera, kept for finding the line under the pointer */
    chartView: null as Float32Array | null,
    heroView: null as Float32Array | null,
    horizon: 0,
    leaning: 0,
    pointer: { sx: 0, x: 0, y: 0, on: 0, power: 0, u: 0.5, row: 8 },
  });

  const wake = useCallback(() => live.current.runners.forEach((runner) => runner.request()), []);

  /** Everything written on or beside the chart sits where the camera puts it. */
  const label = useCallback((view: Float32Array, width: number, height: number, root: HTMLElement) => {
    live.current.chartView = view;
    const frame = root.getBoundingClientRect();
    const box = plot.current!.getBoundingClientRect();
    const dx = box.left - frame.left;
    const dy = box.top - frame.top;
    const set = (el: HTMLElement, x: number, y: number) => {
      el.style.transform = `translate3d(${(x - dx).toFixed(1)}px, ${(y - dy).toFixed(1)}px, 0)`;
    };
    labels.current!.querySelectorAll<HTMLElement>("[data-row]").forEach((el) => {
      const spot = project(view, -0.012, Number(el.dataset.row), 0, width, height);
      set(el, spot.x, spot.y);
    });
    const first = project(view, 0, 0, 0, width, height);
    const last = project(view, 1, 0, 0, width, height);
    set(axis.current!, first.x, first.y);
    axis.current!.style.width = `${last.x - first.x}px`;

    const at = (hz: number) => project(view, hz / F_MAX, COUNT - 1, 1.12, width, height);
    const [from, end] = [at(SPIKES[0]!), at(SPIKES.at(-1)!)];
    set(bracket.current!, from.x, from.y);
    bracket.current!.style.width = `${end.x - from.x}px`;
  }, []);

  useEffect(() => {
    const now = live.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stackedQuery = window.matchMedia(STACKED);
    const start = () => {
      now.runners.forEach((runner) => runner.stop());
      now.runners = [];
      now.stacked = stackedQuery.matches;
      anchor.current!.style.top = now.stacked ? `${story.current!.offsetTop}px` : "";

      const box = (root: HTMLElement) => {
        const frame = root.getBoundingClientRect();
        const p = plot.current!.getBoundingClientRect();
        return { left: p.left - frame.left, right: p.right - frame.left, top: p.top - frame.top, bottom: p.bottom - frame.top };
      };

      const flight = runTerrain(
        land.current!,
        (time, width, height) => {
          now.born ||= performance.now();
          const age = (performance.now() - now.born) / 1000;
          const rise = still.matches || now.shownMorph > 0.02 ? 1 : clamp((age - 0.15) / 2.6);
          const goal = now.stacked ? 0 : now.morph;
          // the camera glides after the scroll position instead of being bolted to it
          now.shownMorph += (goal - now.shownMorph) * (Math.abs(goal - now.shownMorph) > 0.5 ? 0.3 : 0.14);
          if (Math.abs(goal - now.shownMorph) < 0.0004) now.shownMorph = goal;
          const morph = now.shownMorph;

          const wordBox = word.current!;
          const hero = valley(width, height, headline.current!.offsetTop + wordBox.offsetTop + wordBox.offsetHeight * 0.9);
          hero.eye[0] += Math.sin(time * 0.11) * 0.5 * (1 - morph);
          const p = now.pointer;
          p.sx += (p.x - p.sx) * 0.1;
          p.power += (p.on * (morph < 0.4 ? 1 : 0) - p.power) * 0.08;
          if (now.heroView && p.power > 0.01) {
            const spot = unproject(now.heroView, p.x, p.y, width, height);
            p.u += (spot.u - p.u) * 0.14;
            p.row += (spot.row - p.row) * 0.14;
          }
          hero.eye[0] += (p.x / width - 0.5) * 0.9 * p.power;

          const travel = phase(morph, 0, 1);
          const pose = travel === 0 ? hero : mixPose(hero, chartPose(box(stage.current!), width, height), travel, 2);
          const look: Look = {
            pose,
            rise,
            day: 0,
            chart: phase(morph, 0.5, 0.96),
            active: morph > 0.7 ? now.active : -1,
            lamp: [p.u, p.row, p.power],
            time,
          };
          return { look, busy: rise < 1 || goal !== morph || p.on === 1 || p.power > 0.02 };
        },
        (view, width, height) => {
          now.heroView = view;
          const morph = now.shownMorph;
          const skyline = project(view, 0.53, COUNT - 1, 0.6, width, height).y;
          if (morph === 0) now.horizon = skyline;
          const power = morph < 0.4 && !still.matches ? now.pointer.power : 0;
          if (power > 0.01 || power !== now.leaning) {
            now.leaning = power;
            lean(word.current!, now.pointer.sx, power);
          }
          const climb = skyline - now.horizon;
          const gone = phase(morph, 0, 0.16);
          const shown = phase(morph, 0.8, 0.98);
          sky.current!.style.transform = `translate3d(0, ${climb.toFixed(1)}px, 0)`;
          sky.current!.style.opacity = String(1 - phase(morph, 0.3, 0.72));
          // the word sets behind the range like a moon
          headline.current!.style.transform = `translate3d(0, ${(climb + phase(morph, 0, 0.55) * height * 0.4).toFixed(1)}px, 0)`;
          headline.current!.style.opacity = String(1 - phase(morph, 0.42, 0.56));
          intro.current!.style.opacity = String(1 - gone);
          intro.current!.style.transform = `translate3d(0, ${gone * 40}px, 0)`;
          intro.current!.style.pointerEvents = gone > 0.5 ? "none" : "";
          if (now.stacked) return;
          story.current!.style.opacity = String(shown);
          story.current!.style.pointerEvents = shown < 0.5 ? "none" : "";
          track.current!.dataset.section = shown > 0.5 ? "work" : "";
          if (morph > 0.7) label(view, width, height, stage.current!);
        },
      );
      if (flight) now.runners.push(flight);

      if (now.stacked) {
        const chart = runTerrain(
          chartOnly.current!,
          (_, width, height) => ({
            look: { pose: chartPose(box(story.current!), width, height), rise: 1, day: 0, chart: 1, active: now.active, lamp: [0, 0, 0], time: 0 },
            busy: false,
          }),
          (view, width, height) => label(view, width, height, story.current!),
        );
        if (chart) now.runners.push(chart);
      }
    };
    start();
    const again = () => {
      for (const el of [story.current!, headline.current!, intro.current!, sky.current!]) el.removeAttribute("style");
      start();
    };
    stackedQuery.addEventListener("change", again);
    void document.fonts.ready.then(wake);
    return () => {
      stackedQuery.removeEventListener("change", again);
      now.runners.forEach((runner) => runner.stop());
      now.runners = [];
    };
  }, [label, wake]);

  const follow = useCallback(
    (progress: number) => {
      live.current.morph = clamp(progress / FORMED);
      wake();
    },
    [wake],
  );
  useEffect(() => {
    follow(scrollYProgress.get());
    live.current.shownMorph = live.current.stacked ? 0 : live.current.morph;
  }, [follow, scrollYProgress]);
  useMotionValueEvent(scrollYProgress, "change", follow);

  useEffect(() => {
    live.current.active = selected ?? -1;
    wake();
  }, [selected, wake]);

  const { status: sound, play, stop } = useBearingAudio(setSelected);
  const playing = sound === "playing";

  function point(event: PointerEvent) {
    if (event.pointerType === "touch" || live.current.stacked) return;
    const p = live.current.pointer;
    const frame = stage.current!.getBoundingClientRect();
    p.x = event.clientX - frame.left;
    p.y = event.clientY - frame.top;
    p.on = 1;
    setSplit(true);
    wake();
  }

  /** The recording whose line passes closest to the pointer. */
  function scrub(event: PointerEvent) {
    const now = live.current;
    if (playing || !now.chartView) return;
    const root = now.stacked ? story.current! : stage.current!;
    const frame = root.getBoundingClientRect();
    const { clientWidth: width, clientHeight: height } = root;
    const x = event.clientX - frame.left;
    const y = event.clientY - frame.top;
    let best = { row: -1, gap: 60 };
    for (let row = 0; row < COUNT; row++) {
      const a = project(now.chartView, 0, row, 0, width, height).x;
      const b = project(now.chartView, 1, row, 0, width, height).x;
      const u = clamp((x - a) / (b - a));
      const gap = Math.abs(project(now.chartView, u, row, sample(row, u), width, height).y - y);
      if (gap < best.gap) best = { row, gap };
    }
    setSelected(best.row < 0 ? null : best.row);
  }

  const shown = selected ?? ALARM;
  const reading = FRAMES[shown]!;

  return (
    <section ref={track} data-tone="dark" className="opening on-dark relative bg-night" aria-label="Introduction">
      <span ref={anchor} id="work" className="opening-anchor absolute" />
      <div
        ref={stage}
        className="opening-stage isolate overflow-hidden"
        onPointerMove={point}
        onPointerLeave={() => (live.current.pointer.on = 0)}
      >
        <div className="opening-hero">
          <div ref={sky} className="opening-sky absolute inset-x-0 -top-[60%] bottom-0 will-change-transform">
            <Stars className="top-[36%] h-[42%]" />
          </div>
          <div ref={headline} className="opening-headline absolute inset-x-0 will-change-transform">
            <h1>
              <span className="opening-lead wrap block">{words.join(" ")} </span>
              <span className="block overflow-visible">
                <span ref={word} className="opening-word block text-center">
                  {split ? (
                    <>
                      <span className="sr-only">{giant}</span>
                      <span aria-hidden="true">
                        {[...giant].map((letter, i) => (
                          <span key={i} data-letter="">
                            {letter}
                          </span>
                        ))}
                      </span>
                    </>
                  ) : (
                    giant
                  )}
                </span>
              </span>
            </h1>
          </div>
          <canvas ref={land} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
          <FlatRange className="absolute inset-x-0 bottom-0 h-3/5 w-full" />

          <div
            ref={intro}
            onFocus={() => {
              if (!live.current.stacked && live.current.morph > 0.1) window.scrollTo({ top: 0 });
            }}
            className="absolute inset-x-0 bottom-0"
          >
            <div className="opening-floor pointer-events-none absolute inset-x-0 bottom-0" />
            <div className="wrap relative grid gap-x-10 gap-y-5 pb-6 pt-2 md:grid-cols-12 md:items-end md:gap-y-7 md:pb-9">
              <div className="md:col-span-7 lg:col-span-6">
                <p className="type-lead max-w-[37rem] max-md:text-[1.0625rem] max-md:leading-[1.45]">{profile.intro}</p>
                <p className="opening-extra type-small mt-3 text-ink-soft">{profile.focus}</p>
              </div>
              <div className="md:col-span-5 lg:col-span-6 lg:justify-self-end">
                <div className="opening-actions flex flex-wrap gap-3">
                  <ButtonLink href="#work" ground="light">
                    View my work
                    <ArrowDown size={18} className="max-sm:hidden" aria-hidden="true" />
                  </ButtonLink>
                  <ResumeButton ground="quiet" />
                </div>
                <div className="opening-extra type-small mt-2 flex gap-6 md:mt-4">
                  <a href={profile.github} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 hover:text-amber">
                    <GitHubMark size={19} /> GitHub
                  </a>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 hover:text-amber">
                    <LinkedInMark size={18} /> LinkedIn
                  </a>
                  <p className="hidden min-h-11 items-center text-ink-soft xl:flex">The hills are real data. Scroll down to see.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={story}
          onFocus={() => {
            if (!live.current.stacked && live.current.morph < 0.98) anchor.current?.scrollIntoView();
          }}
          className="opening-story"
        >
          <canvas ref={chartOnly} className="opening-chart pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
          <div className="wrap relative grid h-full grid-rows-[minmax(14rem,1fr)_auto] gap-x-12 gap-y-6 pb-6 pt-16 md:grid-cols-12 md:grid-rows-1 md:py-0">
            <div className="relative order-first md:order-last md:col-span-7">
              <div
                ref={plot}
                onPointerMove={scrub}
                onPointerDown={scrub}
                onPointerLeave={() => !playing && setSelected(null)}
                className="absolute bottom-9 left-[2.6rem] right-0 top-3 touch-pan-y md:-right-6 md:bottom-[11%] md:left-[2.5rem] md:top-[22%]"
              >
                <div ref={labels}>
                  {LABELLED.map((index) => (
                    <span key={index} data-row={index} className="absolute left-0 top-0">
                      <span
                        className={`type-small absolute right-2 -translate-y-1/2 whitespace-nowrap md:right-3 ${
                          index >= ALARM ? "text-rhodo-light" : "text-ink-soft"
                        }`}
                      >
                        {index === ALARM ? "Alarm" : `Day ${Number(FRAMES[index]!.day.toFixed(1))}`}
                      </span>
                    </span>
                  ))}
                </div>
                <div ref={bracket} className="absolute left-0 top-0 hidden text-amber md:block">
                  {SPIKES.map((hz) => (
                    <span
                      key={hz}
                      className="absolute bottom-0 h-3 w-px bg-current"
                      style={{ left: `${((hz - SPIKES[0]!) / (SPIKES.at(-1)! - SPIKES[0]!)) * 100}%` }}
                    />
                  ))}
                  <span className="absolute bottom-3 h-px w-full bg-current" />
                  <p className="type-small absolute bottom-5 right-0 w-[15rem] text-right">
                    Spikes 230 Hz apart, from rollers hitting a damaged outer ring.
                  </p>
                </div>
                <p ref={axis} className="type-small absolute left-0 top-0 flex justify-between pt-2 text-ink-soft md:pt-4">
                  <span>0 Hz</span>
                  <span className="sm:hidden">Frequency</span>
                  <span className="hidden sm:inline">Vibration frequency</span>
                  <span>6,500 Hz</span>
                </p>
              </div>
            </div>

            <div className="md:col-span-5 md:self-center">
              <h2 className="opening-title">These hills are a failing bearing.</h2>
              <p className="type-body mt-4 max-w-[33rem] text-ink-soft md:mt-6">
                Each line is one second of vibration from a NASA test, split into its frequencies. The nearest one is from the start, and the farthest is from 6.8 days later, when the bearing failed. The pink lines begin where{" "}
                <strong className="font-semibold text-ink">{projects.bearing.name}</strong>, a pipeline I wrote in Python, raised the alarm, 3.1 days before the end.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 md:mt-7">
                <button
                  type="button"
                  onClick={playing ? stop : play}
                  disabled={sound === "loading"}
                  className={buttonClass("light")}
                >
                  {playing ? <Square size={16} fill="currentColor" aria-hidden="true" /> : <Play size={17} fill="currentColor" aria-hidden="true" />}
                  {playing ? "Stop" : sound === "loading" ? "Loading" : "Hear it fail"}
                </button>
                <ButtonLink href={to(`/work/${projects.bearing.slug}/`)} ground="quiet">
                  Read the case study
                </ButtonLink>
              </div>
              {sound === "failed" && (
                <p role="alert" className="type-small mt-3 text-rhodo-light">
                  The recording didn’t load. Check your connection and try again.
                </p>
              )}

              <div className="mt-7 hidden max-w-[30rem] md:block">
                <div className="flex items-baseline justify-between">
                  <p className="type-heading tabular-nums">Day {reading.day.toFixed(1)}</p>
                  <p className={`type-small ${shown >= ALARM ? "text-rhodo-light" : "text-ink-soft"}`}>{status(shown)}</p>
                </div>
                <input
                  type="range"
                  min={0}
                  max={COUNT - 1}
                  value={shown}
                  onChange={(event) => setSelected(event.currentTarget.valueAsNumber)}
                  onBlur={() => !playing && setSelected(null)}
                  aria-label="Recording"
                  aria-valuetext={`Day ${reading.day.toFixed(1)}, ${status(shown)}, vibration ${reading.rms.toFixed(2)} g`}
                  className="opening-slider mt-3 block w-full"
                  style={{ "--alarm": `${(ALARM / (COUNT - 1)) * 100}%` } as CSSProperties}
                />
                <p className="type-small mt-3 flex justify-between text-ink-soft tabular-nums">
                  <span>
                    Vibration <span className="text-ink">{reading.rms.toFixed(2)} g</span>
                  </span>
                  <span>
                    Health index <span className="text-ink">{times(reading.hi)}×</span> the alarm limit
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
