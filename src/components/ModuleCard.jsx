import { EyeOff } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ACCENT_FILL } from "../lib/accents";

function ModuleCard({
  id,
  icon: Icon,
  image,
  title,
  description,
  accent = "primary",
  onClick,
  isEditMode = false,
  onRemove,
  categories = [],
  currentCategoryId,
  onMoveToCategory,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: !isEditMode,
  });

  const body = (
    <>
      {image ? (
        <img src={image} alt="" className="size-14 shrink-0 rounded-box object-cover" />
      ) : (
        <span
          className={`flex size-14 shrink-0 items-center justify-center rounded-box ${ACCENT_FILL[accent]}`}
        >
          <Icon className="size-7" strokeWidth={2.25} aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-xl leading-tight font-bold text-ink">{title}</span>
        <span className="mt-1 block leading-snug text-ink-muted">{description}</span>
      </span>
    </>
  );

  const cardClass =
    "flex h-full w-full items-center gap-4 rounded-box border border-base-300 bg-base-100 p-4 text-left shadow-clay";

  if (!isEditMode) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${cardClass} cursor-pointer transition-[border-color,box-shadow,translate] duration-150 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg active:translate-y-0`}
      >
        {body}
      </button>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: isDragging ? undefined : transition,
      }}
      className={`flex flex-col rounded-box border-2 border-dashed border-primary/50 bg-base-100 ${
        isDragging ? "relative z-30 shadow-2xl" : ""
      }`}
    >
      <div
        className="flex flex-1 cursor-grab touch-none items-center gap-4 p-4 active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        {body}
      </div>
      <div className="flex items-center gap-2 border-t border-base-300 p-2">
        <select
          aria-label={`Flytt ${title} til kategori`}
          value={currentCategoryId || ""}
          onChange={(e) => onMoveToCategory(e.target.value)}
          className="select select-sm min-w-0 flex-1"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Skjul ${title}`}
          className="btn btn-ghost btn-sm"
        >
          <EyeOff className="size-4" aria-hidden="true" />
          Skjul
        </button>
      </div>
    </div>
  );
}

export default ModuleCard;
