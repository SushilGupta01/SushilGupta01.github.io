import { ALARM, clamp, COUNT, lerp, POINTS, sample, spectra } from "./data";

/**
 * A mountain range made of measurements, in plain WebGL 2.
 * x is vibration frequency, z is time, height is energy. Each recording is one crest;
 * the valleys between crests are only there to separate them.
 */

export type Vec3 = [number, number, number];

export interface Pose {
  eye: Vec3;
  target: Vec3;
  /** vertical field of view in degrees */
  fov: number;
  /** slides the picture, in half-screens: right and up are positive */
  shift: [number, number];
}

export interface Look {
  pose: Pose;
  /** 0 flat lines, 1 fully risen */
  rise: number;
  /** 0 night, 1 after sunrise */
  day: number;
  /** 0 landscape, 1 chart: evens out the light and drops the mist */
  chart: number;
  /** highlighted recording, or -1 */
  active: number;
  /** pointer light: position along the frequency axis, recording, strength */
  lamp: Vec3;
  time: number;
}

export const WIDTH = 25;
export const DEPTH = 27;
const HEIGHT = 7.4;
const VALLEY = 0.42;

export const place = (u: number, row: number): [number, number] => [(u - 0.5) * WIDTH, (-row / (COUNT - 1)) * DEPTH];

/** Where the alarm flag stands: the highest clear crest right of centre. */
const FLAG_U = (() => {
  let best = { u: 0.62, h: 0 };
  for (let u = 0.56; u < 0.74; u += 0.004) {
    const h = sample(ALARM, u);
    if (h > best.h) best = { u, h };
  }
  return best.u;
})();

/* -------------------------------------------------------------- matrices */

type Mat4 = Float32Array;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

export function viewProjection({ eye, target, fov, shift }: Pose, aspect: number): Mat4 {
  const back = unit(sub(eye, target));
  const right = unit(cross([0, 1, 0], back));
  const up = cross(back, right);
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  const near = 0.1;
  const far = 120;
  const a = (far + near) / (near - far);
  const b = (2 * far * near) / (near - far);
  const m = new Float32Array(16);
  const rows: [Vec3, number][] = [
    [right, -dot(right, eye)],
    [up, -dot(up, eye)],
    [back, -dot(back, eye)],
  ];
  const [r, u, k] = rows as [[Vec3, number], [Vec3, number], [Vec3, number]];
  const at = (v: [Vec3, number], c: number) => (c < 3 ? v[0][c]! : v[1]);
  for (let c = 0; c < 4; c++) {
    const w = -at(k, c);
    m[c * 4] = (f / aspect) * at(r, c) + shift[0] * w;
    m[c * 4 + 1] = f * at(u, c) + shift[1] * w;
    m[c * 4 + 2] = a * at(k, c) + (c === 3 ? b : 0);
    m[c * 4 + 3] = w;
  }
  return m;
}

/** Position of a point of the range on a screen of the given size, in pixels. */
export function project(m: Mat4, u: number, row: number, lift: number, width: number, height: number): { x: number; y: number } {
  const [x, z] = place(u, row);
  const y = lift * HEIGHT;
  const w = m[3]! * x + m[7]! * y + m[11]! * z + m[15]!;
  const cx = (m[0]! * x + m[4]! * y + m[8]! * z + m[12]!) / w;
  const cy = (m[1]! * x + m[5]! * y + m[9]! * z + m[13]!) / w;
  return { x: ((cx + 1) / 2) * width, y: ((1 - cy) / 2) * height };
}

/** Where a screen position meets the range, assuming ground a little above the valley floor. */
export function unproject(m: Mat4, x: number, y: number, width: number, height: number): { u: number; row: number } {
  const cx = (x / width) * 2 - 1;
  const cy = 1 - (y / height) * 2;
  const ground = 0.9;
  const a = m[0]! - cx * m[3]!;
  const b = m[8]! - cx * m[11]!;
  const c = cx * (m[7]! * ground + m[15]!) - m[4]! * ground - m[12]!;
  const d = m[1]! - cy * m[3]!;
  const e = m[9]! - cy * m[11]!;
  const f = cy * (m[7]! * ground + m[15]!) - m[5]! * ground - m[13]!;
  const det = a * e - b * d;
  const wx = (c * e - b * f) / det;
  const wz = (a * f - c * d) / det;
  const row = (-wz / DEPTH) * (COUNT - 1);
  // above the skyline the ray never lands, so light the farthest crests
  return row >= 0 && row < COUNT ? { u: wx / WIDTH + 0.5, row } : { u: x / width, row: wz > 0 ? 0 : COUNT - 2 };
}

