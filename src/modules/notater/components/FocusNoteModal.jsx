import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Lock, Printer, Copy, Check } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import { getNoteStyle, getTextStyleClass } from "../noteStyles";
import { escapeHtml, printHtml } from "../printHtml";

const FONT_SIZES = { sm: "text-2xl", base: "text-4xl", lg: "text-5xl", xl: "text-6xl" };

/** One note as large as possible, for showing to the class. */
export default function FocusNoteModal({
  notes = [],
  initialNoteId,
  isUnlockedMap = {},
  onClose,
  onUpdateNote,
}) {
  // By id, so the same note stays open when the list around it changes.
  const [currentId, setCurrentId] = useState(initialNoteId);
  const [copied, setCopied] = useState(false);

  const currentIndex = Math.max(
    0,
    notes.findIndex((n) => n.id === currentId)
  );
  const note = notes[currentIndex];
  const previousId = notes[currentIndex - 1]?.id;
  const nextId = notes[currentIndex + 1]?.id;

  useEffect(() => {
    function handleKeyDown(e) {
      // Arrow keys move the text cursor while writing.
      if (e.target.matches?.("input, textarea")) return;
      if (e.key === "ArrowLeft" && previousId) setCurrentId(previousId);
      if (e.key === "ArrowRight" && nextId) setCurrentId(nextId);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previousId, nextId]);

  if (!note) return null;

  const isUnlocked = !note.isLocked || isUnlockedMap[note.id];

  async function handleCopyText() {
    await navigator.clipboard.writeText(`${note.title || ""}\n\n${note.content || ""}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal
      title={note.category || "Notat"}
      onClose={onClose}
      className="h-full max-w-[110rem]!"
      actions={
        <>
          {isUnlocked && (
            <div className="mr-auto flex gap-2">
              <button type="button" onClick={handleCopyText} className="btn">
                {copied ? (
                  <Check className="size-5" aria-hidden="true" />
                ) : (
                  <Copy className="size-5" aria-hidden="true" />
                )}
                {copied ? "Kopiert" : "Kopier"}
              </button>
              <button
                type="button"
                onClick={() =>
                  printHtml(
                    `<h1>${escapeHtml(note.title)}</h1><p style="font-size:1.25rem;white-space:pre-wrap">${escapeHtml(note.content)}</p>`
                  )
                }
                className="btn"
              >
                <Printer className="size-5" aria-hidden="true" />
                Skriv ut
              </button>
            </div>
          )}
          {notes.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentId(previousId)}
                disabled={!previousId}
                className="btn"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
                Forrige
              </button>
              <span className="min-w-16 text-center text-ink-muted">
                {currentIndex + 1} av {notes.length}
              </span>
              <button
                type="button"
                onClick={() => setCurrentId(nextId)}
                disabled={!nextId}
                className="btn"
              >
                Neste
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      }
    >
      <div
        className={`flex h-full flex-col gap-4 rounded-box border border-base-300 p-6 ${getNoteStyle(note.color).fill}`}
      >
        {!isUnlocked ? (
          <div className="m-auto flex flex-col items-center gap-4 text-center">
            <Lock className="size-16" aria-hidden="true" />
            <p className="text-2xl font-semibold">Lås opp notatet i oversikten først.</p>
          </div>
        ) : (
          <>
            <input
              type="text"
              spellCheck={false}
              value={note.title || ""}
              onChange={(e) => onUpdateNote(note.id, { title: e.target.value })}
              placeholder="Tittel"
              aria-label="Tittel"
              className={`w-full shrink-0 rounded-sm bg-transparent font-heading text-5xl font-extrabold placeholder:text-current/70 ${
                note.isItalic ? "italic" : ""
              }`}
            />
            <textarea
              spellCheck={false}
              value={note.content || ""}
              onChange={(e) => onUpdateNote(note.id, { content: e.target.value })}
              placeholder="Skriv her"
              aria-label="Innhold"
              className={`min-h-0 w-full flex-1 resize-none rounded-sm bg-transparent leading-snug placeholder:text-current/70 ${
                FONT_SIZES[note.fontSize] ?? FONT_SIZES.base
              } ${getTextStyleClass(note)}`}
            />
          </>
        )}
      </div>
    </Modal>
  );
}
