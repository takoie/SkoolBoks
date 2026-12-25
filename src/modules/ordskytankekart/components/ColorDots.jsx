import { NODE_COLORS } from "../utils/nodeStyles";

export default function ColorDots({ value, onChange }) {
  return (
    <div className="flex flex-wrap">
      {Object.entries(NODE_COLORS).map(([id, color]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          aria-label={color.label}
          title={color.label}
          className="flex size-11 cursor-pointer items-center justify-center"
        >
          <span
            className={`size-7 rounded-full border border-base-content/40 ${color.fill} ${
              value === id ? "ring-3 ring-base-content ring-offset-2 ring-offset-base-100" : ""
            }`}
          />
        </button>
      ))}
    </div>
  );
}
