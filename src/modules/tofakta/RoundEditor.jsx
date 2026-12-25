import { Trash2 } from "lucide-react";
import StatementField from "./StatementField";

function RoundEditor({
  round,
  index,
  onUpdateStatement,
  onSetLieIndex,
  onUpdateHeading,
  onDelete,
  canDelete,
}) {
  return (
    <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="shrink-0 font-heading text-xl font-bold">Runde {index + 1}</h2>
        <input
          value={round.heading ?? ""}
          onChange={(e) => onUpdateHeading(e.target.value)}
          placeholder="Overskrift (valgfritt)"
          aria-label={`Overskrift for runde ${index + 1}`}
          className="input min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={onDelete}
          disabled={!canDelete}
          aria-label={`Slett runde ${index + 1}`}
          title="Slett runde"
          className="btn btn-square btn-ghost text-error"
        >
          <Trash2 className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid gap-4 @min-[55rem]:grid-cols-3">
        {round.statements.map((statement, i) => (
          <StatementField
            key={statement.id}
            statement={statement}
            index={i}
            isLie={round.lieIndex === i}
            onChangeText={(text) => onUpdateStatement(i, { text })}
            onSetLie={() => onSetLieIndex(i)}
            onImageChange={(imagePath) => onUpdateStatement(i, { imagePath })}
          />
        ))}
      </div>
    </section>
  );
}

export default RoundEditor;