/** The same view, slid so that one point of the range lands on a chosen pixel. */
export function aim(pose: Pose, at: { u: number; row: number; lift: number }, x: number, y: number, width: number, height: number): Pose {
  const base: Pose = { ...pose, shift: [0, 0] };
  const now = project(viewProjection(base, width / height), at.u, at.row, at.lift, width, height);
  return { ...base, shift: [((x - now.x) / width) * 2, ((now.y - y) / height) * 2] };
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Looks down on the range from in front, zoomed so the whole of it fills a box on the screen. */
export function chartPose(box: Box, width: number, height: number): Pose {
  const base: Pose = { eye: [0, 34, 17], target: [0, 0, -12.4], fov: 34, shift: [0, 0] };
  const m = viewProjection(base, width / height);
  const points = [
    project(m, 0, 0, 0, width, height),
    project(m, 1, 0, 0, width, height),
    project(m, 0.5, COUNT - 1, 1, width, height),
  ];
  const left = Math.min(...points.map((p) => p.x));
  const right = Math.max(...points.map((p) => p.x));
  const top = Math.min(...points.map((p) => p.y));
  const bottom = Math.max(...points.map((p) => p.y));
  const zoom = Math.min((box.right - box.left) / (right - left), (box.bottom - box.top) / (bottom - top));
  const fov = (Math.atan(Math.tan((base.fov * Math.PI) / 360) / zoom) * 360) / Math.PI;
  const fitted: Pose = { ...base, fov };
  const n = viewProjection(fitted, width / height);
  const low = project(n, 0.5, 0, 0, width, height).y;
  const high = project(n, 0.5, COUNT - 1, 1, width, height).y;
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  return { ...fitted, shift: [(cx / width) * 2 - 1, (((low + high) / 2 - cy) / height) * 2] };
}

export function mixPose(a: Pose, b: Pose, t: number, arc = 0): Pose {
  const hump = Math.sin(clamp(t) * Math.PI) * arc;
  const mix3 = (p: Vec3, q: Vec3): Vec3 => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
  const eye = mix3(a.eye, b.eye);
  eye[1] += hump;
  return {
    eye,
    target: mix3(a.target, b.target),
    fov: lerp(a.fov, b.fov, t),
    shift: [lerp(a.shift[0], b.shift[0], t), lerp(a.shift[1], b.shift[1], t)],
  };
}

/* --------------------------------------------------------------- shaders */

const FIELD = /* glsl */ `
uniform sampler2D uField;
uniform float uRise, uChart, uTime;
uniform vec3 uLamp;
const float COUNT = ${COUNT}.0;
const float ALARM = ${ALARM}.0;

float heightAt(vec2 p) {
  float inside = smoothstep(-0.02, 0.03, p.x) * smoothstep(1.02, 0.97, p.x)
               * smoothstep(-0.9, 0.0, p.y) * smoothstep(COUNT - 0.1, COUNT - 1.0, p.y);
  float h = texture(uField, vec2(clamp(p.x, 0.0, 1.0), (clamp(p.y, 0.0, COUNT - 1.0) + 0.5) / COUNT)).r;
  float off = p.y - floor(p.y + 0.5);
  float crest = mix(1.0, 0.5 + 0.5 * cos(off * 6.2831853), ${VALLEY});
  float grown = clamp(uRise * 1.7 - (p.y / COUNT) * 0.7, 0.0, 1.0);
  grown = grown * grown * (3.0 - 2.0 * grown);
  vec2 d = (p - uLamp.xy) * vec2(9.0, 0.42);
  float swell = uLamp.z * 0.055 * exp(-dot(d, d)) * (1.0 - uChart);
  return (h * crest + swell) * inside * grown * ${HEIGHT.toFixed(1)};
}`;

const TERRAIN_VERTEX = /* glsl */ `#version 300 es
precision highp float;
in vec2 aAt;
uniform mat4 uView;
out vec2 vAt;
out vec3 vWorld;
${FIELD}
void main() {
  vAt = aAt;
  vWorld = vec3((aAt.x - 0.5) * ${WIDTH.toFixed(1)}, heightAt(aAt), -aAt.y / (COUNT - 1.0) * ${DEPTH.toFixed(1)});
  gl_Position = uView * vec4(vWorld, 1.0);
}`;

const TERRAIN_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vWorld;
uniform vec3 uEye;
uniform float uDay, uActive;
uniform vec2 uFlag;
out vec4 color;
${FIELD}

vec3 srgb(vec3 c) { return pow(c, vec3(1.0 / 2.2)); }

void main() {
  vec2 e = vec2(0.0035, 0.11);
  float hx = heightAt(vAt + vec2(e.x, 0.0)) - heightAt(vAt - vec2(e.x, 0.0));
  float hz = heightAt(vAt + vec2(0.0, e.y)) - heightAt(vAt - vec2(0.0, e.y));
  vec3 n = normalize(vec3(-hx / (2.0 * e.x * ${WIDTH.toFixed(1)}), 1.0, hz / (2.0 * e.y / (COUNT - 1.0) * ${DEPTH.toFixed(1)})));
  vec3 toEye = uEye - vWorld;
  float far = length(toEye);
  vec3 v = toEye / far;
  float h = vWorld.y / ${HEIGHT.toFixed(1)};

  float heat = smoothstep(ALARM - 1.0, COUNT - 3.0, vAt.y);
  float ember = heat * smoothstep(0.02, 0.5, h);

  // light: a cool sky above, dawn low behind the range, the flag's own glow
  float sky = 0.5 + 0.5 * n.y;
  float dawn = pow(max(dot(n, normalize(vec3(0.25, 0.42, -0.9))), 0.0), 1.6);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);
  float side = max(dot(n, normalize(vec3(-0.8, 0.45, 0.35))), 0.0);

  vec3 night = vec3(0.0030, 0.0125, 0.0140);
  night += vec3(0.002, 0.012, 0.017) * sky * (0.3 + h * 1.8);
  night += vec3(0.006, 0.034, 0.043) * side * (0.12 + h * 1.4);
  night += mix(vec3(0.020, 0.085, 0.085), vec3(0.62, 0.115, 0.13), heat) * (dawn * 0.5 + rim * 0.42) * (0.05 + h * 1.5);
  night += vec3(1.15, 0.20, 0.085) * pow(ember, 1.7) * (0.25 + side * 1.1);

  float lit = clamp(0.35 + side * 0.9 + dawn * 0.35, 0.0, 1.5);
  vec3 morning = mix(vec3(0.014, 0.068, 0.058), vec3(0.09, 0.24, 0.20), clamp(h * 1.7, 0.0, 1.0)) * lit;
  morning += vec3(0.95, 0.42, 0.24) * (dawn * 0.30 + rim * 0.14) * (0.15 + h);
  vec3 c = mix(night, morning, uDay);

  vec2 fl = (vAt - uFlag) * vec2(${WIDTH.toFixed(1)}, ${(DEPTH / (COUNT - 1)).toFixed(3)});
  c += vec3(0.85, 0.06, 0.20) * exp(-dot(fl, fl) * 0.55) * 0.35 * (1.0 - uChart) * uRise;

  // one bright line for every recording, with a soft halo; faint ones in between
  float wide = max(fwidth(vAt.y), 1e-5);
  float off = abs(vAt.y - floor(vAt.y + 0.5));
  float within = step(-0.4, vAt.y) * step(vAt.y, COUNT - 0.6);
  float reach = smoothstep(-0.32, 0.02, vAt.x) * smoothstep(1.32, 0.98, vAt.x);
  float core = 1.0 - smoothstep(0.35, 1.5, off / wide);
  float halo = exp(-off * 13.0);
  float quarter = abs(fract(vAt.y * 4.0 + 0.5) - 0.5) / 4.0;
  float fine = (1.0 - smoothstep(0.2, 1.1, quarter / wide)) * smoothstep(0.10, 0.02, wide);
  vec3 cold = mix(vec3(0.17, 0.52, 0.50), vec3(0.72, 0.98, 0.92), clamp(h * 2.0, 0.0, 1.0));
  vec3 hot = mix(vec3(0.95, 0.07, 0.22), vec3(1.0, 0.62, 0.30), smoothstep(0.12, 0.62, h));
  vec3 ink = mix(cold, hot, smoothstep(ALARM - 0.55, ALARM - 0.45, vAt.y) * mix(heat * 0.7 + 0.3, 1.0, uChart));
  float glow = (0.20 + 0.80 * smoothstep(0.0, 0.30, h)) * mix(1.0, 0.34, uDay);
  glow = mix(glow, 0.85, uChart);
  float on = 1.0 - smoothstep(0.35, 0.65, abs(vAt.y - uActive));
  float dim = uActive > -0.5 ? mix(0.22, 1.0, on) : 1.0;
  vec2 ld = (vAt - uLamp.xy) * vec2(8.0, 0.36);
  float lamp = uLamp.z * exp(-dot(ld, ld));
  c += ink * within * reach * dim * (core * glow * (1.0 + ember * 1.6 + lamp * 1.6) + halo * glow * (0.13 + ember * 0.75 + lamp * 0.22) + fine * 0.05 * (1.0 + lamp * 7.0) * (1.0 - uChart));
  c += ink * on * step(-0.5, uActive) * within * reach * (core * 0.9 + halo * 0.35);

  // mist gathers with distance and in the valleys
  float mist = 1.0 - exp(-max(far - 7.0, 0.0) * mix(0.021, 0.032, uDay));
  mist *= mix(1.0, 0.65, smoothstep(0.0, 0.45, h));
  vec3 air = mix(mix(vec3(0.010, 0.040, 0.050), vec3(0.115, 0.026, 0.045), smoothstep(12.0, 34.0, far)),
                 mix(vec3(0.40, 0.36, 0.34), vec3(0.93, 0.52, 0.36), smoothstep(8.0, 34.0, far)), uDay);
  c = mix(c, air, mist * (1.0 - uChart * 0.92));

  float edge = smoothstep(COUNT + 3.5, COUNT - 0.6, vAt.y);
  float sides = mix(1.0, smoothstep(-0.10, 0.0, vAt.x) * smoothstep(1.10, 1.0, vAt.x) * smoothstep(-1.4, -0.3, vAt.y), uChart);
  float open = smoothstep(0.0, 0.42, max(-vAt.x, vAt.x - 1.0)) * smoothstep(6.0, 22.0, vAt.y) * smoothstep(0.05, 0.0, h);
  float a = edge * sides * (1.0 - open);
  c = c / (1.0 + c * 0.18);
  color = vec4(srgb(max(c, 0.0)) * a, a);
}`;

const FLAG_VERTEX = /* glsl */ `#version 300 es
precision highp float;
in vec2 aAt;
uniform mat4 uView;
uniform vec3 uFoot;
uniform float uTime, uPole, uUp;
out float vShade;
void main() {
  vec3 p = uFoot;
  if (uPole > 0.5) {
    p.x += (aAt.x - 0.5) * 0.045;
    p.y += aAt.y * 1.75 * uUp - 0.15;
    vShade = 0.0;
  } else {
    float s = aAt.x;
    float wave = sin(s * 5.5 - uTime * 4.2) * 0.13 * s;
    p.x += s * 1.05;
    p.y += (1.0 + aAt.y * 0.62) * uUp + wave * 0.35 - s * s * 0.05;
    p.z += wave;
    vShade = 0.85 + cos(s * 5.5 - uTime * 4.2) * 0.3 * s;
  }
  gl_Position = uView * vec4(p, 1.0);
}`;

const FLAG_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in float vShade;
uniform float uPole, uDay, uUp;
out vec4 color;
void main() {
  vec3 c = uPole > 0.5 ? mix(vec3(0.86, 0.95, 0.93), vec3(0.05, 0.15, 0.13), uDay) : vec3(0.93, 0.16, 0.38) * vShade + vec3(0.12, 0.02, 0.02);
  color = vec4(c * uUp, uUp);
}`;

