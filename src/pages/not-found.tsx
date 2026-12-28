import { RangeScene } from "../components/scenes";
import { buttonClass } from "../components/ui/links";
import { to } from "../lib/paths";

export default function NotFound() {
  return (
    <section data-tone="dark" className="on-dark relative isolate min-h-svh overflow-hidden bg-night pt-32 md:pt-[17svh]">
      <div className="absolute inset-0 -z-10">
        <RangeScene />
      </div>
      <div className="wrap">
        <h1 className="type-display">Nothing out here.</h1>
        <p className="type-lead mt-6">This page doesn’t exist, or it has moved.</p>
        <a href={to("/")} className={`mt-8 ${buttonClass("light")}`}>
          Back to the start
        </a>
      </div>
    </section>
  );
}
