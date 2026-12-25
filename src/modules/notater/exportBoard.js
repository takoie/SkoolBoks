import { getBoardStyle, getNoteStyle, readToken } from "./noteStyles";

const FONT_PX = { sm: 14, base: 17, lg: 22, xl: 30 };
const MARGIN = 40;
const TITLE_HEIGHT = 60;

function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Draws the whole board, also notes outside the visible area. Returns a PNG data URL. */
export function renderBoardToPng(board) {
  const notes = board.notesArray || [];
  const right = Math.max(1200, ...notes.map((n) => (n.positionX || 0) + (n.width || 250)));
  const bottom = Math.max(700, ...notes.map((n) => (n.positionY || 0) + (n.height || 210)));
  const width = right + MARGIN;
  const height = bottom + TITLE_HEIGHT + MARGIN;

  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);

  const boardStyle = getBoardStyle(board.theme);
  ctx.fillStyle = boardStyle.background ?? readToken("--color-base-100");
  ctx.fillRect(0, 0, width, height);
  ctx.font = "bold 28px Figtree, sans-serif";
  ctx.fillStyle = boardStyle.ink ?? readToken("--color-base-content");
  ctx.fillText(board.title || "Klassetavle", MARGIN, 44);

  for (const note of notes) {
    const w = note.width || 250;
    const h = note.height || 210;
    const fontPx = FONT_PX[note.fontSize] ?? FONT_PX.base;
    const slant = note.isItalic ? "italic " : "";

    ctx.save();
    ctx.translate((note.positionX || 0) + w / 2, (note.positionY || 0) + TITLE_HEIGHT + h / 2);
    ctx.rotate(((note.rotation || 0) * Math.PI) / 180);
    ctx.translate(-w / 2, -h / 2);

    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = readToken(getNoteStyle(note.color).token);
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 14);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.clip();

    ctx.fillStyle = readToken(note.color === "gray" ? "--color-base-content" : "--color-accent-ink");
    ctx.font = `${slant}bold 20px Figtree, sans-serif`;
    ctx.fillText(note.title || "", 14, 32);
    ctx.font = `${slant}${note.isBold ? "bold " : ""}${fontPx}px Figtree, sans-serif`;
    wrapText(ctx, note.content || "", w - 28).forEach((line, i) => {
      ctx.fillText(line, 14, 42 + fontPx + i * fontPx * 1.35);
    });
    ctx.restore();
  }

  return canvas.toDataURL("image/png");
}
