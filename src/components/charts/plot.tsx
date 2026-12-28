import { useState, type PointerEvent, type ReactNode } from "react";

export type Point = readonly [x: number, y: number];

export interface Series {
  name: string;
  points: readonly Point[];
  /** Tailwind stroke class */
  stroke: string;
  width?: number;
  dash?: string;
  /** where to print the name: index into `points`, and which side of the line */
  label?: { at: number; side: "above" | "below" };
}

interface Tick {
  at: number;
  text: string;
}

interface Props {
  title: ReactNode;
  /** what a screen reader hears instead of the drawing */
  summary: string;
  series: Series[];
  x: [number, number];
  y: [number, number];
  xTicks: Tick[];
  yTicks: Tick[];
  band?: { from: number; to: number; text: string };
  /** vertical markers; `flag` plants the site’s pink flag */
  markers?: { at: number; text: string; flag?: boolean }[];
  /** horizontal reference */
  limit?: number;
  /** text under the title while pointing at the plot */
  read: (index: number) => ReactNode;
  rest: ReactNode;
  className?: string;
}

/**
 * A small line chart. Lines are stretched SVG, all text is HTML, so it stays sharp and legible at any width.
 * The first series drives the crosshair.
 */
export function Plot(props: Props) {
  const { title, summary, series, x, y, xTicks, yTicks, band, markers = [], limit, read, rest, className = "h-56" } = props;
  const [index, setIndex] = useState<number | null>(null);
  const px = (v: number) => ((v - x[0]) / (x[1] - x[0])) * 100;
  const py = (v: number) => (1 - (v - y[0]) / (y[1] - y[0])) * 100;
  const main = series[0]!.points;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const target = x[0] + ((event.clientX - box.left) / box.width) * (x[1] - x[0]);
    let best = 0;
    main.forEach((p, i) => {
      if (Math.abs(p[0] - target) < Math.abs(main[best]![0] - target)) best = i;
    });
    setIndex(best);
  }

  return (
    <figure className="min-w-0">
      <figcaption>
        <p className="font-semibold tracking-tight">{title}</p>
        <p className="type-small min-h-[2.9em] text-ink-soft sm:min-h-[1.45em]">{index === null ? rest : read(index)}</p>
      </figcaption>
      <div className="mt-3 grid grid-cols-[auto_1fr] gap-x-2">
        <div className={`type-small relative w-12 text-right text-ink-soft ${className}`} aria-hidden="true">
          {yTicks.map((tick) => (
            <span key={tick.at} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${py(tick.at)}%` }}>
              {tick.text}
            </span>
          ))}
        </div>
        <div
          role="img"
          aria-label={summary}
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={() => setIndex(null)}
          className={`relative touch-pan-y ${className}`}
        >
          {band && (
            <span className="absolute inset-y-0 bg-ink/6" style={{ left: `${px(band.from)}%`, width: `${px(band.to) - px(band.from)}%` }}>
              <span className="type-small absolute inset-x-2 top-1 leading-tight text-ink-soft">{band.text}</span>
            </span>
          )}
          {yTicks.map((tick) => (
            <span key={tick.at} className="absolute inset-x-0 h-px bg-ink/12" style={{ top: `${py(tick.at)}%` }} />
          ))}
          {limit !== undefined && <span className="absolute inset-x-0 h-px bg-ink" style={{ top: `${py(limit)}%` }} />}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {[...series].reverse().map((s) => (
              <polyline
                key={s.name}
                points={s.points.map((p) => `${px(p[0]).toFixed(2)},${py(p[1]).toFixed(2)}`).join(" ")}
                className={`fill-none ${s.stroke}`}
                strokeWidth={s.width ?? 2}
                strokeDasharray={s.dash}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {markers.map((marker) => (
            <span key={marker.text} className="absolute inset-y-0 w-px bg-ink" style={{ left: `${px(marker.at)}%` }}>
              {marker.flag && <span className="absolute left-px top-0 h-3 w-[1.15rem] bg-rhodo" />}
              <span
                className={`type-small absolute whitespace-nowrap ${marker.flag ? "top-3.5" : "top-0"} ${
                  px(marker.at) > 62 ? "right-1.5" : "left-1.5"
                }`}
              >
                {marker.text}
              </span>
            </span>
          ))}
          {series.map(
            (s) =>
              s.label && (
                <span
                  key={s.name}
                  className="type-small absolute whitespace-nowrap font-semibold"
                  style={{
                    left: `${px(s.points[s.label.at]![0])}%`,
                    top: `${py(s.points[s.label.at]![1])}%`,
                    transform: s.label.side === "above" ? "translateY(-135%)" : "translateY(35%)",
                  }}
                >
                  {s.name}
                </span>
              ),
          )}
          {index !== null && (
            <span className="pointer-events-none absolute inset-y-0 w-px bg-rhodo" style={{ left: `${px(main[index]![0])}%` }}>
              {series.map((s) => (
                <span
                  key={s.name}
                  className="absolute -left-1 size-[9px] -translate-y-1/2 rounded-full bg-rhodo ring-2 ring-night"
                  style={{ top: `${py((s.points[index] ?? s.points.at(-1)!)[1])}%` }}
                />
              ))}
            </span>
          )}
        </div>
        <span />
        <div className="type-small relative mt-2 h-6 text-ink-soft" aria-hidden="true">
          {xTicks.map((tick) => {
            const at = px(tick.at);
            return (
              <span
                key={tick.at}
                className={`absolute whitespace-nowrap ${at > 94 ? "-translate-x-full" : at > 4 ? "-translate-x-1/2" : ""}`}
                style={{ left: `${at}%` }}
              >
                {tick.text}
              </span>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
