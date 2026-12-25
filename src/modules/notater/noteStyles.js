import { ACCENT_FILL } from "../../lib/accents";
import { NOTE_COLORS } from "../../lib/notaterTypes";

// Saved notes store the ids from NOTE_COLORS. `token` is used by the PNG export.
const STYLES = {
  yellow: { fill: ACCENT_FILL.gold, token: "--color-accent-gold" },
  green: { fill: ACCENT_FILL.green, token: "--color-accent-green" },
  blue: { fill: ACCENT_FILL.sky, token: "--color-accent-sky" },
  pink: { fill: ACCENT_FILL.coral, token: "--color-accent-coral" },
  purple: { fill: ACCENT_FILL.violet, token: "--color-accent-violet" },
  gray: { fill: "bg-base-100 text-base-content", token: "--color-base-100" },
};

export const NOTE_FILLS = NOTE_COLORS.map((c) => ({ id: c.id, name: c.name, ...STYLES[c.id] }));

export function getNoteStyle(colorId) {
  return STYLES[colorId] ?? STYLES.yellow;
}

// Chalkboard and cork look the same in both themes, the other two follow the theme.
const DOTS = "radial-gradient(var(--color-base-300) 1.5px, transparent 1.5px)";
const LINES =
  "linear-gradient(to right, var(--color-base-300) 1px, transparent 1px), linear-gradient(to bottom, var(--color-base-300) 1px, transparent 1px)";

const BOARD_STYLES = {
  chalkboard: {
    className: "bg-[#1c2e24] text-white",
    image: "radial-gradient(#2d4637 1.5px, transparent 1.5px)",
    background: "#1c2e24",
    ink: "#ffffff",
  },
  cork: {
    className: "bg-[#8d5431] text-white",
    image: "radial-gradient(#a3643b 2px, transparent 2px)",
    background: "#8d5431",
    ink: "#ffffff",
  },
  light: { className: "bg-base-100 text-ink", image: DOTS },
  grid: { className: "bg-base-100 text-ink", image: LINES },
};

export function getBoardStyle(themeId) {
  return BOARD_STYLES[themeId] ?? BOARD_STYLES.chalkboard;
}

export function readToken(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function toggleBulletList(content = "") {
  return content.startsWith("- ") ? content.replace(/^- /gm, "") : content.replace(/^/gm, "- ");
}

export function getTextStyleClass(note) {
  return `${note.isBold ? "font-bold" : ""} ${note.isItalic ? "italic" : ""}`;
}
