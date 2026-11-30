/**
 * Full-screen retro theme transition.
 * A wave of chunky pixels sweeps from (ox, oy) to the opposite corner, the front flashing in the
 * accent colour, until the screen is covered in the new theme's background. `swap` runs while it is
 * covered, a terminal line types out, then the pixels break apart in the same direction.
 */

const CELL = 24; // matches the background dot grid
const COVER_MS = 520;
const HOLD_MS = 380;
const REVEAL_MS = 560;
const CELL_MS = 170; // how long one pixel takes to pop in or out
const STEPS = 4; // stepped (not smooth) scaling for a retro feel

const PALETTE = {
  light: { bg: "#f4efe4", accent: "#8a3324", text: "#141414" },
  dark: { bg: "#1b1b1d", accent: "#ffb000", text: "#f4f1ea" },
} as const;

let running = false;

export function pixelTransition(ox: number, oy: number, next: "light" | "dark", swap: () => void) {
  if (running) return;
  running = true;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth, vh = window.innerHeight;
  const cols = Math.ceil(vw / CELL), rows = Math.ceil(vh / CELL);
  const c = PALETTE[next];

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(vw * dpr);
  canvas.height = Math.ceil(vh * dpr);
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none;";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);

  // Each pixel's start time: distance from the origin corner along the sweep, plus jitter
  // so the wave front is ragged like a dither instead of a straight line.
  const ex = vw - ox, ey = vh - oy;
  const sx = ex - ox, sy = ey - oy;
  const len2 = sx * sx + sy * sy || 1;
  const order = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let q = 0; q < cols; q++) {
      const px = q * CELL + CELL / 2 - ox, py = r * CELL + CELL / 2 - oy;
      const d = Math.min(1, Math.max(0, (px * sx + py * sy) / len2));
      order[r * cols + q] = d * 0.82 + Math.random() * 0.18;
    }
  }

  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-vt323").trim() || "monospace";
  const label = `> set theme ${next}`;

  const stepped = (t: number) => Math.ceil(Math.min(1, Math.max(0, t)) * STEPS) / STEPS;

  const drawCells = (ms: number, span: number, covering: boolean) => {
    for (let i = 0; i < order.length; i++) {
      const t = (ms - order[i] * (span - CELL_MS)) / CELL_MS;
      let s: number;
      if (covering) {
        if (t <= 0) continue;
        s = stepped(t);
      } else {
        if (t >= 1) continue;
        s = t <= 0 ? 1 : 1 - stepped(t);
      }
      if (s <= 0) continue;
      const animating = t > 0 && t < 1;
      ctx.fillStyle = animating ? c.accent : c.bg;
      const size = CELL * s;
      const x = (i % cols) * CELL + (CELL - size) / 2;
      const y = Math.floor(i / cols) * CELL + (CELL - size) / 2;
      ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(size), Math.ceil(size));
    }
  };

  const drawLabel = (ms: number) => {
    const shown = Math.min(label.length, Math.floor((ms / (HOLD_MS * 0.6)) * label.length));
    const size = Math.max(28, Math.min(56, vw / 18));
    ctx.font = `${size}px ${font}`;
    ctx.textBaseline = "middle";
    const full = ctx.measureText(label + "_").width;
    const x = Math.round((vw - full) / 2), y = Math.round(vh / 2);
    ctx.fillStyle = c.accent;
    const text = label.slice(0, shown);
    ctx.fillText(text, x, y);
    if (Math.floor(ms / 90) % 2 === 0) ctx.fillText("_", x + ctx.measureText(text).width, y);
  };

  const start = performance.now();
  let swapped = false;

  const frame = (now: number) => {
    const ms = now - start;
    ctx.clearRect(0, 0, vw, vh);

    if (ms < COVER_MS) {
      drawCells(ms, COVER_MS, true);
    } else if (ms < COVER_MS + HOLD_MS) {
      if (!swapped) {
        swapped = true;
        swap();
      }
      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, vw, vh);
      drawLabel(ms - COVER_MS);
    } else {
      const t = ms - COVER_MS - HOLD_MS;
      if (t >= REVEAL_MS) {
        canvas.remove();
        running = false;
        return;
      }
      drawCells(t, REVEAL_MS, false);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
