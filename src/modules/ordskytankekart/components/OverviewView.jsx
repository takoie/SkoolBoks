import { useState } from "react";
import { Check, Copy, FileText, Plus, Search, Share2, Trash2, X } from "lucide-react";
import ModulePage from "../../../components/ui/ModulePage";
import { useOrdskyStore } from "../store/useOrdskyStore";

const ALL = "Alle";
const DEFAULT_CATEGORY = "Generelt";

export default function OverviewView({ onOpenImport }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL);
  const [copiedId, setCopiedId] = useState(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const sessions = useOrdskyStore((s) => s.sessions);
  const categories = useOrdskyStore((s) => s.categories);
  const addCategory = useOrdskyStore((s) => s.addCategory);
  const deleteCategory = useOrdskyStore((s) => s.deleteCategory);
  const createSession = useOrdskyStore((s) => s.createSession);
  const switchSession = useOrdskyStore((s) => s.switchSession);
  const deleteSession = useOrdskyStore((s) => s.deleteSession);
  const duplicateSession = useOrdskyStore((s) => s.duplicateSession);

  const query = searchQuery.toLowerCase();
  const visibleSessions = sessions.filter((s) => {
    const category = s.category || DEFAULT_CATEGORY;
    return (
      (s.title.toLowerCase().includes(query) || category.toLowerCase().includes(query)) &&
      (selectedCategory === ALL || category === selectedCategory)
    );
  });

  async function handleShare(session) {
    await navigator.clipboard.writeText(JSON.stringify(session, null, 2));
    setCopiedId(session.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleAddCategory(e) {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    addCategory(name);
    setSelectedCategory(name);
    setNewCategory("");
    setIsAddingCategory(false);
  }

  function handleDeleteCategory(category) {
    if (
      !window.confirm(`Vil du slette faget «${category}»? Tankekartene flyttes til Generelt.`)
    ) {
      return;
    }
    deleteCategory(category);
    setSelectedCategory(ALL);
  }

  return (
    <ModulePage
      title="Tankekart"
      width="wide"
      className="gap-5"
      actions={
        <>
          <button type="button" onClick={onOpenImport} className="btn">
            <FileText className="size-5" aria-hidden="true" />
            Importer ordliste
          </button>
          <button
            type="button"
            onClick={() =>
              createSession(
                "Nytt tankekart",
                selectedCategory === ALL ? DEFAULT_CATEGORY : selectedCategory
              )
            }
            className="btn btn-primary"
          >
            <Plus className="size-5" aria-hidden="true" />
            Nytt tankekart
          </button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <label className="input mr-2 w-72">
          <Search className="size-5 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Søk i tankekartene"
            aria-label="Søk i tankekartene"
          />
        </label>
        {[ALL, ...categories].map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <div key={category} className="join">
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={`btn join-item px-3 ${isSelected ? "btn-primary" : ""}`}
              >
                {category}
              </button>
              {isSelected && ![ALL, DEFAULT_CATEGORY].includes(category) && (
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(category)}
                  aria-label={`Slett faget ${category}`}
                  title="Slett faget"
                  className="btn join-item px-2 btn-primary"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
        {isAddingCategory ? (
          <form onSubmit={handleAddCategory} className="join">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onBlur={() => !newCategory.trim() && setIsAddingCategory(false)}
              placeholder="Navn på fag"
              aria-label="Navn på fag"
              autoFocus
              className="input join-item w-44"
            />
            <button type="submit" className="btn join-item">
              Lagre
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingCategory(true)}
            className="btn px-3 btn-ghost"
          >
            <Plus className="size-5" aria-hidden="true" />
            Fag
          </button>
        )}
      </div>

      {visibleSessions.length === 0 ? (
        <p className="rounded-box border-2 border-dashed border-base-300 p-12 text-center text-lg text-ink-muted">
          {sessions.length === 0
            ? "Ingen tankekart ennå."
            : "Ingen tankekart passer til søket eller faget."}
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(24rem,100%),1fr))] gap-4">
          {visibleSessions.map((session) => (
            <li
              key={session.id}
              className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
            >
              <div>
                <h2 className="truncate font-heading text-xl font-bold">{session.title}</h2>
                <p className="text-ink-muted">
                  {session.category || DEFAULT_CATEGORY}, {session.nodes?.length || 0} ord, endret{" "}
                  {new Date(session.updatedAt || session.createdAt).toLocaleDateString("no-NO", {
                    day: "numeric",
                    month: "long",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => switchSession(session.id)}
                  className="btn mr-auto btn-primary"
                >
                  Åpne
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(session)}
                  aria-label="Kopier som tekst"
                  title={copiedId === session.id ? "Kopiert" : "Kopier som tekst"}
                  className="btn btn-square btn-ghost"
                >
                  {copiedId === session.id ? (
                    <Check className="size-5 text-success" aria-hidden="true" />
                  ) : (
                    <Share2 className="size-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => duplicateSession(session.id)}
                  aria-label="Lag en kopi"
                  title="Lag en kopi"
                  className="btn btn-square btn-ghost"
                >
                  <Copy className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Vil du slette «${session.title}»? Det kan ikke angres.`)) {
                      deleteSession(session.id);
                    }
                  }}
                  aria-label="Slett tankekartet"
                  title="Slett tankekartet"
                  className="btn btn-square btn-ghost text-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ModulePage>
  );
}
