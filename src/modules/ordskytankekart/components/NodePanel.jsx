import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useOrdskyStore } from "../store/useOrdskyStore";
import { NODE_SHAPES } from "../utils/nodeStyles";
import ColorDots from "./ColorDots";

/** Look, size and theme of one box. Used in the toolbar and on right click. */
export default function NodePanel({ node, onClose }) {
  const session = useOrdskyStore((s) => s.getActiveSession());
  const updateNodeWithHistory = useOrdskyStore((s) => s.updateNodeWithHistory);
  const setNodeTags = useOrdskyStore((s) => s.setNodeTags);
  const [newTag, setNewTag] = useState("");

  const tags = [
    ...new Set([
      ...Object.keys(session.tagColors || {}),
      ...session.nodes.map((n) => n.tag).filter(Boolean),
    ]),
  ];
  const weight = node.weight || 5;
  const update = (updates) => updateNodeWithHistory(node.id, updates);

  return (
    <div className="flex w-64 flex-col gap-3 p-4">
      <div>
        <h3 className="font-semibold">Farge</h3>
        <ColorDots value={node.color} onChange={(color) => update({ color })} />
      </div>
      <div>
        <h3 className="mb-1 font-semibold">Form</h3>
        <div className="grid grid-cols-2 gap-2">
          {NODE_SHAPES.map((shape) => (
            <button
              key={shape.id}
              type="button"
              aria-pressed={node.shape === shape.id}
              onClick={() => update({ shape: shape.id })}
              className={`btn px-2 ${node.shape === shape.id ? "btn-primary" : ""}`}
            >
              {shape.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <h3 className="flex-1 font-semibold">Størrelse</h3>
        <button
          type="button"
          onClick={() => update({ weight: weight - 1 })}
          disabled={weight <= 1}
          aria-label="Mindre"
          className="btn btn-square"
        >
          <Minus className="size-5" aria-hidden="true" />
        </button>
        <span className="w-6 text-center text-lg font-semibold">{weight}</span>
        <button
          type="button"
          onClick={() => update({ weight: weight + 1 })}
          disabled={weight >= 10}
          aria-label="Større"
          className="btn btn-square"
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div>
        <h3 className="mb-1 font-semibold">Tema</h3>
        {tags.length > 0 && (
          <select
            value={node.tag || ""}
            onChange={(e) => setNodeTags([node.id], e.target.value)}
            aria-label="Velg tema"
            className="select mb-2 w-full"
          >
            <option value="">Uten tema</option>
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTag.trim()) return;
            setNodeTags([node.id], newTag.trim());
            onClose();
          }}
          className="join w-full"
        >
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Nytt tema"
            aria-label="Nytt tema"
            className="input join-item min-w-0 flex-1"
          />
          <button type="submit" disabled={!newTag.trim()} className="btn join-item">
            Legg til
          </button>
        </form>
      </div>
    </div>
  );
}
