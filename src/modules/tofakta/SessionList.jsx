import { Trash2, Plus } from "lucide-react";
import ModulePage from "../../components/ui/ModulePage";
import { useAppStore } from "../../store/useAppStore";
import { deleteStatementImage } from "../../lib/tofakta";

function SessionList({ onOpen }) {
  const sessions = useAppStore((s) => s.tofaktaSessions);
  const createTofaktaSession = useAppStore((s) => s.createTofaktaSession);
  const deleteTofaktaSession = useAppStore((s) => s.deleteTofaktaSession);

  const list = Object.values(sessions).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  function handleNewSession() {
    const title = `Opplegg ${list.length + 1}`;
    const id = createTofaktaSession(title);
    onOpen(id);
  }

  function handleDelete(session) {
    if (!window.confirm(`Er du sikker på at du vil slette «${session.title}»?`)) return;
    deleteTofaktaSession(session.id);
    for (const round of session.rounds) {
      for (const statement of round.statements) {
        deleteStatementImage(statement.imagePath);
      }
    }
  }

  return (
    <ModulePage
      title="2+1 fake"
      actions={
        <button type="button" onClick={handleNewSession} className="btn btn-primary">
          <Plus className="size-5" aria-hidden="true" />
          Nytt opplegg
        </button>
      }
    >
      {list.length === 0 ? (
        <p className="rounded-box border-2 border-dashed border-base-300 p-12 text-center text-lg text-ink-muted">
          To sanne påstander og én løgn. Lag et opplegg for å komme i gang.
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(26rem,100%),1fr))] gap-4">
          {list.map((session) => (
            <li
              key={session.id}
              className="flex items-center gap-2 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
            >
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-heading text-xl font-bold">{session.title}</h2>
                <p className="text-ink-muted">
                  {session.rounds.length} {session.rounds.length === 1 ? "runde" : "runder"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(session)}
                aria-label={`Slett ${session.title}`}
                title="Slett"
                className="btn btn-square btn-ghost text-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onOpen(session.id)} className="btn btn-primary">
                Åpne
              </button>
            </li>
          ))}
        </ul>
      )}
    </ModulePage>
  );
}

export default SessionList;
