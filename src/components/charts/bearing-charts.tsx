import data from "../../data/generated/bearing.json";
import { Plot, type Point } from "./plot";

const names: Record<string, string> = {
  "T1-B3": "Test 1, bearing 3",
  "T1-B4": "Test 1, bearing 4",
  "T2-B1": "Test 2, bearing 1",
  "T3-B3": "Test 3, bearing 3",
};

const grid = "mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2";
const multiple = (log: number) => {
  const value = 10 ** log;
  return value < 10 ? value.toFixed(1) : Math.round(value).toLocaleString("en-GB");
};

export function HealthCharts() {
  return (
    <div className={grid}>
      {data.health.map((bearing) => {
        const points = bearing.x.map((bin, i): Point => [(bin / (bearing.bins - 1)) * bearing.days, bearing.y[i]!]);
        return (
          <Plot
            key={bearing.id}
            title={names[bearing.id]}
            summary={`Health index of ${names[bearing.id]} over ${bearing.days.toFixed(0)} days. The alarm came on day ${bearing.alarmDay.toFixed(1)}, ${bearing.leadDays} days before failure.`}
            rest={`Failed on day ${bearing.days.toFixed(1)}, ${bearing.leadDays} days after the alarm.`}
            read={(i) => `Day ${points[i]![0].toFixed(1)}: ${multiple(points[i]![1])}× the alarm limit`}
            series={[{ name: "Health index", points, stroke: "stroke-ice", width: 1.75 }]}
            x={[0, bearing.days]}
            y={[-1.2, 3.6]}
            xTicks={[
              { at: 0, text: "Day 0" },
              { at: bearing.days, text: `Day ${bearing.days.toFixed(1)}` },
            ]}
            yTicks={[
              { at: 0, text: "Limit" },
              { at: 1, text: "10×" },
              { at: 2, text: "100×" },
              { at: 3, text: "1,000×" },
            ]}
            band={{ from: bearing.days * 0.05, to: bearing.days * 0.5, text: "Learns normal here" }}
            limit={0}
            markers={[{ at: bearing.alarmDay, text: "Alarm", flag: true }]}
          />
        );
      })}
    </div>
  );
}

const decode = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

const parts: Record<string, string> = {
  BPFI: "inner ring",
  BPFO: "outer ring",
  FTF: "cage, which carries a damaged roller round",
};

export function EnvelopeCharts() {
  return (
    <div className={grid}>
      {data.envelope.map((bearing) => {
        const facts = data.health.find((h) => h.id === bearing.id)!;
        const bytes = decode(bearing.y);
        const hz = (i: number) => (i / (bearing.n - 1)) * bearing.fMax;
        const points = Array.from(bytes, (v, i): Point => [hz(i), v / 255]);
        return (
          <Plot
            key={bearing.id}
            title={`${facts.mode} (${names[bearing.id]!.toLowerCase()})`}
            summary={`Envelope spectrum of ${names[bearing.id]}. The peak at ${facts.peakHz.toFixed(1)} Hz matches the ${parts[facts.signature]} rate of ${facts.expectedHz.toFixed(1)} Hz.`}
            rest={`Peak at ${facts.peakHz.toFixed(1)} Hz, ${facts.ratio.toFixed(1)}× its surroundings. Expected: ${facts.expectedHz.toFixed(1)} Hz.`}
            read={(i) => `${hz(i).toFixed(0)} Hz: ${Math.round(points[i]![1] * 100)}% of the tallest peak`}
            series={[{ name: "Envelope spectrum", points, stroke: "stroke-ice", width: 1.5 }]}
            x={[0, bearing.fMax]}
            y={[0, 1.18]}
            xTicks={[
              { at: 0, text: "0 Hz" },
              { at: 250, text: "250 Hz" },
              { at: 500, text: "500 Hz" },
            ]}
            yTicks={[]}
            markers={[{ at: facts.peakHz, text: parts[facts.signature]!.split(",")[0]!, flag: true }]}
            className="h-44"
          />
        );
      })}
    </div>
  );
}

export function RemainingLifeCharts() {
  return (
    <>
      <ul className="type-small mt-14 flex flex-wrap gap-x-7 gap-y-2">
        <Key line="border-ink">Truth</Key>
        <Key line="border-rhodo">Random forest</Key>
        <Key line="border-dashed border-ink/50">Simple guess</Key>
      </ul>
      <div className={grid.replace("mt-10", "mt-6")}>
      {data.rul.map((bearing) => {
        const line = (values: number[]) => bearing.t.map((t, i): Point => [t, values[i]!]);
        const forest = line(bearing.forest);
        const top = Math.max(...bearing.forest, ...bearing.naive, ...bearing.truth) * 1.12;
        const step = top > 350 ? 200 : 100;
        return (
          <Plot
            key={bearing.id}
            title={names[bearing.id]}
            summary={`Hours of life left after the alarm on ${names[bearing.id]}: the truth, the random forest’s estimate and the simple guess.`}
            rest="Hours left, from the alarm to the failure"
            read={(i) =>
              `${Math.round(bearing.t[i]!)} h after the alarm. True ${Math.round(bearing.truth[i]!)} h, forest ${Math.round(bearing.forest[i]!)} h, guess ${Math.round(bearing.naive[i]!)} h`
            }
            series={[
              { name: "Random forest", points: forest, stroke: "stroke-rhodo", width: 2.25 },
              { name: "Truth", points: line(bearing.truth), stroke: "stroke-ink", width: 2 },
              { name: "Simple guess", points: line(bearing.naive), stroke: "stroke-ink/40", width: 2, dash: "5 5" },
            ]}
            x={[0, bearing.life]}
            y={[0, top]}
            xTicks={[
              { at: 0, text: "Alarm" },
              { at: bearing.life, text: "Failure" },
            ]}
            yTicks={[0, step, step * 2].filter((v) => v < top).map((v) => ({ at: v, text: `${v} h` }))}
          />
        );
      })}
      </div>
    </>
  );
}

function Key({ line, children }: { line: string; children: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className={`w-7 border-t-[3px] ${line}`} />
      {children}
    </li>
  );
}

const errors = [
  { name: "Random forest", percent: 36, hours: 76.7 },
  { name: "Exponential fit", percent: 82, hours: 186.1 },
  { name: "Simple guess", percent: 89, hours: 130.8 },
];

export function ErrorBars() {
  return (
    <table className="type-body mt-10 w-full max-w-[46rem] text-left">
      <caption className="mb-3 text-left font-semibold">Average error on a bearing the model never saw</caption>
      <thead className="type-small text-ink-soft">
        <tr>
          <th className="w-[8.5rem] font-normal sm:w-[11rem]">Model</th>
          <th className="font-normal">Share of the life left at the alarm</th>
          <th className="w-20 text-right font-normal">Hours</th>
        </tr>
      </thead>
      <tbody>
        {errors.map((row, i) => (
          <tr key={row.name} className="border-t border-ink/20">
            <th className="py-3 font-medium">{row.name}</th>
            <td>
              <span className="flex items-center gap-3">
                <span className={`h-4 ${i === 0 ? "bg-rhodo" : "bg-ink/30"}`} style={{ width: `${row.percent * 0.8}%` }} />
                {row.percent}%
              </span>
            </td>
            <td className="text-right">{row.hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
