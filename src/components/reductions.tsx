/** How much of the photo survives each step, drawn to scale: the bars are honest widths. */
const squeeze = [
  { count: 150528, size: "150,528 numbers", what: "The photo: 224 × 224 pixels in red, green and blue" },
  { count: 2048, size: "2,048 numbers", what: "ResNet50’s summary of it. I used the version trained on ImageNet and kept it frozen" },
  { count: 512, size: "512 numbers", what: "What the decoder gets to look at while it writes" },
];

export function Squeeze() {
  return (
    <figure className="mt-12">
      <ol>
        {squeeze.map((step, i) => (
          <li key={step.count} className="pt-6 first:pt-0">
            <span className={`block h-14 md:h-20 ${i === 0 ? "bg-ink" : "bg-amber"}`} style={{ width: `${(step.count / 150528) * 100}%` }} />
            <p className="mt-3 md:flex md:items-baseline md:gap-5">
              <span className="type-heading block whitespace-nowrap">{step.size}</span>
              <span className="type-body text-ink-soft">{step.what}</span>
            </p>
          </li>
        ))}
      </ol>
      <figcaption className="type-body mt-10 max-w-[44rem]">
        The bars are to scale. From those 512 numbers, a three-layer Transformer decoder with eight attention heads picks
        one word at a time from the 5,194 it knows, and keeps its three best drafts as it goes.
      </figcaption>
    </figure>
  );
}

const funnel = [
  { amount: "20,480", unit: "readings", detail: "One second of raw vibration" },
  { amount: "21", unit: "features", detail: "Things like loudness, spikiness and the energy in each frequency band" },
  { amount: "1", unit: "health index", detail: "How far the reading is from this bearing’s healthy state, using PCA" },
];

export function Funnel() {
  return (
    <div className="mt-12 md:mt-16">
      <ol className="flex flex-col gap-y-6 md:flex-row md:items-end md:gap-x-10">
        {funnel.map((step, i) => (
          <li key={step.unit} className={["md:flex-[2.4]", "md:flex-[1.2]", "md:flex-1"][i]}>
            <p className="text-[clamp(4.2rem,10.6vw,13rem)] font-[700] leading-[0.88] tracking-[-0.042em] [font-stretch:114%]">
              {step.amount}
            </p>
            <p className="type-heading mt-4">{step.unit}</p>
            <p className="type-small mt-1 text-ink-soft md:min-h-[4.5em]">{step.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
