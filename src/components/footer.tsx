import { profile } from "../content";
import healthy from "../data/generated/healthy.json";
import { OutLink } from "./ui/links";

const HEIGHT = 40;

/** Half a second of a healthy bearing: each point is the lowest and highest reading in 1.25 ms. */
const wave = (() => {
  const mid = HEIGHT / 2;
  const up = healthy.hi.map((v, i) => `${i},${(mid - v * mid).toFixed(1)}`);
  const down = healthy.lo.map((v, i) => `${i},${(mid - v * mid).toFixed(1)}`).reverse();
  return `M${up.join("L")}L${down.join("L")}Z`;
})();

export function Footer() {
  return (
    <footer data-tone="dark" className="on-dark bg-night text-ink-soft relative">
      <svg
        viewBox={`0 0 ${healthy.hi.length - 1} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="block h-8 w-full fill-line"
        aria-hidden="true"
      >
        <path d={wave} />
      </svg>
      <div className="wrap type-small flex flex-col gap-x-10 gap-y-3 pb-8 pt-5 md:flex-row md:items-baseline md:justify-between">
        <p>
          The line above is half a second of vibration from a healthy bearing.
        </p>
        <div className="flex flex-wrap items-baseline gap-x-7 gap-y-3">
          <OutLink href={profile.github}>GitHub</OutLink>
          <OutLink href={profile.linkedin}>LinkedIn</OutLink>
          <p>© 2026 {profile.name}</p>
        </div>
      </div>
    </footer>
  );
}
