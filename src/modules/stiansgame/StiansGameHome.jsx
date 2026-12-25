import { useState } from "react";
import { Plus, Trash2, Play } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { getGroupTotal, getWinner } from "../../lib/stiansGame";
import ModulePage from "../../components/ui/ModulePage";
import Modal from "../../components/ui/Modal";

const UNFINISHED_PHASE_LABELS = {
  idle: "Klar for å trekke bokstav",
  writing: "Skriving pågår",
  reviewing: "Vurdering pågår",
};

function formatHistoryDate(iso) {
  return new Date(iso).toLocaleString("no", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ConfirmNewGameDialog({ unfinishedLabel, onCancel, onConfirm }) {
  return (
    <Modal
      title="Avslutte spillet som pågår?"
      size="sm"
      onClose={onCancel}
      actions={
        <>
          <button type="button" onClick={onCancel} className="btn">
            Avbryt
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-error">
            Avslutt og start nytt
          </button>
        </>
      }
    >
      <p className="text-lg">
        Dere har et spill i gang ({unfinishedLabel.toLowerCase()}). Hvis du starter et nytt spill
        nå, blir det gamle avbrutt og lagt i historikken.
      </p>
    </Modal>
  );
}

export default function StiansGameHome({ onEnterGame }) {
  const stiansGame = useAppStore((s) => s.stiansGame);
  const history = useAppStore((s) => s.stiansGameHistory);
  const resetStiansGameFull = useAppStore((s) => s.resetStiansGameFull);
  const deleteStiansHistoryEntry = useAppStore(
    (s) => s.deleteStiansHistoryEntry
  );

  const [confirmingNewGame, setConfirmingNewGame] = useState(false);

  const unfinishedLabel = UNFINISHED_PHASE_LABELS[stiansGame.phase];

  function handleNew() {
    if (stiansGame.phase === "ended") {
      handleConfirmNewGame();
      return;
    }
    if (stiansGame.phase !== "setup") {
      setConfirmingNewGame(true);
      return;
    }
    onEnterGame();
  }

  function handleConfirmNewGame() {
    resetStiansGameFull();
    setConfirmingNewGame(false);
    onEnterGame();
  }

  return (
    <ModulePage
      title="Stians game"
      actions={
        <button
          type="button"
          onClick={handleNew}
          className={`btn ${unfinishedLabel ? "" : "btn-primary"}`}
        >
          <Plus className="size-5" aria-hidden="true" />
          Nytt spill
        </button>
      }
    >
      {unfinishedLabel && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-box bg-neutral p-6 text-neutral-content shadow-clay">
          <div>
            <h2 className="text-2xl font-bold">Dere har et spill i gang</h2>
            <p className="text-lg">
              {stiansGame.groups.length} lag. {unfinishedLabel}.
            </p>
          </div>
          <button type="button" onClick={onEnterGame} className="btn btn-lg btn-accent">
            <Play className="size-6" aria-hidden="true" />
            Fortsett spillet
          </button>
        </div>
      )}

      <h2 className="mb-3 text-2xl font-bold text-ink">Tidligere spill</h2>
      {history.length === 0 ? (
        <p className="text-lg text-ink-muted">Ingen tidligere spill ennå.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-4">
          {history.map((entry) => {
            const leader = getWinner(entry.groups, entry.scores);
            const total = leader ? getGroupTotal(entry.scores, leader.id) : 0;
            return (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
              >
                <div className="min-w-0">
                  <h3 className="truncate text-xl font-bold text-ink">
                    {total > 0
                      ? `${leader.name} ${entry.wasAbandoned ? "ledet" : "vant"} (${total} poeng)`
                      : "Ingen poeng delt ut"}
                  </h3>
                  <p className="text-ink-muted">
                    {formatHistoryDate(entry.endedAt)}, {entry.groups.length} lag,{" "}
                    {entry.categories.length}{" "}
                    {entry.categories.length === 1 ? "kategori" : "kategorier"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteStiansHistoryEntry(entry.id)}
                  aria-label="Slett fra historikken"
                  title="Slett fra historikken"
                  className="btn btn-square btn-ghost btn-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {confirmingNewGame && (
        <ConfirmNewGameDialog
          unfinishedLabel={unfinishedLabel}
          onCancel={() => setConfirmingNewGame(false)}
          onConfirm={handleConfirmNewGame}
        />
      )}
    </ModulePage>
  );
}
