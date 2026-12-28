import { CaseStudy, Chapter } from "../components/case-study";
import { EnvelopeCharts, ErrorBars, HealthCharts, RemainingLifeCharts } from "../components/charts/bearing-charts";
import { Funnel } from "../components/reductions";
import { RangeScene } from "../components/scenes";
import { projects } from "../content";

export default function Bearing() {
  return (
    <CaseStudy
      project={projects.bearing}
      headline="Four bearings failed. All four were flagged days ahead."
      measure="17ch"
      scene={<RangeScene />}
      note="The range is one of them: 26 recordings from start to failure. The flag marks the alarm."
    >
      <Chapter
        title="The problem"
        wide={<Funnel />}
      >
        <p className="type-lead">
          A worn bearing changes how a machine shakes long before anyone would notice. I wanted to see if software could pick that up early enough to be useful, and tell which part was damaged.
        </p>
        <p>
          The data comes from a NASA experiment. Four bearings shared a shaft at 2,000 RPM under a 6,000 lb load until something failed, and they ran it three times. That gave me 9,461 one-second recordings from 12 bearings, four of which failed.
        </p>
      </Chapter>

      <Chapter title="Raising the alarm" wide={<HealthCharts />}>
        <p>
          The monitor first learns what normal looks like for each bearing. After that, one number says how unusual the latest recording is. The alarm only goes off after three unusual readings in a row, so a single knock doesn’t trigger it.
        </p>
        <p>
          The alarms came between 3.1 and 20.1 days before failure, with a median of 9.6. In all three tests, the first bearing to be flagged was one that went on to fail. The scale below is logarithmic, so each step up means ten times more unusual.
        </p>
        <p className="text-ink-soft">
          The high values at the start are the rig running in, so I don’t count them. The long straight stretches in test 1 are gaps in the recordings, when the rig was stopped and restarted.
        </p>
      </Chapter>

      <Chapter title="Naming the broken part" wide={<EnvelopeCharts />}>
        <p>
          Every time a roller passes a damaged spot, it makes a tiny click. How often it clicks depends on which part is damaged, and you can work out each rate from the bearing’s geometry. So I filter the signal down to the clicks and look for a peak at one of those rates.
        </p>
        <p>
          With all the data after the alarm, this named the right part all four times. The outer-ring peaks are at 230.5 Hz and not the textbook 236.4, because real rollers slip a little. The search allows for that.
        </p>
      </Chapter>

      <Chapter
        title="Estimating the time left"
        wide={
          <>
            <ErrorBars />
            <RemainingLifeCharts />
          </>
        }
      >
        <p>
          Once the alarm goes off, how long does the bearing have? I trained on three of the failed bearings, tested on the fourth, and repeated that for each one. A random forest was off by 36% on average. A simple guess (a typical lifetime minus the time already gone) was off by 89%.
        </p>
        <p>
          So the model beats the guess, but it still isn’t good. In the plots below, the pink line should follow the white one, and often it doesn’t. Three failures isn’t much to learn from.
        </p>
      </Chapter>

      <Chapter title="Where it falls short">
        <ul className="space-y-4">
          <li>
            <strong className="font-semibold">It depends on the healthy window.</strong> When it learns from 5% to 50% of each run, there are no early false alarms. If I shorten that to 30%, 4 of the 8 healthy bearings set one off. I also picked the window after looking at these same tests, which isn’t a fair way to choose it.
          </li>
          <li>
            <strong className="font-semibold">The early diagnosis is weaker.</strong> At the first confirmed sign of damage, it got only 2 of 4 right. Bearings on the same shaft pick up each other’s vibration.
          </li>
          <li>
            <strong className="font-semibold">Real machines change speed.</strong> This rig ran at one speed. On a real machine I’d have to adjust the features for speed and load first.
          </li>
        </ul>
      </Chapter>

      <Chapter title="What I’d do next">
        <p>
          I’d give a range for the remaining life instead of one number, and train on more failures. In a live system, the healthy window would have to be a fixed number of days after installation, because nobody knows in advance how long a machine will last.
        </p>
      </Chapter>
    </CaseStudy>
  );
}
