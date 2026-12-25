import { useState, useEffect } from "react";
import { Plus, Trash2, Check, Play } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";

function EditableGroupName({ name, onCommit }) {
  const [draft, setDraft] = useState(name);

  useEffect(() => {
    setDraft(name);
  }, [name]);

  function commit() {
    const trimmed = draft.trim();
    if (!trimmed) {
      setDraft(name);
      return;
    }
    onCommit(trimmed);
  }

  return (
    <input
      type="text"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      aria-label={`Endre navn på ${name}`}
      className="input w-36 input-ghost px-2 text-lg"
    />
  );
}

export default function StiansSetup({ onBack }) {
  const groups = useAppStore((s) => s.stiansGame.groups);
  const categories = useAppStore((s) => s.stiansGame.categories);
  const categoryBank = useAppStore((s) => s.categoryBank);
  const addStiansGroup = useAppStore((s) => s.addStiansGroup);
  const renameStiansGroup = useAppStore((s) => s.renameStiansGroup);
  const removeStiansGroup = useAppStore((s) => s.removeStiansGroup);
  const addCategoryToBank = useAppStore((s) => s.addCategoryToBank);
  const removeCategoryFromBank = useAppStore((s) => s.removeCategoryFromBank);
  const setStiansCategories = useAppStore((s) => s.setStiansCategories);
  const startStiansGame = useAppStore((s) => s.startStiansGame);

  const [groupDraft, setGroupDraft] = useState("");
  const [categoryDraft, setCategoryDraft] = useState("");

  function handleAddGroup() {
    const name = groupDraft.trim();
    if (!name) return;
    addStiansGroup(name);
    setGroupDraft("");
  }

  function handleAddCategory() {
    const name = categoryDraft.trim();
    if (!name) return;
    addCategoryToBank(name);
    if (!categories.includes(name)) {
      setStiansCategories([...categories, name]);
    }
    setCategoryDraft("");
  }

  function toggleCategory(name) {
    setStiansCategories(
      categories.includes(name)
        ? categories.filter((c) => c !== name)
        : [...categories, name]
    );
  }

  const canStart = groups.length >= 2 && categories.length >= 1;

  return (
    <ModulePage
      title="Nytt Stians game"
      onBack={onBack}
      backLabel="Tilbake til oversikten"
      actions={
        <>
          {!canStart && (
            <p className="text-ink-muted">Trenger minst 2 lag og 1 kategori for å starte.</p>
          )}
          <button
            type="button"
            onClick={startStiansGame}
            disabled={!canStart}
            className="btn btn-lg btn-primary"
          >
            <Play className="size-6" aria-hidden="true" />
            Start spillet
          </button>
        </>
      }
    >
      <div className="grid items-start gap-5 @min-[64rem]:grid-cols-[2fr_3fr]">
        <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
          <h2 className="mb-3 text-2xl font-bold text-ink">Lag ({groups.length})</h2>
          <form
            className="mb-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleAddGroup();
            }}
          >
            <input
              type="text"
              value={groupDraft}
              onChange={(e) => setGroupDraft(e.target.value)}
              placeholder="Lagnavn"
              aria-label="Navn på nytt lag"
              className="input min-w-0 flex-1 text-lg"
            />
            <button type="submit" disabled={!groupDraft.trim()} className="btn">
              <Plus className="size-5" aria-hidden="true" />
              Legg til
            </button>
          </form>
          <ul className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <li
                key={g.id}
                className="flex items-center rounded-field border border-base-300 bg-base-200"
              >
                <EditableGroupName
                  name={g.name}
                  onCommit={(name) => renameStiansGroup(g.id, name)}
                />
                <button
                  type="button"
                  onClick={() => removeStiansGroup(g.id)}
                  aria-label={`Fjern ${g.name}`}
                  title="Fjern laget"
                  className="btn btn-square btn-ghost btn-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
          <h2 className="mb-3 text-2xl font-bold text-ink">
            Kategorier ({categories.length} valgt)
          </h2>
          <form
            className="mb-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleAddCategory();
            }}
          >
            <input
              type="text"
              value={categoryDraft}
              onChange={(e) => setCategoryDraft(e.target.value)}
              placeholder="Ny kategori, for eksempel bilmerker"
              aria-label="Ny kategori"
              className="input min-w-0 flex-1 text-lg"
            />
            <button type="submit" disabled={!categoryDraft.trim()} className="btn">
              <Plus className="size-5" aria-hidden="true" />
              Legg til
            </button>
          </form>
          {categoryBank.length === 0 ? (
            <p className="text-ink-muted">Ingen kategorier ennå. Legg til en over.</p>
          ) : (
            <>
              <p className="mb-2 text-ink-muted">Trykk på kategoriene dere skal bruke.</p>
              <ul className="flex flex-wrap gap-2">
                {categoryBank.map((name) => {
                  const active = categories.includes(name);
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => toggleCategory(name)}
                        aria-pressed={active}
                        className={`btn text-lg ${active ? "btn-secondary" : ""}`}
                      >
                        {active && <Check className="size-5" aria-hidden="true" />}
                        {name}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <details className="mt-5">
                <summary className="w-fit cursor-pointer py-2 text-ink-muted">
                  Slett kategorier fra listen
                </summary>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {categoryBank.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => removeCategoryFromBank(name)}
                        aria-label={`Slett ${name}`}
                        className="btn btn-soft btn-error"
                      >
                        <Trash2 className="size-5" aria-hidden="true" />
                        {name}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            </>
          )}
        </section>
      </div>
    </ModulePage>
  );
}