/* ---------------------------------------------------------------- engine */

export interface Terrain {
  resize: (width: number, height: number, scale: number) => void;
  draw: (look: Look) => Mat4;
}

export function createTerrain(canvas: HTMLCanvasElement, detail: number): Terrain | null {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!context) return null;
  const gl: WebGL2RenderingContext = context;

  function program(vertex: string, fragment: string) {
    const p = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(shader));
    }
    gl.bindAttribLocation(p, 0, "aAt");
    gl.linkProgram(p);
    const found = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(p, name));
      return found.get(name)!;
    };
    return { p, at };
  }

  const land = program(TERRAIN_VERTEX, TERRAIN_FRAGMENT);
  const flag = program(FLAG_VERTEX, FLAG_FRAGMENT);
  if (!gl.getProgramParameter(land.p, gl.LINK_STATUS)) return null;

  /** A grid of points from `a` to `b`, drawn as triangles. */
  function grid(columns: number, rows: number, at: (x: number, y: number) => [number, number]) {
    const points = new Float32Array((columns + 1) * (rows + 1) * 2);
    let k = 0;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= columns; i++) {
        const [x, y] = at(i / columns, j / rows);
        points[k++] = x;
        points[k++] = y;
      }
    const index = new Uint32Array(columns * rows * 6);
    k = 0;
    // far rows first, so nearer ones simply paint over them
    for (let j = rows - 1; j >= 0; j--)
      for (let i = 0; i < columns; i++) {
        const a = j * (columns + 1) + i;
        const b = a + columns + 1;
        index.set([a, a + 1, b, a + 1, b + 1, b], k);
        k += 6;
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: index.length };
  }

  const perRow = detail > 0.7 ? 10 : 8;
  const range = grid(Math.round(420 * detail), (COUNT + 9) * perRow, (x, y) => [-0.75 + x * 2.5, -6 + y * (COUNT + 9)]);
  const cloth = grid(16, 6, (x, y) => [x, y]);
  const pole = grid(1, 1, (x, y) => [x, y]);

  const field = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, field);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, POINTS, COUNT, 0, gl.RED, gl.FLOAT, spectra);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let aspect = 1;

  return {
    resize(width, height, scale) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      aspect = width / Math.max(1, height);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(look) {
      const view = viewProjection(look.pose, aspect);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(land.p);
      gl.uniformMatrix4fv(land.at("uView"), false, view);
      gl.uniform3fv(land.at("uEye"), look.pose.eye);
      gl.uniform1f(land.at("uRise"), look.rise);
      gl.uniform1f(land.at("uDay"), look.day);
      gl.uniform1f(land.at("uChart"), look.chart);
      gl.uniform1f(land.at("uActive"), look.active);
      gl.uniform1f(land.at("uTime"), look.time);
      gl.uniform3fv(land.at("uLamp"), look.lamp);
      gl.uniform2f(land.at("uFlag"), FLAG_U, ALARM);
      gl.bindVertexArray(range.vao);
      gl.drawElements(gl.TRIANGLES, range.count, gl.UNSIGNED_INT, 0);

      const up = clamp((look.rise - 0.7) / 0.3) * (1 - look.chart);
      if (up > 0) {
        const [x, z] = place(FLAG_U, ALARM);
        gl.useProgram(flag.p);
        gl.uniformMatrix4fv(flag.at("uView"), false, view);
        gl.uniform3f(flag.at("uFoot"), x, sample(ALARM, FLAG_U) * HEIGHT, z);
        gl.uniform1f(flag.at("uTime"), look.time);
        gl.uniform1f(flag.at("uDay"), look.day);
        gl.uniform1f(flag.at("uUp"), up);
        gl.uniform1f(flag.at("uPole"), 1);
        gl.bindVertexArray(pole.vao);
        gl.drawElements(gl.TRIANGLES, pole.count, gl.UNSIGNED_INT, 0);
        gl.uniform1f(flag.at("uPole"), 0);
        gl.bindVertexArray(cloth.vao);
        gl.drawElements(gl.TRIANGLES, cloth.count, gl.UNSIGNED_INT, 0);
      }
      return view;
    },
  };
}
