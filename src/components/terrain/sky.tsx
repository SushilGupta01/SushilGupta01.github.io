import { COUNT, spectrumPath } from "./data";

/** A small seeded generator, so the server and the browser agree on where the stars are. */
function stars(count: number, seed: number) {
  let s = seed;
  const next = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: count }, () => {
    const x = next() * 100;
    const y = next() ** 1.35 * 100;
    const size = next() ** 4;
    return { x: x.toFixed(2), y: y.toFixed(2), r: (0.5 + size * 1.1).toFixed(2), o: ((0.25 + size * 0.75) * (1 - y / 125)).toFixed(2) };
  });
}
const field = stars(170, 20040212);

export function Stars({ className = "" }: { className?: string }) {
  return (
    <svg className={`absolute inset-x-0 top-0 w-full ${className}`} aria-hidden="true">
      {field.map((star, i) => (
        <circle
          key={i}
          cx={`${star.x}%`}
          cy={`${star.y}%`}
          r={star.r}
          fill="#dff3f0"
          opacity={star.o}
          className={i % 9 === 0 ? "star" : undefined}
          style={i % 9 === 0 ? { animationDelay: `${-(i % 7)}s` } : undefined}
        />
      ))}
    </svg>
  );
}

/** Drawn ridges for browsers without WebGL 2 or JavaScript. Hidden everywhere else. */
export function FlatRange({ className = "" }: { className?: string }) {
  const rows = [COUNT - 1, 20, 16, 11, 6, 1];
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="none" className={`flat-range ${className}`} aria-hidden="true">
      {rows.map((row, i) => (
        <g key={row} transform={`translate(${-12 - i * 4} ${i * 13 - 12}) scale(${1.1 + i * 0.05} ${1 - i * 0.05})`}>
          <path d={`${spectrumPath(row)}L240,220L0,220Z`} fill={["#7c3340", "#48303b", "#223039", "#12262d", "#0b1b20", "#07141a"][i]} />
          <path d={spectrumPath(row)} fill="none" stroke={i < 3 ? "#ff8e78" : "#7fc4ba"} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  );
}
