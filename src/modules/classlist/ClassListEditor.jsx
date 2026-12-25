import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";

function parseNames(text) {
  return text
    .split(/[\n;]/)
    .map((n) => n.trim())
    .filter(Boolean);
}

function ClassListEditor({ classId, onBack }) {
  const classes = useAppStore((s) => s.classes);
  const renameClass = useAppStore((s) => s.renameClass);
  const setStudents = useAppStore((s) => s.setStudents);
  const resetDrawn = useAppStore((s) => s.resetDrawn);

  const activeClass = classes[classId] ?? { name: "", students: [] };
  const [draft, setDraft] = useState("");
  const [nameDraft, setNameDraft] = useState(activeClass.name);
  const inputRef = useRef(null);

  useEffect(() => {
    setNameDraft(activeClass.name);
    setDraft("");
  }, [classId, activeClass.name]);

  // Takes one name (Enter) or many (pasted lines) and skips ones already in
  // the list.
  function addNames(text) {
    const known = new Set(activeClass.students.map((s) => s.toLowerCase()));
    const fresh = [];
    for (const name of parseNames(text)) {
      const key = name.toLowerCase();
      if (known.has(key)) continue;
      known.add(key);
      fresh.push(name);
    }
    if (fresh.length > 0) {
      setStudents(classId, [...activeClass.students, ...fresh]);
      resetDrawn(classId);
    }
    setDraft("");
    inputRef.current?.focus();
  }

  function handleRemoveStudent(index) {
    setStudents(
      classId,
      activeClass.students.filter((_, i) => i !== index)
    );
    resetDrawn(classId);
  }

  function commitName() {
    const name = nameDraft.trim();
    if (name) renameClass(classId, name);
    else setNameDraft(activeClass.name);
  }

  function handlePaste(e) {
    const text = e.clipboardData.getData("text");
    if (!/[\n;]/.test(text)) return;
    e.preventDefault();
    addNames(text);
  }

  return (
    <ModulePage
      onBack={onBack}
      backLabel="Tilbake til navnelistene"
      title={
        <input
          type="text"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-label="Navn på listen"
          className="w-full rounded-field border border-transparent bg-transparent px-2 py-1 transition-colors hover:border-base-300 focus:border-primary focus:bg-base-100 focus:outline-none"
        />
      }
      className="gap-5"
    >
      <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addNames(draft);
          }}
          className="flex gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onPaste={handlePaste}
            placeholder="Skriv et navn og trykk Enter"
            aria-label="Legg til navn"
            className="input min-w-0 flex-1 input-lg"
          />
          <button
            type="submit"
            disabled={draft.trim().length === 0}
            className="btn btn-lg btn-primary"
          >
            <Plus className="size-5" aria-hidden="true" />
            Legg til
          </button>
        </form>
        <p className="mt-3 text-ink-muted">
          Har du en hel liste? Lim den inn her, ett navn per linje.
        </p>
      </div>

      <h2 className="font-heading text-2xl font-bold">{activeClass.students.length} navn</h2>
      {activeClass.students.length === 0 ? (
        <p className="text-lg text-ink-muted">Ingen navn ennå.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-2">
          {activeClass.students.map((name, i) => (
            <li
              key={`${name}-${i}`}
              className="flex items-center justify-between gap-2 rounded-field border border-base-300 bg-base-100 py-1 pr-1 pl-4 text-lg"
            >
              <span className="min-w-0 break-words">{name}</span>
              <button
                type="button"
                onClick={() => handleRemoveStudent(i)}
                aria-label={`Fjern ${name}`}
                className="btn btn-square btn-ghost hover:text-error"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </ModulePage>
  );
}

export default ClassListEditor;
