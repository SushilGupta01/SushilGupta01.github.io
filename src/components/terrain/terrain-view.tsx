import { useEffect, useRef, type RefObject } from "react";
import { clamp, COUNT } from "./data";
import { aim, unproject, type Pose } from "./engine";
import { runTerrain, type Runner } from "./run";
import { FlatRange } from "./sky";

/** The camera at the foot of the range, looking up the days towards the failure. */
export function valley(width: number, height: number, skyline: number): Pose {
  const tall = clamp((1.15 - width / height) / 0.7);
  return aim(
    { eye: [1.2 + tall * 0.9, 3.5 + tall * 0.6, 1.5 + tall * 3], target: [0.6 + tall * 1.1, 3.1, -14], fov: 46 + tall * 8, shift: [0, 0] },
    { u: 0.53 + tall * 0.05, row: COUNT - 1, lift: 0.6 + tall * 0.16 },
    width * 0.5,
    skyline,
    width,
    height,
  );
}

interface Props {
  className?: string;
  /** where the far crest sits, as a share of the height */
  skyline?: number;
  /** 0 night to 1 morning. The view eases towards it. */
  day?: number;
  /** element that should feel the pointer; defaults to the view itself */
  surface?: RefObject<HTMLElement | null>;
}

/** The range as scenery: a slow drift, and a light that follows the pointer. */
export function TerrainView({ className = "", skyline = 0.34, day = 0, surface }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const runner = useRef<Runner | null>(null);
  const goal = useRef({ day, skyline });
  goal.current = { day, skyline };

  useEffect(() => {
    const el = canvas.current!;
    const area = surface?.current ?? el.parentElement!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, on: 0, power: 0, u: 0.5, row: 8 };
    let light = goal.current.day;
    let view: Float32Array | null = null;

    runner.current = runTerrain(
      el,
      (time, width, height) => {
        light = still.matches ? goal.current.day : light + (goal.current.day - light) * 0.022;
        pointer.power += (pointer.on - pointer.power) * 0.08;
        if (view && pointer.power > 0.01) {
          const spot = unproject(view, pointer.x, pointer.y, width, height);
          pointer.u += (spot.u - pointer.u) * 0.14;
          pointer.row += (spot.row - pointer.row) * 0.14;
        }
        const pose = valley(width, height, goal.current.skyline * height);
        pose.eye[0] += Math.sin(time * 0.11) * 0.7;
        pose.eye[1] += Math.sin(time * 0.07) * 0.18;
        return {
          look: { pose, rise: 1, day: light, chart: 0, active: -1, lamp: [pointer.u, pointer.row, pointer.power], time },
          busy: Math.abs(goal.current.day - light) > 0.004 || pointer.on === 1 || pointer.power > 0.02,
        };
      },
      (next) => (view = next),
    );

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || still.matches) return;
      const box = el.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.on = 1;
      runner.current?.request();
    };
    const leave = () => (pointer.on = 0);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      runner.current?.stop();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, [surface]);

  useEffect(() => runner.current?.request(), [day, skyline]);

  return (
    <div className={`terrain ${className}`} aria-hidden="true">
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      <FlatRange className="absolute inset-x-0 bottom-0 h-3/4 w-full" />
    </div>
  );
}

