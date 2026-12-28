import raw from "../../data/generated/ridges.json";

/**
 * 26 vibration spectra of one bearing, from its second-to-last week to its failure
 * (see scripts/data/build_signal.py). They are the mountains, the chart and the sound.
 */
export interface Frame {
  t: string;
  /** days since the first recording */
  day: number;
  /** days until the bearing failed */
  left: number;
  /** vibration level in g */
  rms: number;
  /** health index as a multiple of the alarm limit */
  hi: number;
}

export const FRAMES: Frame[] = raw.frames;
export const COUNT = FRAMES.length;
export const ALARM = raw.alarm;
export const CLIP = raw.clip;
export const RATE = raw.rate;
export const F_MAX = raw.fMax;
export const POINTS = raw.points;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smooth 0 to 1 while `v` travels from `a` to `b`. */
export const phase = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const spectra: Float32Array = Float32Array.from(atob(raw.z), (c) => c.charCodeAt(0) / 255);

/** Height of recording `row` at `u`, 0 to 1 along the frequency axis. */
export function sample(row: number, u: number): number {
  const x = clamp(u) * (POINTS - 1);
  const j = Math.min(POINTS - 2, Math.floor(x));
  const at = clamp(Math.round(row), 0, COUNT - 1) * POINTS + j;
  return lerp(spectra[at]!, spectra[at + 1]!, x - j);
}

/** One recording as an SVG line, 240 wide and 100 high. */
export function spectrumPath(row: number): string {
  const values = spectra.subarray(row * POINTS, (row + 1) * POINTS);
  return `M${Array.from(values, (v, i) => `${((i * 240) / (POINTS - 1)).toFixed(1)},${(100 - v * 96).toFixed(1)}`).join("L")}`;
}
