import { Eye } from "lucide-react";
import { ACCENT_FILL } from "../lib/accents";

/** Hidden modules. Folded away so they never compete with the visible ones. */
function ModuleDrawer({ modules, onRestore }) {
  if (modules.length === 0) return null;

  return (
    <details className="collapse-arrow collapse mt-8 border border-base-300 bg-base-100">
      <summary className="collapse-title font-heading text-lg font-semibold">
        Skjulte moduler ({modules.length})
      </summary>
      <ul className="collapse-content grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-2">
        {modules.map((m) => (
          <li key={m.id} className="flex items-center gap-3 rounded-field bg-base-200 p-2">
            {m.image ? (
              <img src={m.image} alt="" className="size-10 rounded-field object-cover" />
            ) : (
              <span
                className={`flex size-10 items-center justify-center rounded-field ${ACCENT_FILL[m.accent]}`}
              >
                <m.icon className="size-5" aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0 flex-1 truncate font-heading font-semibold">{m.title}</span>
            <button
              type="button"
              onClick={() => onRestore(m.id)}
              aria-label={`Vis ${m.title} på dashbordet`}
              className="btn btn-sm"
            >
              <Eye className="size-4" aria-hidden="true" />
              Vis
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default ModuleDrawer;
