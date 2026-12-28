import { Plot, type Point } from "./plot";

/** Loss after each epoch, from the training log in the project’s notebook. */
const train = [3.6149, 2.8225, 2.5128, 2.2898, 2.1177, 1.9706, 1.8445, 1.5899, 1.4786, 1.3948, 1.2471, 1.1923, 1.1515, 1.0699, 1.0432, 1.023, 0.9798, 0.9663, 0.9549, 0.9352];
const held = [3.1223, 2.9152, 2.8574, 2.8538, 2.8561, 2.8951, 2.9456, 2.9443, 3.0032, 3.0538, 3.0903, 3.1265, 3.1691, 3.1986, 3.2161, 3.2472, 3.2631, 3.2752, 3.2879, 3.298];
const line = (values: number[]) => values.map((v, i): Point => [i + 1, v]);

export function LossChart() {
  return (
    <Plot
      title="Loss after each pass through the data"
      summary="Training loss falls steadily from 3.61 to 0.94 over 20 epochs. Loss on unseen photos reaches its lowest, 2.85, at epoch 4 and then climbs to 3.30."
      rest="Lower is better"
      read={(i) => `Epoch ${i + 1}: ${held[i]!.toFixed(2)} on unseen photos, ${train[i]!.toFixed(2)} on training photos`}
      series={[
        { name: "Unseen photos", points: line(held), stroke: "stroke-rhodo", width: 2.5, label: { at: 10, side: "above" } },
        { name: "Training photos", points: line(train), stroke: "stroke-ink", width: 2, label: { at: 10, side: "below" } },
      ]}
      x={[1, 20]}
      y={[0.5, 4]}
      xTicks={[
        { at: 1, text: "Epoch 1" },
        { at: 10, text: "10" },
        { at: 20, text: "20" },
      ]}
      yTicks={[1, 2, 3, 4].map((v) => ({ at: v, text: String(v) }))}
      markers={[{ at: 4, text: "Best model", flag: true }]}
      className="h-72 md:h-96"
    />
  );
}
