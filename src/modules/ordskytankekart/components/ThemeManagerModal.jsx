import { useState } from "react";
import { Tag, Trash2 } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import { useOrdskyStore } from "../store/useOrdskyStore";
import { getNodeColor } from "../utils/nodeStyles";
import ColorDots from "./ColorDots";

/** Themes group boxes with a shared label and outline colour. */
export default function ThemeManagerModal({ session, onClose }) {
  const [newTagName, setNewTagName] = useState("");
  const [selectedColor, setSelectedColor] = useState("amber");
  const setTagColor = useOrdskyStore((s) => s.setTagColor);
  const deleteTag = useOrdskyStore((s) => s.deleteTag);

  const tagCounts = {};
  for (const { tag } of session.nodes) {
    if (tag) tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  }
  const tagNames = [
    ...new Set([...Object.keys(session.tagColors || {}), ...Object.keys(tagCounts)]),
  ];

  function handleCreate(e) {
    e.preventDefault();
    if (!newTagName.trim()) return;
    setTagColor(newTagName.trim(), selectedColor);
    setNewTagName("");
  }

  return (
    <Modal
      title="Temaer"
      icon={Tag}
      onClose={onClose}
      size="lg"
      actions={
        <button type="button" onClick={onClose} className="btn btn-primary">
          Ferdig
        </button>
      }
    >
      <form onSubmit={handleCreate} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Mellomkrigstiden"
            aria-label="Navn på nytt tema"
            className="input flex-1"
          />
          <button type="submit" disabled={!newTagName.trim()} className="btn">
            Legg til tema
          </button>
        </div>
        <ColorDots value={selectedColor} onChange={setSelectedColor} />
      </form>

      {tagNames.length === 0 ? (
        <p className="mt-4 text-ink-muted">
          Et tema samler bokser som hører sammen, med samme merkelapp og ramme.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-base-300 border-t border-base-300">
          {tagNames.map((tagName) => {
            const color = session.tagColors?.[tagName] || "amber";
            const count = tagCounts[tagName] || 0;
            return (
              <li key={tagName} className="flex flex-wrap items-center gap-3 py-2">
                <span
                  className={`rounded-field px-3 py-1 text-lg font-semibold ${getNodeColor(color).fill}`}
                >
                  {tagName}
                </span>
                <span className="flex-1 text-ink-muted">
                  {count} {count === 1 ? "boks" : "bokser"}
                </span>
                <ColorDots value={color} onChange={(id) => setTagColor(tagName, id)} />
                <button
                  type="button"
                  onClick={() => deleteTag(tagName)}
                  aria-label={`Slett temaet ${tagName}`}
                  title="Slett temaet"
                  className="btn btn-square btn-ghost text-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
