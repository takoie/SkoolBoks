import { useState } from "react";
import { Plus, Play, Pencil, Trash2, Copy, Clock, Check, RotateCcw } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";
import IntervalChips from "./IntervalChips";
import { PRESET_SESSIONS, copySession, formatDuration, getTotalSeconds } from "./oktConstants";

export default function OktOverview({
  onCreateNewSession,
  onSelectSessionToEdit,
  onSelectSessionToRun,
}) {
  const oktSessions = useAppStore((s) => s.oktSessions);
  const addOktSession = useAppStore((s) => s.addOktSession);
  const deleteOktSession = useAppStore((s) => s.deleteOktSession);
  const resetOktPresets = useAppStore((s) => s.resetOktPresets);

  const [copiedId, setCopiedId] = useState(null);
  const [filterTab, setFilterTab] = useState("all"); // 'all' | 'custom' | 'preset'

  function handleDuplicate(session) {
    addOktSession(copySession(session));
    setCopiedId(session.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const customSessions = oktSessions.filter((s) => !s.id.startsWith("preset-"));
  const presetSessions = oktSessions.filter((s) => s.id.startsWith("preset-"));

  const tabs = [
    { id: "all", label: "Alle økter", sessions: oktSessions },
    { id: "custom", label: "Mine økter", sessions: customSessions },
    { id: "preset", label: "Maler", sessions: presetSessions },
  ];
  const displaySessions = tabs.find((t) => t.id === filterTab).sessions;

  return (
    <ModulePage
      title="Øktplan"
      actions={
        <button type="button" onClick={onCreateNewSession} className="btn btn-primary">
          <Plus className="size-5" aria-hidden="true" />
          Ny økt
        </button>
      }
      className="gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="tabs-box tabs bg-base-300">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filterTab === tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`tab h-11 text-base font-semibold ${filterTab === tab.id ? "tab-active" : ""}`}
            >
              {tab.label} ({tab.sessions.length})
            </button>
          ))}
        </div>

        {presetSessions.length < PRESET_SESSIONS.length && (
          <button type="button" onClick={resetOktPresets} className="btn btn-ghost">
            <RotateCcw className="size-5" aria-hidden="true" />
            Gjenopprett slettede maler
          </button>
        )}
      </div>

      {displaySessions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-box border-2 border-dashed border-base-300 p-12 text-center">
          <Clock className="size-12 text-ink-muted" aria-hidden="true" />
          <h2 className="font-heading text-xl font-bold">Ingen økter her ennå</h2>
          <p className="text-ink-muted">Lag en ny økt, eller kopier en av malene.</p>
        </div>
      ) : (
        <div className="grid gap-4 @min-[90rem]:grid-cols-2">
          {displaySessions.map((session) => (
            <article
              key={session.id}
              className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <div className="min-w-60 flex-1">
                  <h2 className="font-heading text-xl font-bold">{session.title}</h2>
                  <p className="text-ink-muted">
                    {session.intervals?.length || 0} intervaller,{" "}
                    {formatDuration(getTotalSeconds(session.intervals))}
                    {session.id.startsWith("preset-") && ", mal"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Er du sikker på at du vil slette "${session.title}"?`)) {
                        deleteOktSession(session.id);
                      }
                    }}
                    aria-label={`Slett ${session.title}`}
                    title="Slett"
                    className="btn btn-square btn-soft btn-error"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(session)}
                    aria-label={`Dupliser ${session.title}`}
                    title="Dupliser"
                    className="btn btn-square"
                  >
                    {copiedId === session.id ? (
                      <Check className="size-5 text-success" aria-hidden="true" />
                    ) : (
                      <Copy className="size-5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSessionToEdit(session)}
                    className="btn"
                  >
                    <Pencil className="size-5" aria-hidden="true" />
                    Rediger
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSessionToRun(session)}
                    disabled={getTotalSeconds(session.intervals) === 0}
                    className="btn btn-primary"
                  >
                    <Play className="size-5 fill-current" aria-hidden="true" />
                    Start
                  </button>
                </div>
              </div>
              <IntervalChips intervals={session.intervals} />
            </article>
          ))}
        </div>
      )}
    </ModulePage>
  );
}
