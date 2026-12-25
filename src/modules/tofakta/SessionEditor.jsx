import { Plus, Play } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { deleteStatementImage, isRoundComplete } from "../../lib/tofakta";
import ModulePage from "../../components/ui/ModulePage";
import RoundEditor from "./RoundEditor";

function SessionEditor({ sessionId, onBack, onPresent }) {
  const session = useAppStore((s) => s.tofaktaSessions[sessionId]);
  const renameTofaktaSession = useAppStore((s) => s.renameTofaktaSession);
  const addTofaktaRound = useAppStore((s) => s.addTofaktaRound);
  const deleteTofaktaRound = useAppStore((s) => s.deleteTofaktaRound);
  const updateTofaktaStatement = useAppStore((s) => s.updateTofaktaStatement);
  const setTofaktaLieIndex = useAppStore((s) => s.setTofaktaLieIndex);
  const setTofaktaRoundHeading = useAppStore((s) => s.setTofaktaRoundHeading);

  if (!session) return null;

  const canPresent = session.rounds.length > 0 && session.rounds.every(isRoundComplete);

  function handleDeleteRound(round) {
    if (session.rounds.length <= 1) return;
    const hasContent = round.statements.some((s) => s.text.trim() || s.imagePath);
    if (hasContent && !window.confirm("Er du sikker på at du vil slette runden?")) return;
    deleteTofaktaRound(sessionId, round.id);
    round.statements.forEach((s) => deleteStatementImage(s.imagePath));
  }

  return (
    <ModulePage
      title="Rediger opplegg"
      onBack={onBack}
      backLabel="Tilbake til oppleggene"
      actions={
        <button
          type="button"
          onClick={onPresent}
          disabled={!canPresent}
          className="btn btn-primary"
        >
          <Play className="size-5 fill-current" aria-hidden="true" />
          Presenter
        </button>
      }
      className="gap-5"
    >
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <label className="w-full max-w-2xl">
          <span className="mb-1 block font-semibold">Tittel</span>
          <input
            value={session.title}
            onChange={(e) => renameTofaktaSession(sessionId, e.target.value)}
            className="input input-lg w-full font-bold"
          />
        </label>
        {!canPresent && (
          <p className="pb-3 text-ink-muted">Fyll ut alle påstandene før du kan presentere.</p>
        )}
      </div>

      <div className="grid gap-5 @min-[130rem]:grid-cols-2">
        {session.rounds.map((round, i) => (
          <RoundEditor
            key={round.id}
            round={round}
            index={i}
            canDelete={session.rounds.length > 1}
            onUpdateStatement={(statementIndex, partial) =>
              updateTofaktaStatement(sessionId, round.id, statementIndex, partial)
            }
            onSetLieIndex={(lieIndex) => setTofaktaLieIndex(sessionId, round.id, lieIndex)}
            onUpdateHeading={(heading) => setTofaktaRoundHeading(sessionId, round.id, heading)}
            onDelete={() => handleDeleteRound(round)}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => addTofaktaRound(sessionId)}
        className="btn w-full border-dashed btn-outline btn-lg"
      >
        <Plus className="size-5" aria-hidden="true" />
        Ny runde
      </button>
    </ModulePage>
  );
}

export default SessionEditor;
