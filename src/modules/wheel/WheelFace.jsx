import { memo } from "react";
import { sectorColor } from "../../lib/wheelSpin";

const WHEEL_SIZE = 360;
const RADIUS = WHEEL_SIZE / 2;

function polarPoint(angleDeg, radius) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [RADIUS + radius * Math.cos(rad), RADIUS + radius * Math.sin(rad)];
}

function sectorPath(index, total) {
  const sliceDeg = 360 / total;
  const start = index * sliceDeg;
  const end = start + sliceDeg;
  const [x1, y1] = polarPoint(start, RADIUS);
  const [x2, y2] = polarPoint(end, RADIUS);
  const largeArc = sliceDeg > 180 ? 1 : 0;
  return `M ${RADIUS} ${RADIUS} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

// Labels run from near the hub out toward the rim so long text fills the
// sector radially instead of sitting small and centered.
const LABEL_START_RADIUS = RADIUS * 0.24;
const LABEL_END_RADIUS = RADIUS * 0.94;
const LABEL_MAX_CHARS = 26;
const LABEL_MAX_FONT_SIZE = 20;
const LABEL_MIN_FONT_SIZE = 6;
const AVG_CHAR_WIDTH_EM = 0.58; // approximation for our bold heading font
const LETTER_HEIGHT_EM = 0.7;

function truncateLabel(label) {
  return label.length > LABEL_MAX_CHARS ? `${label.slice(0, LABEL_MAX_CHARS - 1)}…` : label;
}

function sectorLabelFontSize(label, total) {
  const widthEm = label.length * AVG_CHAR_WIDTH_EM;
  const fitsLength = (LABEL_END_RADIUS - LABEL_START_RADIUS) / widthEm;
  // The sector is narrowest at the inner end of the label.
  const sliceRad = (2 * Math.PI) / total;
  const fitsSlice = (sliceRad * LABEL_END_RADIUS) / (LETTER_HEIGHT_EM + sliceRad * widthEm);
  return Math.max(LABEL_MIN_FONT_SIZE, Math.min(LABEL_MAX_FONT_SIZE, fitsLength, fitsSlice));
}

function sectorLabelTransform(index, total) {
  const sliceDeg = 360 / total;
  const centerAngle = index * sliceDeg + sliceDeg / 2; // 0 = top, clockwise
  return `rotate(${centerAngle - 90} ${RADIUS} ${RADIUS})`;
}

const hueOf = (color) => Number(color.match(/hsl\(([\d.]+)/)[1]);

function fillFor(index, total) {
  const color = sectorColor(index);
  if (index < 2 || index !== total - 1) return color;
  // The last sector meets the first. With e.g. 24 sectors they would otherwise
  // get the same red.
  const hue = hueOf(color);
  return Math.min(hue, 360 - hue) < 30 ? sectorColor(index + 4) : color;
}

// Blue and violet fills are too dark for the dark label colour.
function labelColor(fill) {
  const hue = hueOf(fill);
  return hue > 215 && hue < 285 ? "#ffffff" : "var(--color-accent-ink)";
}

function WheelFace({ sectors, showLabels = true, ...svgProps }) {
  const total = sectors.length;
  return (
    <svg viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`} aria-hidden="true" {...svgProps}>
      {total < 2 && (
        <circle
          cx={RADIUS}
          cy={RADIUS}
          r={RADIUS}
          fill={total === 1 ? sectorColor(0) : "var(--color-base-300)"}
        />
      )}
      {total > 1 &&
        sectors.map((sector, i) => (
          <path
            key={sector.id}
            d={sectorPath(i, total)}
            fill={fillFor(i, total)}
            stroke="var(--color-base-100)"
            strokeWidth={total > 40 ? 1 : 2}
          />
        ))}
      {showLabels &&
        sectors.map((sector, i) => {
          const label = truncateLabel(sector.label);
          return (
            <text
              key={sector.id}
              transform={sectorLabelTransform(i, total)}
              x={RADIUS + LABEL_END_RADIUS}
              y={RADIUS}
              dy="0.35em"
              textAnchor="end"
              fontSize={sectorLabelFontSize(label, total)}
              fill={labelColor(fillFor(i, total))}
              className="pointer-events-none font-heading font-semibold select-none"
            >
              {label}
            </text>
          );
        })}
    </svg>
  );
}

export default memo(WheelFace);
