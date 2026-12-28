import { RotateCcw } from "lucide-react";
import { useState } from "react";
import data from "../../data/generated/captions.json";

interface Step {
  w: string;
  p: number;
  alts: { w: string; p: number; then?: string }[];
}

const steps: Step[] = data.steps;
/** Words with alternatives worth reading. The rest still show their confidence. */
const OPEN = [2, 4, 5, 6, 7, 9];
const FIRST = 4;

const percent = (p: number) => `${Math.round(p * 100)}%`;

/** `home` prints the sentence as large as the photo it belongs to. */
export function CaptionExplorer({ home, children }: { home?: boolean; children?: React.ReactNode }) {
  const [index, setIndex] = useState(FIRST);
  const [choice, setChoice] = useState<string | null>(null);

  const step = steps[index]!;
  const rewritten = step.alts.find((alt) => alt.w === choice)?.then?.split(" ");
  const words = rewritten ?? steps.map((s) => s.w);

  function open(i: number) {
    setIndex(i);
    setChoice(null);
  }

  return (
    <div className={home ? "caption-home" : ""}>
      <p
        className={`caption-sentence ${home ? "" : "type-title min-h-[4.9em] sm:min-h-[3.92em]"}`}
        data-long={words.join(" ").length > 48 || undefined}
        aria-live="polite"
      >
        {words.map((word, i) => {
          const original = !rewritten || i < index;
          const fork = rewritten && i === index;
          if (original && OPEN.includes(i)) {
            return (
              <span key={`${i}-${word}`}>
                <button
                  type="button"
                  onClick={() => open(i)}
                  aria-pressed={i === index && !rewritten}
                  aria-label={`${word}, ${percent(steps[i]!.p)} sure. Show alternatives`}
                  className="caption-word"
                  style={{ "--p": steps[i]!.p } as React.CSSProperties}
                >
                  {word}
                </button>{" "}
              </span>
            );
          }
          return (
            <span key={`${choice}-${i}-${word}`}>
              <span
                className={original ? "caption-word" : `caption-new ${fork ? "text-amber" : ""}`}
                style={{ "--p": steps[i]?.p ?? 0, "--delay": `${Math.max(0, i - index) * 70}ms` } as React.CSSProperties}
              >
                {word}
              </span>{" "}
            </span>
          );
        })}
      </p>

      <div className={`mt-10 grid gap-x-14 gap-y-10 md:mt-14 ${home ? "md:w-[46%] xl:w-[43%]" : "xl:grid-cols-2"}`}>
        <div>
          <p className="type-small text-ink-soft">
            {rewritten ? (
              <>
                This is what it would have written with “{choice}”.{" "}
                <button type="button" onClick={() => setChoice(null)} className="link inline-flex items-center gap-1.5 text-ink">
                  <RotateCcw size={14} aria-hidden="true" /> Put it back
                </button>
              </>
            ) : (
              <>Words it considered for “{step.w}”. Try another one.</>
            )}
          </p>
          <ul className="mt-3">
            {step.alts.map((alt) => {
              const current = choice ? alt.w === choice : alt.w === step.w;
              return (
                <li key={alt.w}>
                  <button
                    type="button"
                    aria-pressed={current}
                    onClick={() => setChoice(alt.then ? alt.w : null)}
                    className="caption-option type-heading"
                    style={{ "--p": alt.p } as React.CSSProperties}
                  >
                    <span>{alt.w}</span>
                    <span className="type-small">{percent(alt.p)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
