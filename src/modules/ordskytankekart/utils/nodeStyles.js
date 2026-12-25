import { ACCENT_FILL } from "../../../lib/accents";

// Saved nodes and themes store these ids.
export const NODE_COLORS = {
  primary: {
    label: "Blå",
    fill: ACCENT_FILL.primary,
    color: "var(--color-primary)",
    ink: "var(--color-primary-content)",
  },
  sky: { label: "Lyseblå", fill: ACCENT_FILL.sky, color: "var(--color-accent-sky)" },
  emerald: { label: "Grønn", fill: ACCENT_FILL.green, color: "var(--color-accent-green)" },
  amber: { label: "Gul", fill: ACCENT_FILL.gold, color: "var(--color-accent-gold)" },
  violet: { label: "Lilla", fill: ACCENT_FILL.violet, color: "var(--color-accent-violet)" },
  rose: { label: "Rød", fill: ACCENT_FILL.coral, color: "var(--color-accent-coral)" },
  teal: { label: "Turkis", fill: ACCENT_FILL.teal, color: "var(--color-accent-teal)" },
  fuchsia: { label: "Rosa", fill: ACCENT_FILL.fuchsia, color: "var(--color-accent-fuchsia)" },
  dark: {
    label: "Mørk",
    fill: "bg-neutral text-neutral-content",
    color: "var(--color-neutral)",
    ink: "var(--color-neutral-content)",
  },
  light: {
    label: "Hvit",
    fill: "bg-base-100 text-base-content",
    color: "var(--color-base-100)",
    ink: "var(--color-base-content)",
  },
};

export const NODE_SHAPES = [
  { id: "rounded", label: "Avrundet" },
  { id: "capsule", label: "Kapsel" },
  { id: "cloud", label: "Stiplet" },
  { id: "underline", label: "Understrek" },
];

export function getNodeColor(id) {
  return NODE_COLORS[id] ?? NODE_COLORS.primary;
}

export function getNodeInk(id) {
  return getNodeColor(id).ink ?? "var(--color-accent-ink)";
}

/** The fill colour pulled towards the text colour, so it shows as a thin line on any board. */
export function getLineColor(id) {
  return `color-mix(in srgb, ${getNodeColor(id).color} 72%, var(--color-base-content))`;
}

// "light" is the default in saved maps and follows the theme of the app.
export const BOARDS = [
  { id: "light", label: "Samme som programmet" },
  { id: "white", label: "Hvit tavle", theme: "skool-light" },
  { id: "dark", label: "Mørk tavle", theme: "skool-dark" },
  { id: "dots", label: "Kremgul tavle", theme: "skool-light", background: "#fdf3d8" },
];

export function getBoard(id) {
  return BOARDS.find((board) => board.id === id) ?? BOARDS[0];
}
