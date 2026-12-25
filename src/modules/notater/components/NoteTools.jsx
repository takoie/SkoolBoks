import { Bold, Italic, List } from "lucide-react";
import { NOTE_FILLS, toggleBulletList } from "../noteStyles";

const SIZES = [
  { id: "sm", label: "Liten" },
  { id: "base", label: "Normal" },
  { id: "lg", label: "Stor" },
  { id: "xl", label: "Ekstra stor" },
];

const toolButton = "btn btn-square btn-ghost";

/** Text formatting for one note. */
export function NoteFormatTools({ note, onUpdate, onNote = false }) {
  // On a coloured note the tools take their colour from the note.
  const button = onNote ? `${toolButton} text-inherit hover:bg-black/10` : toolButton;
  const pressed = onNote ? "bg-black/15" : "btn-active";

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={() => onUpdate({ isBold: !note.isBold })}
        aria-pressed={Boolean(note.isBold)}
        aria-label="Fet skrift"
        title="Fet skrift"
        className={`${button} ${note.isBold ? pressed : ""}`}
      >
        <Bold className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onUpdate({ isItalic: !note.isItalic })}
        aria-pressed={Boolean(note.isItalic)}
        aria-label="Kursiv"
        title="Kursiv"
        className={`${button} ${note.isItalic ? pressed : ""}`}
      >
        <Italic className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onUpdate({ content: toggleBulletList(note.content) })}
        aria-label="Punktliste"
        title="Punktliste"
        className={button}
      >
        <List className="size-5" aria-hidden="true" />
      </button>
      <select
        value={note.fontSize || "base"}
        onChange={(e) => onUpdate({ fontSize: e.target.value })}
        aria-label="Tekststørrelse"
        className={
          onNote
            ? "h-11 cursor-pointer rounded-field bg-transparent px-2 font-semibold hover:bg-black/10 [&>option]:bg-base-100 [&>option]:text-ink"
            : "select w-32"
        }
      >
        {SIZES.map((size) => (
          <option key={size.id} value={size.id}>
            {size.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function NoteColorPicker({ note, onUpdate }) {
  return (
    <div className="flex items-center">
      {NOTE_FILLS.map((color) => (
        <button
          key={color.id}
          type="button"
          onClick={() => onUpdate({ color: color.id })}
          aria-pressed={note.color === color.id}
          aria-label={`Farge: ${color.name}`}
          title={color.name}
          className="flex h-11 w-9 cursor-pointer items-center justify-center"
        >
          <span
            className={`rounded-full border-2 border-current/50 ${color.fill} ${
              note.color === color.id ? "size-7 ring-2 ring-current" : "size-6"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
