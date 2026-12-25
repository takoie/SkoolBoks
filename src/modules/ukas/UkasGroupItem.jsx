import { useState } from "react";
import {
  Check,
  RotateCcw,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Pencil,
  CalendarArrowDown,
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

/** Student names, or an empty list when the group is just named after its one student. */
export function getListedStudents(group) {
  const students = group.students || [];
  return students.length === 1 && students[0] === group.name ? [] : students;
}

export default function UkasGroupItem({
  group,
  index,
  totalCount,
  isNext,
  onMarkCompleted,
  onMarkPlanned,
  onShiftRest,
  onUpdateGroup,
  onDeleteGroup,
  onMoveUp,
  onMoveDown,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: group.id,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [studentsText, setStudentsText] = useState("");

  const isCompleted = group.status === "completed";
  const students = getListedStudents(group);

  function startEditing() {
    setNameInput(group.name || "");
    setStudentsText((group.students || []).join(", "));
    setIsEditing(true);
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    onUpdateGroup(group.id, {
      name: nameInput.trim() || `Gruppe ${index + 1}`,
      students: studentsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setIsEditing(false);
  }

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex flex-wrap items-center gap-3 rounded-box border bg-base-100 p-3 ${
        isDragging ? "relative z-20 border-primary shadow-2xl" : "shadow-clay"
      } ${isNext ? "border-2 border-primary" : "border-base-300"}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-ink-muted hover:text-ink active:cursor-grabbing"
        aria-label="Dra for å endre rekkefølge"
        title="Dra for å endre rekkefølge"
      >
        <GripVertical className="size-6" aria-hidden="true" />
      </button>

      <div
        className={`flex min-w-20 shrink-0 flex-col items-center rounded-field px-3 py-1.5 leading-tight ${
          isCompleted
            ? "bg-success text-success-content"
            : isNext
            ? "bg-primary text-primary-content"
            : "bg-base-200"
        }`}
      >
        <span className="font-heading text-lg font-bold">
          {group.assignedWeek ? `Uke ${group.assignedWeek}` : "Uten uke"}
        </span>
        {group.assignedYear && <span className="text-sm">{group.assignedYear}</span>}
      </div>

      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="flex min-w-60 flex-1 flex-wrap gap-2">
          <input
            type="text"
            autoFocus
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Gruppenavn"
            aria-label="Gruppenavn"
            className="input w-48"
          />
          <input
            type="text"
            value={studentsText}
            onChange={(e) => setStudentsText(e.target.value)}
            placeholder="Elever, skilt med komma"
            aria-label="Elever, skilt med komma"
            className="input min-w-56 flex-1"
          />
          <button type="submit" className="btn btn-primary">
            Lagre
          </button>
          <button type="button" onClick={() => setIsEditing(false)} className="btn btn-ghost">
            Avbryt
          </button>
        </form>
      ) : (
        <>
          <div className="min-w-40 flex-1">
            <h3 className="flex flex-wrap items-center gap-2 font-heading text-lg font-bold">
              {group.name || `Gruppe ${index + 1}`}
              {isNext && <span className="badge badge-primary">Neste ut</span>}
              {isCompleted && <span className="badge badge-success">Gjennomført</span>}
            </h3>
            {students.length > 0 && <p className="text-ink-muted">{students.join(", ")}</p>}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-1">
            {isCompleted ? (
              <button type="button" onClick={() => onMarkPlanned(group.id)} className="btn">
                <RotateCcw className="size-5" aria-hidden="true" />
                Sett som planlagt
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onShiftRest(group.id)}
                  className="btn"
                  title="Skyv denne og resten én uke fram"
                >
                  <CalendarArrowDown className="size-5" aria-hidden="true" />
                  Utsett
                </button>
                <button type="button" onClick={() => onMarkCompleted(group.id)} className="btn">
                  <Check className="size-5 text-success" aria-hidden="true" />
                  Gjennomført
                </button>
              </>
            )}
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMoveUp(index)}
              className="btn btn-square btn-ghost"
              aria-label="Flytt opp"
              title="Flytt opp"
            >
              <ArrowUp className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={index === totalCount - 1}
              onClick={() => onMoveDown(index)}
              className="btn btn-square btn-ghost"
              aria-label="Flytt ned"
              title="Flytt ned"
            >
              <ArrowDown className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={startEditing}
              className="btn btn-square btn-ghost"
              aria-label="Rediger gruppe"
              title="Rediger gruppe"
            >
              <Pencil className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteGroup(group.id)}
              className="btn btn-square btn-ghost text-error"
              aria-label="Slett gruppe"
              title="Slett gruppe"
            >
              <Trash2 className="size-5" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </li>
  );
}
