import { Check } from "lucide-react";

/** Name buttons that share the free space. `night` is for the dark night scene. */
function PlayerGrid({ players, selectedIds, onSelect, night = false }) {
  const idleClass = night
    ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
    : "border-base-300 bg-base-200 text-ink hover:border-primary";
  // Night picks are secret, so they are marked quietly in case someone peeks.
  const selectedClass = night
    ? "border-accent bg-accent/20 text-white"
    : "border-accent bg-accent text-accent-content";

  return (
    <div className="grid min-h-0 flex-1 auto-rows-[minmax(2.75rem,12cqh)] grid-cols-[repeat(auto-fill,minmax(min(100%,max(11.5rem,11cqw)),1fr))] content-center gap-2 overflow-y-auto p-1">
      {players.map((player) => {
        const isSelected = selectedIds.includes(player.id);
        return (
          <button
            key={player.id}
            type="button"
            onClick={() => onSelect(player.id)}
            aria-pressed={isSelected}
            className={`flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-field border px-3 font-heading text-[max(1.25rem,min(1.5cqw,3cqh))] font-bold ${
              isSelected ? selectedClass : idleClass
            }`}
          >
            {isSelected && <Check className="size-6 shrink-0" aria-hidden="true" />}
            <span className="truncate">{player.name}</span>
          </button>
        );
      })}
    </div>
  );
}

export default PlayerGrid;
