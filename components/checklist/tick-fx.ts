/**
 * How a tick feels (docs/themes.md, "Tick feedback"; Jan chose option D with
 * sound and vibration from docs/design/tick-options.html, 2026-12-07):
 *
 * - ticking on: the icon squashes and springs back, a checkmark draws itself
 *   in, a little burst of pieces in the game's colours flies out, a short blip
 *   plays (each tick in a set a step higher), and Android phones buzz;
 * - finishing a set (all 5 Dragon Coins, every Smiley Flower): the set waves,
 *   its card or row flashes, a bigger burst, "All 5!", and a chord;
 * - ticking off: a small settle and a lower, quieter blip. No burst.
 *
 * It only ever follows a click (never page load). Everything that moves is
 * skipped when the device asks for less motion; sound and the buzz stay.
 * Animations use the Web Animations API rather than classes, so React
 * re-rendering a button's className mid-animation can't cut them off, and the
 * pieces fly in a fixed overlay, so a tile's `overflow: hidden` can't clip them.
 * Every browser API is optional: without it, that part just doesn't happen.
 */

type Feel = {
  /** Burst colours; empty = the page's `--accent` and white. */
  colors: string[];
  /** Round pieces, or square pixels (Mario). */
  round: boolean;
  size: [number, number];
  dist: [number, number];
  count: number;
  voice: OscillatorType;
  /** The first note of a set, in Hz. */
  pitch: number;
  volume: number;
};

const FEELS: Record<string, Feel> = {
  "super-mario-world": { colors: ["#FFD21A", "#FFFFFF", "#E5245E", "#2EBF4A"], round: false, size: [4, 6], dist: [22, 34], count: 8, voice: "square", pitch: 988, volume: 0.05 },
  "yoshis-crafted-world": { colors: ["#F7A1C4", "#FFD54A", "#7BD389", "#8EC9FF"], round: true, size: [5, 8], dist: [18, 30], count: 9, voice: "triangle", pitch: 784, volume: 0.11 },
  "stellar-blade": { colors: ["#FF8A80", "#FFD1CC", "#FFFFFF"], round: true, size: [3, 5], dist: [26, 44], count: 10, voice: "sine", pitch: 660, volume: 0.11 },
  "elden-ring": { colors: ["#C9A55A", "#F0D79A", "#8C6A2E"], round: true, size: [2, 4], dist: [24, 46], count: 12, voice: "triangle", pitch: 392, volume: 0.11 },
  "final-fantasy-vii-remake-intergrade": { colors: ["#4FE0B0", "#B8FFE6", "#FFFFFF"], round: true, size: [3, 5], dist: [24, 42], count: 10, voice: "sine", pitch: 523, volume: 0.1 },
};

const DEFAULT_FEEL: Feel = { colors: [], round: true, size: [3, 6], dist: [20, 36], count: 9, voice: "sine", pitch: 660, volume: 0.1 };

export function feelFor(slug: string): Feel {
  return FEELS[slug] ?? DEFAULT_FEEL;
}

/** The notes of a tick: two rising notes, each step in a set two semitones higher; a single low note for untick. */
export function notesFor(pitch: number, step: number, on: boolean): number[] {
  if (!on) return [pitch * 0.75];
  return [pitch * 2 ** ((step * 2) / 12), pitch * 2 ** ((step * 2 + 7) / 12)];
}

const reducedMotion = () => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function animate(el: Element | null | undefined, keyframes: Keyframe[], options: KeyframeAnimationOptions): Animation | null {
  if (!el || typeof el.animate !== "function") return null;
  return el.animate(keyframes, options);
}

/** The part of a button that bounces: `[data-fx-icon]`, else its first child. */
function iconOf(button: HTMLElement): Element {
  return button.querySelector("[data-fx-icon]") ?? button.firstElementChild ?? button;
}

// ---------- sound ----------

let audio: AudioContext | null = null;

function context(): AudioContext | null {
  if (audio) return audio;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    audio = new Ctor();
  } catch {
    return null;
  }
  return audio;
}

function blip(feel: Feel, step: number, on: boolean) {
  const ctx = context();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime;
  const volume = on ? feel.volume : feel.volume * 0.6;
  notesFor(feel.pitch, step, on).forEach((frequency, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = feel.voice;
    osc.frequency.value = frequency;
    const start = t + i * 0.06;
    const length = on ? 0.09 : 0.06;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  });
}

function buzz(pattern: number | number[]) {
  if (typeof navigator.vibrate === "function") navigator.vibrate(pattern);
}

// ---------- pieces ----------

let overlay: HTMLDivElement | null = null;

function layer(): HTMLDivElement {
  if (overlay?.isConnected) return overlay;
  overlay = document.createElement("div");
  overlay.dataset.tickFx = "";
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText = "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:60";
  document.body.appendChild(overlay);
  return overlay;
}

function centre(el: Element): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function colorsFor(feel: Feel, from: Element): string[] {
  if (feel.colors.length) return feel.colors;
  const accent = getComputedStyle(from).getPropertyValue("--accent").trim();
  return [accent || "#888888", "#FFFFFF"];
}

