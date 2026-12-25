import { useState } from "react";
import { FolderOpen, Trash2, Copy, Check } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import Modal from "../../components/ui/Modal";
import IntervalChips from "./IntervalChips";
import { copySession, formatDuration, getTotalSeconds } from "./oktConstants";

export default function OktPresetsModal({
  initialTab = "load",
  onClose,
  currentIntervals,
  currentTitle,
  onLoadSession,
}) {
  const oktSessions = useAppStore((s) => s.oktSessions);
  const addOktSession = useAppStore((s) => s.addOktSession);
  const deleteOktSession = useAppStore((s) => s.deleteOktSession);

  const [saveName, setSaveName] = useState(currentTitle);
  const [activeTab, setActiveTab] = useState(initialTab); // 'load' | 'save'
  const [copiedId, setCopiedId] = useState(null);

  function handleSaveNewSession(e) {
    e.preventDefault();
    const newSession = {
      id: crypto.randomUUID(),
      title: saveName.trim() || currentTitle.trim() || "Min nye økt",
      intervals: JSON.parse(JSON.stringify(currentIntervals)),
      createdAt: new Date().toISOString(),
    };
    addOktSession(newSession);
    onLoadSession(newSession);
    onClose();
  }

  function handleDuplicate(session) {
    addOktSession(copySession(session));
    setCopiedId(session.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const tabs = [
    { id: "load", label: `Hent økt (${oktSessions.length})` },
    { id: "save", label: "Lagre som ny" },
  ];

  return (
    <Modal
      title="Lagrede økter og maler"
      icon={FolderOpen}
      onClose={onClose}
      size="lg"
      actions={
        activeTab === "save" && (
          <>
            <button type="button" onClick={onClose} className="btn">
              Avbryt
            </button>
            <button type="submit" form="save-okt-form" className="btn btn-primary">
              Lagre økt
            </button>
          </>
        )
      }
    >
      <div role="tablist" className="tabs-box mb-5 tabs w-fit bg-base-300">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab h-11 text-base font-semibold ${activeTab === tab.id ? "tab-active" : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "save" ? (
        <form id="save-okt-form" onSubmit={handleSaveNewSession} className="space-y-4">
          <label className="block">
            <span className="mb-1 block font-semibold">Navn på økten</span>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={currentTitle || "For eksempel stasjoner i norsk"}
              className="input w-full"
              autoFocus
            />
          </label>
          <p className="text-ink-muted">
            {currentIntervals.length} intervaller,{" "}
            {formatDuration(getTotalSeconds(currentIntervals))}
          </p>
          <IntervalChips intervals={currentIntervals} />
        </form>
      ) : oktSessions.length === 0 ? (
        <p className="py-8 text-center text-lg text-ink-muted">Ingen lagrede økter ennå.</p>
      ) : (
        <ul className="divide-y divide-base-300">
          {oktSessions.map((session) => (
            <li key={session.id} className="space-y-3 py-4 first:pt-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="min-w-48 flex-1">
                  <h3 className="font-heading text-lg font-bold">{session.title}</h3>
                  <p className="text-ink-muted">
                    {session.intervals.length} intervaller,{" "}
                    {formatDuration(getTotalSeconds(session.intervals))}
                    {session.id.startsWith("preset-") && ", mal"}
                  </p>
                </div>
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
                  onClick={() => {
                    onLoadSession(session);
                    onClose();
                  }}
                  className="btn btn-primary"
                >
                  Bruk økt
                </button>
              </div>
              <IntervalChips intervals={session.intervals} />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
