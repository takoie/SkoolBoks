import { useEffect, useRef } from "react";
import { Megaphone, Undo2 } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { getCurrentReviewGroupId } from "../../lib/stiansGame";

const MARK_OPTIONS = [
  { mark: 1, short: "✓", label: "Godkjent", active: "btn-success" },
  { mark: 0.5, short: "½", label: "Halvt riktig", active: "btn-warning" },
  { mark: 0, short: "✗", label: "Ikke godkjent", active: "btn-error" },
  { mark: -1, short: "−1", label: "Minuspoeng", active: "btn-neutral" },
];

export default function StiansReview() {
  const stiansGame = useAppStore((s) => s.stiansGame);
  const markStiansApproval = useAppStore((s) => s.markStiansApproval);
  const canUndoMark = useAppStore((s) => !!s.stiansGameUndo);
  const undoStiansMark = useAppStore((s) => s.undoStiansMark);
  const { review, categories, groups, leadGroupId } = stiansGame;
  const nextRowRef = useRef(null);

  const category = review ? categories[review.categoryIndex] : null;
  const nextGroupId = review ? getCurrentReviewGroupId(stiansGame) : null;

  useEffect(() => {
    nextRowRef.current?.focus();
  }, [nextGroupId, category]);

  if (!review) return null;
  const groupsById = Object.fromEntries(groups.map((g) => [g.id, g]));
  const remaining = review.groupOrder.filter(
    (id) => review.marks[id]?.[category] === undefined
  ).length;

  return (
    <div className="flex min-h-0 flex-[3] flex-col gap-4">
      <div role="status" aria-live="polite" className="shrink-0 text-center">
        <h2 className="text-[max(1.75rem,min(4cqw,7cqh))] leading-tight font-extrabold text-ink">
          {category}
        </h2>
        <p className="text-lg text-ink-muted">
          Kategori {review.categoryIndex + 1} av {categories.length}, {remaining} lag
          gjenstår
        </p>
      </div>
      <ul className="grid min-h-0 flex-1 auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-3 overflow-y-auto p-0.5">
        {review.groupOrder.map((groupId) => {
          const group = groupsById[groupId];
          const mark = review.marks[groupId]?.[category];
          const isNext = groupId === nextGroupId;
          return (
            <li
              key={groupId}
              ref={isNext ? nextRowRef : null}
              tabIndex={isNext ? -1 : undefined}
              aria-current={isNext ? "true" : undefined}
              className={`flex min-h-26 flex-col justify-center gap-2 rounded-box border bg-base-100 p-2 shadow-clay outline-none ${
                isNext ? "border-primary ring-3 ring-primary" : "border-base-300"
              }`}
            >
              <h3 className="flex min-w-0 items-center justify-center gap-2 text-2xl font-bold text-ink">
                <span className="truncate">{group?.name}</span>
                {groupId === leadGroupId && (
                  <Megaphone className="size-6 shrink-0" aria-label="Ropte først" />
                )}
              </h3>
              <div className="flex gap-2">
                {MARK_OPTIONS.map((option) => (
                  <button
                    key={option.mark}
                    type="button"
                    onClick={() => markStiansApproval(groupId, option.mark)}
                    aria-label={`${option.label} for ${group?.name}`}
                    aria-pressed={mark === option.mark}
                    title={option.label}
                    className={`btn min-w-0 flex-1 px-0 text-2xl btn-lg ${
                      mark === option.mark ? option.active : ""
                    }`}
                  >
                    {option.short}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      {canUndoMark && (
        <button
          type="button"
          onClick={undoStiansMark}
          className="btn shrink-0 self-center"
        >
          <Undo2 className="size-5" aria-hidden="true" />
          Angre siste vurdering
        </button>
      )}
    </div>
  );
}
