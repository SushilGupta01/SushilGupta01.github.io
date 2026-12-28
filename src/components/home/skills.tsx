import { useRef, useState, type PointerEvent } from "react";
import { skills, skillSources, type SkillSource } from "../../content";
import { Title } from "../ui/title";

const sources = Object.entries(skillSources) as [SkillSource, string][];

export function Skills() {
  const [picked, setPicked] = useState<SkillSource | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const used = skills.flatMap((group) => group.items).filter((item) => picked && item.in?.includes(picked)).length;

  function shine(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const box = wall.current!.getBoundingClientRect();
    wall.current!.style.setProperty("--x", `${event.clientX - box.left}px`);
    wall.current!.style.setProperty("--y", `${event.clientY - box.top}px`);
  }

  return (
    <section data-tone="dark" data-section="about" className="section on-dark overflow-hidden bg-linear-to-b from-dusk to-slate" onPointerMove={shine}>
      <div className="wrap">
        <Title>What I work with</Title>
        <p className="type-lead mt-6 max-w-[40rem] text-ink-soft" aria-live="polite">
          {picked
            ? `I used ${used} of these in the ${skillSources[picked]} ${picked === "identifyou" || picked === "valuekare" ? "internship" : "project"}.`
            : "Pick a project or internship to see what I used in it."}
        </p>

        <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Show skills used in">
          {sources.map(([key, name]) => (
            <button
              key={key}
              type="button"
              aria-pressed={picked === key}
              onClick={() => setPicked(picked === key ? null : key)}
              className="skill-source"
            >
              {name}
            </button>
          ))}
        </div>

        <div ref={wall} className="wall mt-12 md:mt-16" data-picked={picked ?? undefined}>
          <dl className="text-[#6d8f92]">
            {skills.map(({ group, items }) => (
              <div key={group} className="grid gap-x-12 border-t border-line py-5 md:grid-cols-12 md:py-6">
                <dt className="type-body pt-[0.35em] text-ink-soft md:col-span-2">{group}</dt>
                <dd className="wall-words md:col-span-10">
                  <Words items={items} picked={picked} />
                </dd>
              </div>
            ))}
          </dl>
          <div className="wall-lamp text-[#fff1d8]" aria-hidden="true">
            {skills.map(({ group, items }) => (
              <div key={group} className="grid gap-x-12 border-t border-ink-soft py-5 md:grid-cols-12 md:py-6">
                <span className="type-body pt-[0.35em] md:col-span-2">{group}</span>
                <span className="wall-words md:col-span-10">
                  <Words items={items} picked={null} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Words({ items, picked }: { items: (typeof skills)[number]["items"]; picked: SkillSource | null }) {
  return items.map((item, i) => (
    <span key={item.name}>
      <span className="skill" data-used={(picked && item.in?.includes(picked)) || undefined}>
        {item.name}
        {i < items.length - 1 && ","}
      </span>{" "}
    </span>
  ));
}
