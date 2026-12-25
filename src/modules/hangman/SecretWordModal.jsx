import { useId, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import Modal from "../../components/ui/Modal";

/** Masked input for the secret word, for when a separate window is not an option. */
export default function SecretWordModal({ onClose, onSubmitWord }) {
  const [draftWord, setDraftWord] = useState("");
  const [hideText, setHideText] = useState(true);
  const formId = useId();

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = draftWord.trim();
    if (!trimmed) return;
    onSubmitWord(trimmed);
    onClose();
  }

  return (
    <Modal
      title="Skriv inn hemmelig ord"
      icon={Lock}
      size="sm"
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="submit"
            form={formId}
            disabled={!draftWord.trim()}
            className="btn btn-primary"
          >
            Start spillet
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit}>
        <p className="mb-3">Bokstavene vises som prikker, så klassen ikke ser ordet.</p>
        <div className="flex gap-2">
          <input
            type={hideText ? "password" : "text"}
            value={draftWord}
            onChange={(e) => setDraftWord(e.target.value)}
            aria-label="Hemmelig ord"
            autoFocus
            autoComplete="off"
            spellCheck="false"
            className="input input-lg min-w-0 flex-1 font-heading text-2xl font-bold [&::-ms-reveal]:hidden"
          />
          <button
            type="button"
            onClick={() => setHideText((v) => !v)}
            aria-label={hideText ? "Vis bokstavene" : "Skjul bokstavene"}
            title={hideText ? "Vis bokstavene" : "Skjul bokstavene"}
            className="btn btn-square btn-lg"
          >
            {hideText ? (
              <Eye className="size-6" aria-hidden="true" />
            ) : (
              <EyeOff className="size-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
