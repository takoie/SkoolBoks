const FONT_FAMILY = '"Bricolage Grotesque", Figtree, sans-serif';
const PADDING_X = 22;

let measureContext;

export function getFontSize(node) {
  return (node.isRoot ? 19 : 15) + (node.weight || 5) * 1.3;
}

/** Size of a box in canvas units. Boxes, lines and the export all use this. */
export function getNodeSize(node, text = node.text) {
  measureContext ??= document.createElement("canvas").getContext("2d");
  const fontSize = getFontSize(node);
  measureContext.font = `700 ${fontSize}px ${FONT_FAMILY}`;
  const textWidth = Math.ceil(measureContext.measureText(text || "").width);
  return {
    fontSize,
    textWidth,
    width: Math.max(72, textWidth + PADDING_X * 2),
    height: Math.round(fontSize * 1.9),
  };
}

export function getBounds(nodes) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    const { width, height } = getNodeSize(node);
    minX = Math.min(minX, node.x - width / 2);
    maxX = Math.max(maxX, node.x + width / 2);
    // Room for the theme label above the box.
    minY = Math.min(minY, node.y - height / 2 - (node.tag ? 26 : 0));
    maxY = Math.max(maxY, node.y + height / 2);
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

/** View that shows every box, centred in an area of the given size. */
export function getFitView(nodes, areaWidth, areaHeight) {
  if (nodes.length === 0) return { zoom: 1, panX: 0, panY: 0 };
  const margin = 60;
  const bounds = getBounds(nodes);
  const zoom = Math.max(
    0.3,
    Math.min(3, (areaWidth - margin) / bounds.width, (areaHeight - margin) / bounds.height)
  );
  return {
    zoom,
    panX: -((bounds.minX + bounds.maxX) / 2) * zoom,
    panY: -((bounds.minY + bounds.maxY) / 2) * zoom,
  };
}

/** Curve between the facing edges of two boxes, with room for the arrow head. */
export function getConnectionPath(from, to) {
  const a = getNodeSize(from);
  const b = getNodeSize(to);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const isVertical = Math.abs(dy) > Math.abs(dx);
  const sign = Math.sign(isVertical ? dy : dx) || 1;

  const start = { x: from.x, y: from.y };
  const end = { x: to.x, y: to.y };
  const axis = isVertical ? "y" : "x";
  start[axis] += sign * (isVertical ? a.height : a.width) * 0.5;
  end[axis] -= sign * ((isVertical ? b.height : b.width) * 0.5 + 8);

  const bend = sign * Math.min(Math.abs(end[axis] - start[axis]) * 0.4, 60);
  const c1 = { ...start, [axis]: start[axis] + bend };
  const c2 = { ...end, [axis]: end[axis] - bend };

  return {
    d: `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}`,
    midX: (start.x + end.x) / 2,
    midY: (start.y + end.y) / 2,
  };
}
