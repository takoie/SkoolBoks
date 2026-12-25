import { useState } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Play, Share2, Smile } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { createEmptyDilemma } from "../../lib/dilemmaTypes";
import ModulePage from "../../components/ui/ModulePage";
import ImageField from "../tofakta/ImageField";
import { DilemmaExportModal } from "./DilemmaShareModals";
import { EmojiPickerModal } from "./EmojiPicker";

/** Duplicated sessions point to the same image files, so a file may still be in use. */
function isImageShared(path) {
  let count = 0;
  for (const session of Object.values(useAppStore.getState().dilemmaSessions)) {
    for (const dilemma of session.dilemmas || []) {
      if (dilemma.leftOption?.imagePath === path) count += 1;
      if (dilemma.rightOption?.imagePath === path) count += 1;
    }
  }
  return count > 1;
}

function OptionEditor({ label, option, onChange }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  return (
    <ImageField
      imagePath={option.imagePath}
      onImageChange={(path) => onChange("imagePath", path ?? "")}
      isImageShared={isImageShared}
      className="rounded-box border-2 border-base-300 p-4"
    >
      <label className="block">
        <span className="mb-1 block font-semibold">{label}</span>
        <textarea
          rows={2}
          value={option.text}
          onChange={(e) => onChange("text", e.target.value)}
          placeholder="Skriv alternativet"
          className="textarea w-full text-lg"
        />
      </label>
      <button
        type="button"
        onClick={() => setIsPickerOpen(true)}
        className="btn w-fit"
      >
        {option.icon ? (
          <span className="text-2xl">{option.icon}</span>
        ) : (
          <Smile className="size-5" aria-hidden="true" />
        )}
        {option.icon ? "Bytt emoji" : "Velg emoji"}
      </button>
      {isPickerOpen && (
        <EmojiPickerModal
          currentEmoji={option.icon}
          onSelect={(emoji) => onChange("icon", emoji)}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </ImageField>
  );
}

function SessionEditor({ sessionId, onBack, onPresent }) {
  const session = useAppStore((s) => s.dilemmaSessions[sessionId]);
  const updateDilemmaSession = useAppStore((s) => s.updateDilemmaSession);
  const [showExportModal, setShowExportModal] = useState(false);

  if (!session) return null;

  function handleTitleChange(title) {
    updateDilemmaSession(session.id, { title });
  }

  function handleDescriptionChange(description) {
    updateDilemmaSession(session.id, { description });
  }

  function handleDilemmaChange(index, field, value) {
    const nextDilemmas = [...session.dilemmas];
    nextDilemmas[index] = {
      ...nextDilemmas[index],
      [field]: value,
    };
    updateDilemmaSession(session.id, { dilemmas: nextDilemmas });
  }

  function handleOptionChange(dilemmaIndex, side, field, value) {
    const nextDilemmas = [...session.dilemmas];
    const current = nextDilemmas[dilemmaIndex];
    const sideKey = side === "left" ? "leftOption" : "rightOption";

    nextDilemmas[dilemmaIndex] = {
      ...current,
      [sideKey]: {
        ...current[sideKey],
        [field]: value,
      },
    };
    updateDilemmaSession(session.id, { dilemmas: nextDilemmas });
  }

  function handleAddDilemma() {
    const newDilemma = createEmptyDilemma(session.dilemmas.length + 1);
    updateDilemmaSession(session.id, {
      dilemmas: [...session.dilemmas, newDilemma],
    });
  }

  function handleDeleteDilemma(index) {
    if (session.dilemmas.length <= 1) return;
    const nextDilemmas = session.dilemmas.filter((_, i) => i !== index);
    updateDilemmaSession(session.id, { dilemmas: nextDilemmas });
  }

  function handleMoveDilemma(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= session.dilemmas.length) return;

    const nextDilemmas = [...session.dilemmas];
    const temp = nextDilemmas[index];
    nextDilemmas[index] = nextDilemmas[targetIndex];
    nextDilemmas[targetIndex] = temp;

    updateDilemmaSession(session.id, { dilemmas: nextDilemmas });
  }

  return (
    <ModulePage
      title="Rediger dilemmaer"
      onBack={onBack}
      backLabel="Tilbake til øktene"
      actions={
        <>
          <button type="button" onClick={() => setShowExportModal(true)} className="btn">
            <Share2 className="size-5" aria-hidden="true" />
            Del
          </button>
          <button type="button" onClick={onPresent} className="btn btn-primary">
            <Play className="size-5 fill-current" aria-hidden="true" />
            Kjør økt
          </button>
        </>
      }
      className="gap-5"
    >
      <div className="grid gap-4 @min-[50rem]:grid-cols-2">
        <label>
          <span className="mb-1 block font-semibold">Tittel</span>
          <input
            type="text"
            value={session.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Ville du helst?"
            className="input input-lg w-full font-bold"
          />
        </label>
        <label>
          <span className="mb-1 block font-semibold">Beskrivelse (valgfritt)</span>
          <input
            type="text"
            value={session.description ?? ""}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            placeholder="Oppstart for 6. trinn"
            className="input input-lg w-full"
          />
        </label>
      </div>

      <div className="grid gap-5 @min-[100rem]:grid-cols-2">
        {session.dilemmas.map((dilemma, idx) => (
          <section
            key={dilemma.id}
            className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
          >
            <div className="mb-4 flex items-center gap-2">
              <h2 className="shrink-0 font-heading text-xl font-bold">{idx + 1}</h2>
              <input
                type="text"
                value={dilemma.title}
                onChange={(e) => handleDilemmaChange(idx, "title", e.target.value)}
                placeholder="Spørsmål eller tema"
                aria-label={`Spørsmål eller tema for dilemma ${idx + 1}`}
                className="input min-w-0 flex-1 text-lg font-semibold"
              />
              <button
                type="button"
                onClick={() => handleMoveDilemma(idx, -1)}
                disabled={idx === 0}
                aria-label="Flytt opp"
                title="Flytt opp"
                className="btn btn-square btn-ghost"
              >
                <ArrowUp className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleMoveDilemma(idx, 1)}
                disabled={idx === session.dilemmas.length - 1}
                aria-label="Flytt ned"
                title="Flytt ned"
                className="btn btn-square btn-ghost"
              >
                <ArrowDown className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDilemma(idx)}
                disabled={session.dilemmas.length <= 1}
                aria-label="Slett dilemma"
                title="Slett dilemma"
                className="btn btn-square btn-ghost text-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <OptionEditor
                label="Venstre side"
                option={dilemma.leftOption}
                onChange={(field, value) => handleOptionChange(idx, "left", field, value)}
              />
              <OptionEditor
                label="Høyre side"
                option={dilemma.rightOption}
                onChange={(field, value) => handleOptionChange(idx, "right", field, value)}
              />
            </div>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAddDilemma}
        className="btn w-full border-dashed btn-outline btn-lg"
      >
        <Plus className="size-5" aria-hidden="true" />
        Legg til dilemma
      </button>

      {showExportModal && (
        <DilemmaExportModal session={session} onClose={() => setShowExportModal(false)} />
      )}
    </ModulePage>
  );
}

export default SessionEditor;
