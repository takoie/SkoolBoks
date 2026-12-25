import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { useOrdskyStore } from "../store/useOrdskyStore";
import { getNodeSize } from "../utils/geometry";
import { getLineColor, getNodeColor } from "../utils/nodeStyles";

const SHAPES = {
  rounded: "rounded-[12px] border-2 shadow-clay",
  capsule: "rounded-full border-2 shadow-clay",
  cloud: "rounded-[12px] border-2 border-dashed shadow-clay",
  underline: "border-b-4 text-base-content",
};

// Sizes are in px because the canvas is scaled as a whole.
export default function NodeComponent({ node, tagColor, isSelected, isEditing }) {
  const updateNodeWithHistory = useOrdskyStore((s) => s.updateNodeWithHistory);
  const setEditingNodeId = useOrdskyStore((s) => s.setEditingNodeId);
  const addChildNode = useOrdskyStore((s) => s.addChildNode);
  const [draft, setDraft] = useState(node.text);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isEditing) return;
    setDraft(node.text);
    inputRef.current.focus();
    // After the draft is in the field, so all of it is replaced when typing.
    requestAnimationFrame(() => inputRef.current?.select());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing]);

  function finishEditing() {
    setEditingNodeId(null);
    const text = draft.trim();
    if (text && text !== node.text) updateNodeWithHistory(node.id, { text });
  }

  const size = getNodeSize(node, isEditing ? draft : node.text);
  const shape = SHAPES[node.shape] ?? SHAPES.rounded;
  const fill = node.shape === "underline" ? "" : getNodeColor(node.color).fill;

  return (
    <div
      data-node-id={node.id}
      style={{
        transform: `translate(${node.x - size.width / 2}px, ${node.y - size.height / 2}px)`,
        width: size.width,
        height: size.height,
      }}
      className="absolute top-0 left-0 cursor-grab active:cursor-grabbing"
    >
      <div
        style={{
          fontSize: size.fontSize,
          borderColor: getLineColor(node.color),
          ...(node.tag && {
            outline: `3px solid ${getLineColor(tagColor)}`,
            outlineOffset: 4,
          }),
        }}
        className={`flex size-full items-center justify-center font-heading font-bold whitespace-nowrap ${shape} ${fill} ${
          isSelected ? "ring-4 ring-base-content" : ""
        }`}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={draft}
            aria-label="Tekst i boksen"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={finishEditing}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") finishEditing();
              if (e.key === "Escape") setEditingNodeId(null);
            }}
            className="w-full cursor-text bg-transparent text-center outline-none"
          />
        ) : (
          node.text
        )}
      </div>

      {node.tag && (
        <span
          style={{ fontSize: 15, height: 26, top: -26, padding: "0 10px" }}
          className={`pointer-events-none absolute left-0 flex items-center rounded-[6px] font-semibold whitespace-nowrap ${getNodeColor(tagColor).fill}`}
        >
          {node.tag}
        </span>
      )}

      {isSelected && !isEditing && (
        <button
          type="button"
          onClick={() => addChildNode(node.id)}
          aria-label="Legg til undernode"
          title="Legg til undernode (Tab)"
          style={{ width: 44, height: 44, right: -54, top: size.height / 2 - 22 }}
          className="absolute flex cursor-pointer items-center justify-center rounded-full border-2 border-base-100 bg-base-content text-base-100 shadow-clay"
        >
          <Plus size={24} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
