import { useState } from "react";
import { Pencil, Play, Trash2, Plus, Share2, Download } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import Modal from "../../components/ui/Modal";
import ModulePage from "../../components/ui/ModulePage";
import WheelFace from "./WheelFace";
import { WheelExportModal, WheelImportModal } from "./WheelShareModals";

function WheelList({ onOpen }) {
  const wheels = useAppStore((s) => s.wheels);
  const createWheel = useAppStore((s) => s.createWheel);
  const importWheel = useAppStore((s) => s.importWheel);
  const renameWheel = useAppStore((s) => s.renameWheel);
  const deleteWheel = useAppStore((s) => s.deleteWheel);

  const list = Object.values(wheels);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [exportingWheel, setExportingWheel] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [deleting, setDeleting] = useState(null);

  function handleNewWheel() {
    setNewName(`Hjul ${list.length + 1}`);
    setShowCreate(true);
  }

  function confirmCreate() {
    const name = newName.trim() || `Hjul ${list.length + 1}`;
    const id = createWheel(name);
    setShowCreate(false);
    onOpen(id);
  }

  function handleImportWheel(parsed) {
    const newId = importWheel(parsed);
    if (newId) {
      onOpen(newId);
    }
  }

  function startRename(wheel) {
    setRenamingId(wheel.id);
    setRenameDraft(wheel.name);
  }

  function commitRename() {
    if (renamingId) renameWheel(renamingId, renameDraft);
    setRenamingId(null);
  }

  return (
    <ModulePage
      title="Hjul"
      actions={
        <>
          <button type="button" onClick={() => setShowImport(true)} className="btn btn-lg">
            <Download className="size-5" aria-hidden="true" />
            Importer hjul
          </button>
          <button type="button" onClick={handleNewWheel} className="btn btn-lg btn-primary">
            <Plus className="size-5" aria-hidden="true" />
            Nytt hjul
          </button>
        </>
      }
    >
      {list.length === 0 ? (
        <p className="m-auto max-w-lg text-center text-xl text-ink-muted">
          Ingen hjul ennå. Lag et nytt hjul, eller importer et du har fått delt.
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,22rem),1fr))] gap-4">
          {list.map((wheel) => {
            const sectors = wheel.sectors.filter((s) => s.label.trim() !== "");
            return (
              <li
                key={wheel.id}
                className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-4 shadow-clay"
              >
                <div className="flex items-center gap-4">
                  <WheelFace sectors={sectors} showLabels={false} className="size-20 shrink-0" />
                  <div className="min-w-0 flex-1">
                    {renamingId === wheel.id ? (
                      <input
                        type="text"
                        autoFocus
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename();
                          if (e.key === "Escape") {
                            e.preventDefault();
                            setRenamingId(null);
                          }
                        }}
                        aria-label="Nytt navn på hjulet"
                        className="input w-full text-lg font-semibold"
                      />
                    ) : (
                      <h2 className="line-clamp-2 font-heading text-xl font-bold break-words">
                        {wheel.name}
                      </h2>
                    )}
                    <p className="text-ink-muted">
                      {sectors.length} {sectors.length === 1 ? "sektor" : "sektorer"}
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onOpen(wheel.id)}
                    className="btn mr-auto min-w-28"
                  >
                    <Play className="size-5" aria-hidden="true" />
                    Åpne
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportingWheel(wheel)}
                    aria-label={`Eksporter ${wheel.name}`}
                    title="Eksporter"
                    className="btn btn-square btn-ghost"
                  >
                    <Share2 className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startRename(wheel)}
                    aria-label={`Gi nytt navn til ${wheel.name}`}
                    title="Gi nytt navn"
                    className="btn btn-square btn-ghost"
                  >
                    <Pencil className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(wheel)}
                    aria-label={`Slett ${wheel.name}`}
                    title="Slett"
                    className="btn btn-square btn-ghost hover:text-error"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {exportingWheel && (
        <WheelExportModal
          wheel={exportingWheel}
          onClose={() => setExportingWheel(null)}
        />
      )}

      {showImport && (
        <WheelImportModal
          onImport={handleImportWheel}
          onClose={() => setShowImport(false)}
        />
      )}

      {deleting && (
        <Modal
          title="Slette hjulet?"
          icon={Trash2}
          size="sm"
          onClose={() => setDeleting(null)}
          actions={
            <>
              <button type="button" onClick={() => setDeleting(null)} className="btn">
                Avbryt
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteWheel(deleting.id);
                  setDeleting(null);
                }}
                className="btn btn-error"
              >
                Slett
              </button>
            </>
          }
        >
          <p className="text-lg">«{deleting.name}» blir borte for godt.</p>
        </Modal>
      )}

      {showCreate && (
        <Modal
          title="Navn på hjulet"
          size="sm"
          onClose={() => setShowCreate(false)}
          actions={
            <>
              <button type="button" onClick={() => setShowCreate(false)} className="btn">
                Avbryt
              </button>
              <button type="button" onClick={confirmCreate} className="btn btn-primary">
                Opprett
              </button>
            </>
          }
        >
          <input
            type="text"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && confirmCreate()}
            aria-label="Navn på hjulet"
            className="input w-full input-lg"
          />
        </Modal>
      )}
    </ModulePage>
  );
}

export default WheelList;
