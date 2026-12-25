import { useState } from "react";
import { Plus, Pencil, Trash2, Users } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import Modal from "../../components/ui/Modal";
import ModulePage from "../../components/ui/ModulePage";

function ClassListOverview({ onEdit }) {
  const classes = useAppStore((s) => s.classes);
  const createClass = useAppStore((s) => s.createClass);
  const deleteClass = useAppStore((s) => s.deleteClass);

  const [deleting, setDeleting] = useState(null);

  const entries = Object.entries(classes);

  function handleNewList() {
    const name = `Navneliste ${entries.length + 1}`;
    const id = createClass(name);
    onEdit(id);
  }

  return (
    <ModulePage
      title="Navnelister"
      actions={
        <button type="button" onClick={handleNewList} className="btn btn-lg btn-primary">
          <Plus className="size-5" aria-hidden="true" />
          Ny navneliste
        </button>
      }
    >
      {entries.length === 0 ? (
        <p className="m-auto max-w-lg text-center text-xl text-ink-muted">
          Ingen navnelister ennå. Lag en ny for å komme i gang.
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
          {entries.map(([id, c]) => (
            <li
              key={id}
              className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-4 shadow-clay"
            >
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-box bg-accent-sky text-accent-ink">
                  <Users className="size-7" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="line-clamp-2 font-heading text-xl font-bold break-words">
                    {c.name}
                  </h2>
                  <p className="text-ink-muted">{c.students.length} navn</p>
                </div>
              </div>
              <div className="mt-auto flex gap-2">
                <button type="button" onClick={() => onEdit(id)} className="btn flex-1">
                  <Pencil className="size-5" aria-hidden="true" />
                  Rediger
                </button>
                {entries.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeleting({ id, name: c.name })}
                    aria-label={`Slett ${c.name}`}
                    title="Slett"
                    className="btn btn-square btn-ghost hover:text-error"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleting && (
        <Modal
          title="Slette navnelisten?"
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
                  deleteClass(deleting.id);
                  setDeleting(null);
                }}
                className="btn btn-error"
              >
                Slett
              </button>
            </>
          }
        >
          <p className="text-lg">«{deleting.name}» og alle navnene i den blir borte for godt.</p>
        </Modal>
      )}
    </ModulePage>
  );
}

export default ClassListOverview;
