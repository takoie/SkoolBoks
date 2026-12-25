import { useState } from "react";
import { Presentation } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import { BOARD_THEMES } from "../../../lib/notaterTypes";
import { getBoardStyle } from "../noteStyles";

export default function NewBoardModal({ onConfirm, onClose }) {
  const [title, setTitle] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("chalkboard");

  function handleSubmit(e) {
    e.preventDefault();
    if (title.trim()) onConfirm(title.trim(), selectedTheme);
  }

  return (
    <Modal
      title="Ny klassetavle"
      icon={Presentation}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="submit"
            form="new-board-form"
            disabled={!title.trim()}
            className="btn btn-primary"
          >
            Opprett tavle
          </button>
        </>
      }
    >
      <form id="new-board-form" onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-1 block font-semibold">Navn</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="1T, kapittel 4"
            autoFocus
            className="input w-full"
          />
        </label>
        <fieldset>
          <legend className="mb-1 font-semibold">Bakgrunn</legend>
          <div className="grid grid-cols-2 gap-3">
            {BOARD_THEMES.map((theme) => {
              const style = getBoardStyle(theme.id);
              const isSelected = selectedTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setSelectedTheme(theme.id)}
                  aria-pressed={isSelected}
                  style={{ backgroundImage: style.image, backgroundSize: "1.5rem 1.5rem" }}
                  className={`h-20 cursor-pointer rounded-field font-semibold ${style.className} ${
                    isSelected ? "ring-4 ring-primary" : "ring-1 ring-base-300"
                  }`}
                >
                  {theme.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