function burst(from: Element, feel: Feel, big: boolean) {
  const { x, y } = centre(from);
  const colors = colorsFor(feel, from);
  const count = feel.count * (big ? 2 : 1);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = (feel.dist[0] + Math.random() * (feel.dist[1] - feel.dist[0])) * (big ? 1.6 : 1);
    const size = feel.size[0] + Math.random() * (feel.size[1] - feel.size[0]);
    const piece = document.createElement("span");
    piece.dataset.tickPiece = "";
    piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${colors[i % colors.length]};border-radius:${feel.round ? "50%" : "0"}`;
    layer().appendChild(piece);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const turn = Math.round(Math.random() * 360);
    const run = animate(
      piece,
      [
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        { opacity: 1, offset: 0.7 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.3) rotate(${turn}deg)`, opacity: 0 },
      ],
      { duration: 460 + Math.random() * 220, easing: "cubic-bezier(.15, .8, .3, 1)", fill: "forwards" },
    );
    if (run) run.onfinish = () => piece.remove();
    else piece.remove();
  }
}

function cheer(from: Element, text: string) {
  const { x, y } = centre(from);
  const label = document.createElement("span");
  label.dataset.tickCheer = "";
  label.textContent = text;
  const accent = getComputedStyle(from).getPropertyValue("--accent").trim() || "currentColor";
  label.style.cssText = `position:absolute;left:${x}px;top:${y - 18}px;font:900 14px/1 var(--font-display, system-ui), system-ui, sans-serif;white-space:nowrap;color:${accent};text-shadow:0 1px 0 rgba(0,0,0,.45);opacity:0`;
  layer().appendChild(label);
  const run = animate(
    label,
    [
      { transform: "translate(-50%, 0) scale(.6)", opacity: 0 },
      { transform: "translate(-50%, -10px) scale(1.1)", opacity: 1, offset: 0.2 },
      { transform: "translate(-50%, -34px) scale(1)", opacity: 0 },
    ],
    { duration: 900, easing: "cubic-bezier(.2, .8, .3, 1)", fill: "forwards" },
  );
  if (run) run.onfinish = () => label.remove();
  else label.remove();
}

// ---------- the three moments ----------

/** Ticking `button` on. `step` is the tick's place in its set (0 = first), for the rising pitch. */
export function tickOn(button: HTMLElement, slug: string, step = 0) {
  const feel = feelFor(slug);
  blip(feel, step, true);
  buzz(12);
  if (reducedMotion()) return;
  const icon = iconOf(button);
  animate(
    icon,
    [
      { transform: "scale(.55, .55)" },
      { transform: "scale(1.32, 1.18)", offset: 0.35 },
      { transform: "scale(.9, 1.06)", offset: 0.55 },
      { transform: "scale(1.06, .97)", offset: 0.75 },
      { transform: "scale(1)" },
    ],
    { duration: 520, easing: "cubic-bezier(.2, .9, .25, 1.25)" },
  );
  // A checkmark draws itself in.
  const path = button.querySelector<SVGPathElement>("[data-fx-check] path");
  if (path && typeof path.getTotalLength === "function") {
    const length = path.getTotalLength();
    animate(path, [{ strokeDasharray: `${length}`, strokeDashoffset: `${length}` }, { strokeDasharray: `${length}`, strokeDashoffset: "0" }], {
      duration: 300,
      delay: 60,
      easing: "ease-out",
      fill: "backwards",
    });
  }
  burst(icon, feel, false);
}

/** Ticking `button` off: a small settle and a low blip. */
export function tickOff(button: HTMLElement, slug: string) {
  blip(feelFor(slug), 0, false);
  if (reducedMotion()) return;
  animate(iconOf(button), [{ transform: "scale(1.12)", opacity: 0.4 }, { transform: "scale(1)", opacity: 1 }], { duration: 220, easing: "ease-out" });
}

/** A whole set just finished: `members` wave in turn, `host` (its card or row) flashes. */
export function setDone(members: HTMLElement[], host: HTMLElement | null, slug: string) {
  if (members.length === 0) return;
  const feel = feelFor(slug);
  window.setTimeout(() => {
    [0, 2, 3.5, 6].forEach((step, i) => window.setTimeout(() => blip(feel, step, true), i * 70));
    buzz([12, 40, 18]);
    if (reducedMotion()) return;
    members.forEach((m, i) =>
      animate(m, [{ transform: "translateY(0)" }, { transform: "translateY(-9px)", offset: 0.4 }, { transform: "translateY(0)" }], {
        duration: 420,
        delay: i * 55,
        easing: "cubic-bezier(.3, 1.4, .5, 1)",
      }),
    );
    if (host) {
      const accent = getComputedStyle(host).getPropertyValue("--accent").trim() || "#FFFFFF";
      animate(
        host,
        [
          { boxShadow: "0 0 0 0 transparent" },
          { boxShadow: `0 0 0 4px ${accent}, 0 0 24px 4px ${accent}`, offset: 0.25 },
          { boxShadow: "0 0 0 0 transparent" },
        ],
        { duration: 700, easing: "ease-out" },
      );
    }
    const middle = members[Math.floor(members.length / 2)]!;
    burst(middle, feel, true);
    cheer(middle, `All ${members.length}!`);
  }, 260);
}

/** The buttons of one set inside its host (`data-fx-set` = the trackable id). */
export function setMembers(button: HTMLElement, setId: string): { members: HTMLElement[]; host: HTMLElement | null } {
  const host = button.closest<HTMLElement>("[data-fx-host]");
  const scope: ParentNode = host ?? button.parentElement ?? document;
  const members = [...scope.querySelectorAll<HTMLElement>(`[data-fx-set="${CSS.escape(setId)}"]`)];
  return { members, host };
}
