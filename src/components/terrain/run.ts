import { createTerrain, type Look, type Terrain } from "./engine";

export interface Frame {
  look: Look;
  /** true while something other than the flag is moving; otherwise every second frame is skipped */
  busy: boolean;
}

export interface Runner {
  /** ask for a new picture, for when nothing is animating */
  request: () => void;
  stop: () => void;
}

/** Few enough pixels for an integrated GPU to stay smooth on a large screen. */
const MAX_PIXELS = 2_900_000;

/**
 * Keeps a terrain canvas painted: follows its size, sleeps off screen,
 * survives a lost graphics context and holds still for people who ask for less motion.
 * Returns null where WebGL 2 is missing; the drawn fallback shows instead.
 */
export function runTerrain(
  canvas: HTMLCanvasElement,
  frame: (time: number, width: number, height: number) => Frame,
  after?: (view: Float32Array, width: number, height: number) => void,
): Runner | null {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const make = () => createTerrain(canvas, small ? 0.6 : 1);
  let terrain: Terrain | null = make();
  if (!terrain) {
    canvas.parentElement!.dataset.flat = "true";
    return null;
  }
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let handle = 0;
  let visible = false;
  let odd = false;
  let busy = true;

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const wanted = Math.min(2, window.devicePixelRatio || 1);
    const affordable = Math.sqrt(MAX_PIXELS / Math.max(1, width * height));
    terrain?.resize(width, height, Math.max(0.75, Math.min(wanted, affordable)));
    request();
  }

  function paint(time: number) {
    if (!terrain || !width || !height) return;
    const next = frame(still.matches ? 0 : time / 1000, width, height);
    busy = next.busy;
    after?.(terrain.draw(next.look), width, height);
  }

  function tick(time: number) {
    handle = 0;
    odd = !odd;
    if (busy || odd) paint(time);
    if (visible && (!still.matches || busy)) handle = requestAnimationFrame(tick);
  }

  function request() {
    busy = true;
    if (!handle) handle = requestAnimationFrame(tick);
  }

  const resizer = new ResizeObserver(measure);
  resizer.observe(canvas);
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (visible) request();
  });
  watcher.observe(canvas);

  const lost = (event: Event) => {
    event.preventDefault();
    terrain = null;
  };
  const restored = () => {
    terrain = make();
    measure();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  return {
    request,
    stop() {
      cancelAnimationFrame(handle);
      visible = false;
      resizer.disconnect();
      watcher.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    },
  };
}
