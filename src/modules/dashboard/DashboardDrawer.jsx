import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import ModuleCard from "../../components/ModuleCard";

export default function DashboardDrawer({
  cat,
  index,
  totalCategories,
  isCollapsed,
  isEditingThisCat,
  editingName,
  setEditingName,
  setEditingCategoryId,
  onToggleCollapse,
  onRenameSubmit,
  onMoveCategory,
  onDeleteCategory,
  isEditMode,
  setActiveModule,
  hideModule,
  moveModuleToCategory,
  categoryOptions,
}) {
  // Without this an empty category could not receive a dragged module.
  const { setNodeRef, isOver } = useDroppable({ id: cat.id, disabled: !isEditMode });

  return (
    <div
      id={`cat-container-${cat.id}`}
      ref={setNodeRef}
      className={`rounded-box ${isOver ? "bg-primary/10" : ""}`}
    >
      {/* Category Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {isEditingThisCat ? (
            <form onSubmit={(e) => onRenameSubmit(cat.id, e)} className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                className="input text-lg font-bold"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Lagre
              </button>
            </form>
          ) : (
            <h2>
              <button
                type="button"
                onClick={() => onToggleCollapse(cat.id)}
                className="flex cursor-pointer items-center gap-2 rounded-field font-heading text-2xl font-bold text-ink"
                aria-expanded={!isCollapsed}
              >
                {cat.name}
                <ChevronDown
                  className={`size-5 text-ink-muted transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h2>
          )}
        </div>

        {/* Actions in Edit Mode */}
        {isEditMode && (
          <div className="flex items-center gap-1.5">
            {!isEditingThisCat && (
              <button
                type="button"
                onClick={() => {
                  setEditingCategoryId(cat.id);
                  setEditingName(cat.name);
                }}
                aria-label={`Endre navn på ${cat.name}`}
                title="Endre navn"
                className="btn btn-square btn-sm"
              >
                <Pencil size={15} />
              </button>
            )}

            <button
              type="button"
              onClick={() => onMoveCategory(index, index - 1)}
              disabled={index === 0}
              aria-label={`Flytt ${cat.name} opp`}
              title="Flytt opp"
              className="btn btn-square btn-sm"
            >
              <ChevronUp size={16} />
            </button>

            <button
              type="button"
              onClick={() => onMoveCategory(index, index + 1)}
              disabled={index === totalCategories - 1}
              aria-label={`Flytt ${cat.name} ned`}
              title="Flytt ned"
              className="btn btn-square btn-sm"
            >
              <ChevronDown size={16} />
            </button>

            {totalCategories > 1 && (
              <button
                type="button"
                onClick={() => onDeleteCategory(cat.id)}
                aria-label={`Slett kategori ${cat.name}`}
                title="Slett kategori"
                className="btn btn-square btn-sm text-error"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modules Grid */}
      {!isCollapsed && (
        <SortableContext items={cat.modules.map((m) => m.id)} strategy={rectSortingStrategy}>
          {cat.modules.length === 0 ? (
            <div className="flex w-full items-center justify-center rounded-box border-2 border-dashed border-base-300 p-6 text-center text-ink-muted">
              <span className="font-body text-base">
                Kategorien er tom. Trykk «Tilpass», og dra en modul hit.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(20rem,1fr))] gap-3">
              {cat.modules.map((m) => (
                <ModuleCard
                  key={m.id}
                  id={m.id}
                  icon={m.icon}
                  image={m.image}
                  title={m.title}
                  description={m.description}
                  accent={m.accent}
                  onClick={() => setActiveModule(m.id)}
                  isEditMode={isEditMode}
                  onRemove={() => hideModule(m.id)}
                  categories={categoryOptions}
                  currentCategoryId={cat.id}
                  onMoveToCategory={(targetCatId) => moveModuleToCategory(m.id, targetCatId)}
                />
              ))}
            </div>
          )}
        </SortableContext>
      )}
    </div>
  );
}
