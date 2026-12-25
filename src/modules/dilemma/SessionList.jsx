import { useState } from "react";
import { Plus, Play, Pencil, Share2, Trash2, Copy, Download, Search } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";
import { DilemmaExportModal, DilemmaImportModal } from "./DilemmaShareModals";

function SessionList({ onOpen, onPresent }) {
  const sessions = useAppStore((s) => s.dilemmaSessions);
  const createDilemmaSession = useAppStore((s) => s.createDilemmaSession);
  const deleteDilemmaSession = useAppStore((s) => s.deleteDilemmaSession);
  const duplicateDilemmaSession = useAppStore((s) => s.duplicateDilemmaSession);

  const [searchQuery, setSearchQuery] = useState("");
  const [exportSession, setExportSession] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);

  const list = Object.values(sessions).sort((a, b) =>
    (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || "")
  );

  const filteredList = list.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.title?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q)
    );
  });

  function handleCreateNew() {
    const id = createDilemmaSession("Ny dilemma-økt");
    onOpen(id);
  }

  function handleDelete(session) {
    if (confirm(`Er du sikker på at du vil slette «${session.title}»?`)) {
      deleteDilemmaSession(session.id);
    }
  }

  return (
    <ModulePage
      title="Dilemma"
      actions={
        <>
          <button type="button" onClick={() => setShowImportModal(true)} className="btn">
            <Download className="size-5" aria-hidden="true" />
            Importer
          </button>
          <button type="button" onClick={handleCreateNew} className="btn btn-primary">
            <Plus className="size-5" aria-hidden="true" />
            Ny økt
          </button>
        </>
      }
      className="gap-5"
    >
      {list.length > 0 && (
        <label className="input w-full max-w-md">
          <Search className="size-5 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Søk i øktene"
            aria-label="Søk i øktene"
          />
        </label>
      )}

      {filteredList.length === 0 ? (
        <p className="rounded-box border-2 border-dashed border-base-300 p-12 text-center text-lg text-ink-muted">
          {searchQuery.trim()
            ? `Ingen økter passer til «${searchQuery}».`
            : "Lag en økt der klassen velger side, eller importer en delingskode."}
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(26rem,100%),1fr))] gap-4">
          {filteredList.map((session) => (
            <article
              key={session.id}
              className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
            >
              <div className="flex-1">
                <h2 className="font-heading text-xl font-bold">{session.title}</h2>
                {session.description && (
                  <p className="mt-1 line-clamp-2 text-ink-muted">{session.description}</p>
                )}
                <p className="mt-2 text-ink-muted">
                  {session.dilemmas?.length || 0} dilemmaer
                  {session.id.startsWith("preset-") && ", mal"}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleDelete(session)}
                  aria-label={`Slett ${session.title}`}
                  title="Slett"
                  className="btn btn-square btn-ghost text-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateDilemmaSession(session.id)}
                  aria-label={`Dupliser ${session.title}`}
                  title="Dupliser"
                  className="btn btn-square btn-ghost"
                >
                  <Copy className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setExportSession(session)}
                  aria-label={`Del ${session.title}`}
                  title="Del"
                  className="btn btn-square btn-ghost"
                >
                  <Share2 className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpen(session.id)}
                  aria-label={`Rediger ${session.title}`}
                  title="Rediger"
                  className="btn btn-square btn-ghost"
                >
                  <Pencil className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onPresent(session.id)}
                  className="btn ml-auto btn-primary"
                >
                  <Play className="size-5 fill-current" aria-hidden="true" />
                  Kjør økt
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {exportSession && (
        <DilemmaExportModal session={exportSession} onClose={() => setExportSession(null)} />
      )}
      {showImportModal && (
        <DilemmaImportModal
          onClose={() => setShowImportModal(false)}
          onImportSuccess={(newId) => onOpen(newId)}
        />
      )}
    </ModulePage>
  );
}

export default SessionList;
