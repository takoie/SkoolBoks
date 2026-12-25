import { escapeHtml, printHtml } from "../../notater/printHtml";
import { getBounds, getConnectionPath, getNodeSize } from "./geometry";
import { getLineColor, getNodeColor, getNodeInk } from "./nodeStyles";

const MARGIN = 50;

/** Turns a CSS colour into #rrggbb as it looks on the board, for use outside the app. */
function createColorResolver(boardElement) {
  const probe = document.createElement("span");
  boardElement.append(probe);
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  return {
    resolve(cssColor) {
      probe.style.color = cssColor;
      ctx.fillStyle = getComputedStyle(probe).color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    },
    dispose: () => probe.remove(),
  };
}

function buildText({ x, y, text, fontSize, width, fill }) {
  // textLength keeps the text inside its box when the font is not installed.
  return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="'Bricolage Grotesque', Figtree, sans-serif" font-weight="700" font-size="${fontSize}" textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${fill}">${escapeHtml(text)}</text>`;
}

/** The whole mind map as a standalone SVG, whatever part of it is on screen. */
function buildSvg(session, boardElement) {
  const { resolve, dispose } = createColorResolver(boardElement);
  const nodeMap = new Map(session.nodes.map((n) => [n.id, n]));
  const bounds = getBounds(session.nodes);
  const x = bounds.minX - MARGIN;
  const y = bounds.minY - MARGIN;
  const width = Math.ceil(bounds.width + MARGIN * 2);
  const height = Math.ceil(bounds.height + MARGIN * 2);
  const markers = new Map();
  const parts = [];

  for (const conn of session.connections) {
    const from = nodeMap.get(conn.fromNodeId);
    const to = nodeMap.get(conn.toNodeId);
    if (!from || !to) continue;
    const { d, midX, midY } = getConnectionPath(from, to);
    const colorId = to.color !== "primary" ? to.color : from.color;
    const stroke = resolve(conn.color || getLineColor(colorId));
    markers.set(stroke, `arrow-${stroke.slice(1)}`);
    const arrow = conn.arrow === "none" ? "" : ` marker-end="url(#${markers.get(stroke)})"`;
    parts.push(
      `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"${arrow}/>`
    );
    if (conn.label) {
      parts.push(
        `<text x="${midX}" y="${midY - 8}" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="16" fill="${resolve("var(--color-base-content)")}">${escapeHtml(conn.label)}</text>`
      );
    }
  }

  for (const node of session.nodes) {
    const size = getNodeSize(node);
    const left = node.x - size.width / 2;
    const top = node.y - size.height / 2;
    const isUnderline = node.shape === "underline";
    if (isUnderline) {
      parts.push(
        `<rect x="${left}" y="${top + size.height - 4}" width="${size.width}" height="4" fill="${resolve(getLineColor(node.color))}"/>`
      );
    } else {
      const radius = node.shape === "capsule" ? size.height / 2 : 12;
      const dash = node.shape === "cloud" ? ' stroke-dasharray="8 5"' : "";
      parts.push(
        `<rect x="${left}" y="${top}" width="${size.width}" height="${size.height}" rx="${radius}" fill="${resolve(getNodeColor(node.color).color)}" stroke="${resolve(getLineColor(node.color))}" stroke-width="2"${dash}/>`
      );
    }
    parts.push(
      buildText({
        x: node.x,
        y: node.y,
        text: node.text,
        fontSize: size.fontSize,
        width: size.textWidth,
        fill: resolve(isUnderline ? "var(--color-base-content)" : getNodeInk(node.color)),
      })
    );
    if (node.tag) {
      const tagColor = session.tagColors?.[node.tag] || "amber";
      const tag = getNodeSize({ weight: 0.01 }, node.tag);
      parts.push(
        `<rect x="${left - 6}" y="${top - 6}" width="${size.width + 12}" height="${size.height + 12}" rx="16" fill="none" stroke="${resolve(getLineColor(tagColor))}" stroke-width="3"/>`,
        `<rect x="${left}" y="${top - 26}" width="${tag.textWidth + 20}" height="26" rx="6" fill="${resolve(getNodeColor(tagColor).color)}"/>`,
        buildText({
          x: left + 10 + tag.textWidth / 2,
          y: top - 13,
          text: node.tag,
          fontSize: tag.fontSize,
          width: tag.textWidth,
          fill: resolve(getNodeInk(tagColor)),
        })
      );
    }
  }

  const background = resolve(getComputedStyle(boardElement).backgroundColor);
  dispose();
  const defs = [...markers].map(
    ([color, id]) =>
      `<marker id="${id}" viewBox="0 0 12 12" refX="4" refY="6" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1 11 6 1 11z" fill="${color}"/></marker>`
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}"><defs>${defs.join("")}</defs><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${background}"/>${parts.join("")}</svg>`;
  return { svg, width, height };
}

function toDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function download(url, title, extension) {
  const link = document.createElement("a");
  link.download = `${title.toLowerCase().replace(/\s+/g, "-")}.${extension}`;
  link.href = url;
  link.click();
}

export async function exportToPng(session, boardElement) {
  const { svg, width, height } = buildSvg(session, boardElement);
  const img = new Image();
  img.src = toDataUrl(svg);
  await img.decode();

  // Browsers refuse very large canvases.
  const scale = Math.min(2, 8000 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  download(canvas.toDataURL("image/png"), session.title, "png");
}

export function exportToSvg(session, boardElement) {
  download(toDataUrl(buildSvg(session, boardElement).svg), session.title, "svg");
}

export function printMindmap(session, boardElement) {
  const { svg } = buildSvg(session, boardElement);
  printHtml(`<img src="${toDataUrl(svg)}" style="width:100%;height:98vh;object-fit:contain">`);
}
