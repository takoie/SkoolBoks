import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Lock,
  LockOpen,
  Trash2,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  Expand,
} from "lucide-react";
import { getNoteStyle, getTextStyleClass } from "../noteStyles";
import { NoteColorPicker, NoteFormatTools } from "./NoteTools";

const FONT_SIZES = { sm: "text-sm", base: "text-base", lg: "text-xl", xl: "text-3xl" };
const iconButton = "btn btn-square btn-ghost text-inherit hover:bg-black/10";

function formatDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("no-NO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PersonalNoteCard({
  note,
  categories,
  isUnlocked,
  onUpdate,
  onDeleteRequest,
  onToggleLock,
  onRemovePassword,
  onMoveLeft,
  onMoveRight,
  canMoveLeft,
  canMoveRight,
  onFocusNote,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: note.id,
  });

  // Notes may have a category that has since been removed from the list.
  const categoryOptions =
    note.category && !categories.includes(note.category)
      ? [note.category, ...categories]
      : categories;

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition: isDragging ? "none" : transition,
      }}
      className={`flex flex-col rounded-box ${getNoteStyle(note.color).fill} ${
        isDragging ? "relative z-20 shadow-2xl" : "shadow-clay"
      }`}
    >
      <div className="flex items-center gap-1 border-b border-black/15 p-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
          aria-label="Dra for å endre rekkefølge"
          title="Dra for å endre rekkefølge"
        >
          <GripVertical className="size-5" aria-hidden="true" />
        </button>
        <select
          value={note.category || ""}
          onChange={(e) => onUpdate({ category: e.target.value })}
          disabled={!isUnlocked}
          aria-label="Kategori"
          className="h-11 min-w-0 flex-1 cursor-pointer rounded-field bg-transparent px-1 font-semibold hover:bg-black/10 [&>option]:bg-base-100 [&>option]:text-ink"
        >
          <option value="">Uten kategori</option>
          {categoryOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onFocusNote(note.id)}
          aria-label="Vis stort"
          title="Vis stort"
          className={iconButton}
        >
          <Expand className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onToggleLock(note)}
          aria-label={
            note.isLocked ? (isUnlocked ? "Lås notatet" : "Lås opp") : "Beskytt med passord"
          }
          title={note.isLocked ? (isUnlocked ? "Lås notatet" : "Lås opp") : "Beskytt med passord"}
          className={iconButton}
        >
          {!note.isLocked ? (
            <KeyRound className="size-5" aria-hidden="true" />
          ) : isUnlocked ? (
            <LockOpen className="size-5" aria-hidden="true" />
          ) : (
            <Lock className="size-5" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onDeleteRequest(note)}
          aria-label="Slett notat"
          title="Slett notat"
          className={iconButton}
        >
          <Trash2 className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-h-52 flex-1 flex-col gap-2 p-4">
        {!isUnlocked ? (
          <div className="m-auto flex flex-col items-center gap-3 text-center">
            <Lock className="size-10" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold">{note.title || "Låst notat"}</h3>
            <button
              type="button"
              onClick={() => onToggleLock(note)}
              className="btn border-current/40 bg-transparent text-inherit shadow-none hover:bg-black/10"
            >
              Lås opp
            </button>
          </div>
        ) : (
          <>
            <input
              type="text"
              spellCheck={false}
              value={note.title || ""}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Tittel"
              aria-label="Tittel"
              className={`w-full rounded-sm bg-transparent font-heading text-xl font-bold placeholder:text-current/70 ${
                note.isItalic ? "italic" : ""
              }`}
            />
            <textarea
              spellCheck={false}
              value={note.content || ""}
              onChange={(e) => onUpdate({ content: e.target.value })}
              placeholder="Skriv her"
              aria-label="Innhold"
              rows={5}
              className={`w-full flex-1 resize-none rounded-sm bg-transparent placeholder:text-current/70 ${
                FONT_SIZES[note.fontSize] ?? FONT_SIZES.base
              } ${getTextStyleClass(note)}`}
            />
          </>
        )}
      </div>

      {isUnlocked && (
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-t border-black/15 px-2 py-1">
          <NoteFormatTools note={note} onUpdate={onUpdate} onNote />
          <NoteColorPicker note={note} onUpdate={onUpdate} />
        </div>
      )}
      <div className="flex items-center gap-1 px-2 pb-1">
        <span className="flex-1 px-1 text-sm">{formatDate(note.createdAt)}</span>
        {note.isLocked && isUnlocked && (
          <button
            type="button"
            onClick={() => onRemovePassword(note)}
            className="btn btn-ghost px-3 text-sm text-inherit hover:bg-black/10"
          >
            Fjern passord
          </button>
        )}
        <button
          type="button"
          onClick={onMoveLeft}
          disabled={!canMoveLeft}
          aria-label="Flytt før"
          title="Flytt før"
          className={`${iconButton} disabled:opacity-40`}
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onMoveRight}
          disabled={!canMoveRight}
          aria-label="Flytt etter"
          title="Flytt etter"
          className={`${iconButton} disabled:opacity-40`}
        >
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
