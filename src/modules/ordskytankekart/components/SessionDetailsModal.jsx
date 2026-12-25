import { useState } from "react";
import Modal from "../../../components/ui/Modal";
import { useOrdskyStore } from "../store/useOrdskyStore";

export default function SessionDetailsModal({ session, onClose }) {
  const categories = useOrdskyStore((s) => s.categories);
  const updateSessionDetails = useOrdskyStore((s) => s.updateSessionDetails);
  const [title, setTitle] = useState(session.title);
  const [category, setCategory] = useState(session.category || "Generelt");
  const options = categories.includes(category) ? categories : [category, ...categories];

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    updateSessionDetails(session.id, { title: title.trim(), category });
    onClose();
  }

  return (
    <Modal
      title="Navn og fag"
      onClose={onClose}
      size="sm"
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="submit"
            form="mindmap-details-form"
            disabled={!title.trim()}
            className="btn btn-primary"
          >
            Lagre
          </button>
        </>
      }
    >
      <form id="mindmap-details-form" onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block font-semibold">Navn</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            className="input w-full"
          />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">Fag</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="select w-full"
          >
            {options.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </form>
    </Modal>
  );
}
