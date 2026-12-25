import { useState } from "react";
import { Plus, Shuffle, Save, Trash2, Upload, Users, X } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import Select from "../../components/Select";
import ModulePage from "../../components/ui/ModulePage";

const WORD_LANGUAGES = [
  { value: "bokmal", label: "Bokmål" },
  { value: "nynorsk", label: "Nynorsk" },
  { value: "engelsk", label: "Engelsk" },
];

const SELECT_CLASS =
  "min-h-11 w-full rounded-field border border-base-300 bg-base-100 px-4 py-2 text-ink";

function BombSettings({ onBack }) {
  const bomb = useAppStore((s) => s.bomb);
  const classes = useAppStore((s) => s.classes);
  const setBombSettings = useAppStore((s) => s.setBombSettings);
  const importBombParticipantsFromClass = useAppStore(
    (s) => s.importBombParticipantsFromClass
  );
  const addBombParticipant = useAppStore((s) => s.addBombParticipant);
  const removeBombParticipant = useAppStore((s) => s.removeBombParticipant);
  const addBombWord = useAppStore((s) => s.addBombWord);
  const removeBombWord = useAppStore((s) => s.removeBombWord);
  const clearBombWordBank = useAppStore((s) => s.clearBombWordBank);
  const importRandomWordPack = useAppStore((s) => s.importRandomWordPack);
  const saveBombWordList = useAppStore((s) => s.saveBombWordList);
  const loadBombWordList = useAppStore((s) => s.loadBombWordList);
  const deleteBombWordList = useAppStore((s) => s.deleteBombWordList);

  const [selectedClassId, setSelectedClassId] = useState(
    Object.keys(classes)[0] ?? ""
  );
  const [nameDraft, setNameDraft] = useState("");
  const [wordDraft, setWordDraft] = useState("");
  const [wordFilter, setWordFilter] = useState("");
  const [importing, setImporting] = useState(false);
  const [listNameDraft, setListNameDraft] = useState("");
  const [selectedListId, setSelectedListId] = useState("");

  const filteredWords = bomb.wordBank.filter((w) =>
    w.toLowerCase().includes(wordFilter.toLowerCase())
  );

  async function handleImportRandomWordPack() {
    setImporting(true);
    try {
      await importRandomWordPack();
    } finally {
      setImporting(false);
    }
  }

  function handleSaveWordList(e) {
    e.preventDefault();
    saveBombWordList(listNameDraft);
    setListNameDraft("");
  }

  return (
    <ModulePage title="Innstillinger for bomben" onBack={onBack} backLabel="Tilbake til spillet">
      <div className="grid items-start gap-5 @min-[70rem]:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-5">
          <Section title="Spill">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-semibold">Hvem har bomben?</span>
                <div className="tabs-box tabs w-fit flex-nowrap">
                  {[
                    { id: "names", label: "Vis navn" },
                    { id: "anonymous", label: "Uten navn" },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setBombSettings({ mode: option.id })}
                      aria-pressed={bomb.mode === option.id}
                      className={`tab h-11 text-base font-semibold ${
                        bomb.mode === option.id ? "tab-active" : "text-ink"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <NumberField
                label="Minst sekunder"
                min={5}
                max={bomb.maxSeconds}
                value={bomb.minSeconds}
                onChange={(minSeconds) => setBombSettings({ minSeconds })}
              />
              <NumberField
                label="Mest sekunder"
                min={bomb.minSeconds}
                max={600}
                value={bomb.maxSeconds}
                onChange={(maxSeconds) => setBombSettings({ maxSeconds })}
              />
            </div>
          </Section>

          {bomb.mode === "names" && (
            <Section title={`Deltakere (${bomb.participants.length})`}>
              <div className="mb-3 flex flex-wrap gap-2">
                <div className="min-w-48 flex-1">
                  <Select
                    value={selectedClassId}
                    onChange={setSelectedClassId}
                    ariaLabel="Velg klasse å hente fra"
                    options={Object.entries(classes).map(([id, c]) => ({
                      value: id,
                      label: `${c.name}, ${c.students.length} navn`,
                    }))}
                    className={SELECT_CLASS}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => importBombParticipantsFromClass(selectedClassId)}
                  disabled={!classes[selectedClassId]?.students.length}
                  className="btn"
                >
                  <Users className="size-5" aria-hidden="true" />
                  Hent fra klassen
                </button>
              </div>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  addBombParticipant(nameDraft);
                  setNameDraft("");
                }}
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Legg til navn"
                  aria-label="Nytt navn"
                  className="input min-w-0 flex-1"
                />
                <button type="submit" disabled={!nameDraft.trim()} className="btn">
                  <Plus className="size-5" aria-hidden="true" />
                  Legg til
                </button>
              </form>
              <ul className="mt-3 flex flex-wrap gap-2">
                {bomb.participants.map((p) => (
                  <RemovableItem
                    key={p.id}
                    label={p.name}
                    onRemove={() => removeBombParticipant(p.id)}
                  />
                ))}
              </ul>
            </Section>
          )}

          <Section title="Lagrede ordlister">
            <p className="mb-3 text-ink-muted">
              Lagre ordbanken som en egen liste, så kan du bytte mellom for eksempel barneskole og
              videregående.
            </p>
            {bomb.savedWordLists.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                <div className="min-w-48 flex-1">
                  <Select
                    value={selectedListId}
                    onChange={setSelectedListId}
                    ariaLabel="Velg lagret ordliste"
                    options={bomb.savedWordLists.map((l) => ({
                      value: l.id,
                      label: `${l.name}, ${l.words.length} ord`,
                    }))}
                    className={SELECT_CLASS}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => loadBombWordList(selectedListId)}
                  disabled={!selectedListId}
                  className="btn"
                >
                  <Upload className="size-5" aria-hidden="true" />
                  Bruk listen
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteBombWordList(selectedListId);
                    setSelectedListId("");
                  }}
                  disabled={!selectedListId}
                  aria-label="Slett valgt ordliste"
                  title="Slett valgt ordliste"
                  className="btn btn-square btn-ghost btn-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </div>
            )}
            <form className="flex flex-wrap gap-2" onSubmit={handleSaveWordList}>
              <input
                type="text"
                value={listNameDraft}
                onChange={(e) => setListNameDraft(e.target.value)}
                placeholder="Navn på ny liste"
                aria-label="Navn på ny liste"
                className="input min-w-48 flex-1"
              />
              <button
                type="submit"
                disabled={!listNameDraft.trim() || bomb.wordBank.length === 0}
                className="btn"
              >
                <Save className="size-5" aria-hidden="true" />
                Lagre ordbanken
              </button>
            </form>
          </Section>
        </div>

        <Section title={`Ordbank (${bomb.wordBank.length} ord)`}>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="flex w-40 flex-col gap-1">
              <span className="font-semibold">Språk</span>
              <Select
                value={bomb.wordImportLanguage}
                onChange={(value) => setBombSettings({ wordImportLanguage: value })}
                ariaLabel="Velg språk for tilfeldige ord"
                options={WORD_LANGUAGES}
                className={SELECT_CLASS}
              />
            </div>
            <NumberField
              label="Minst bokstaver"
              min={2}
              max={bomb.wordMaxLength}
              value={bomb.wordMinLength}
              onChange={(wordMinLength) => setBombSettings({ wordMinLength })}
            />
            <NumberField
              label="Mest bokstaver"
              min={bomb.wordMinLength}
              max={20}
              value={bomb.wordMaxLength}
              onChange={(wordMaxLength) => setBombSettings({ wordMaxLength })}
            />
            <button
              type="button"
              onClick={handleImportRandomWordPack}
              disabled={importing}
              className="btn btn-primary"
            >
              <Shuffle className="size-5" aria-hidden="true" />
              {importing ? "Henter ord…" : "Hent tilfeldige ord"}
            </button>
          </div>

          <div className="mb-4 rounded-field border-2 border-warning p-4">
            <p>
              Tilfeldige ord kommer fra store ordlister. Kjente upassende ord blir filtrert bort, men
              ikke nødvendigvis alle. <strong>Se over ordbanken før bruk.</strong>
            </p>
            <label className="mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={bomb.allowMatureWords}
                onChange={(e) => setBombSettings({ allowMatureWords: e.target.checked })}
                className="checkbox rounded-md checkbox-error"
              />
              Tillat upassende ord
            </label>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            <form
              className="flex min-w-64 flex-1 gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addBombWord(wordDraft);
                setWordDraft("");
              }}
            >
              <input
                type="text"
                value={wordDraft}
                onChange={(e) => setWordDraft(e.target.value)}
                placeholder="Legg til eget ord"
                aria-label="Eget ord"
                className="input min-w-0 flex-1"
              />
              <button type="submit" disabled={!wordDraft.trim()} className="btn">
                <Plus className="size-5" aria-hidden="true" />
                Legg til
              </button>
            </form>
            <input
              type="search"
              value={wordFilter}
              onChange={(e) => setWordFilter(e.target.value)}
              placeholder="Søk i ordbanken"
              aria-label="Søk i ordbanken"
              className="input min-w-48 flex-1"
            />
          </div>

          {bomb.wordBank.length === 0 ? (
            <p className="text-ink-muted">
              Ordbanken er tom. Hent tilfeldige ord eller legg til egne.
            </p>
          ) : (
            <>
              <ul className="flex max-h-[60cqh] flex-wrap gap-2 overflow-y-auto">
                {filteredWords.map((word) => (
                  <RemovableItem key={word} label={word} onRemove={() => removeBombWord(word)} />
                ))}
              </ul>
              <button
                type="button"
                onClick={clearBombWordBank}
                className="btn mt-4 btn-soft btn-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
                Fjern alle ord
              </button>
            </>
          )}
        </Section>
      </div>
    </ModulePage>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
      <h2 className="mb-3 text-2xl font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function NumberField({ label, value, onChange, ...inputProps }) {
  return (
    <label className="flex flex-col gap-1 font-semibold">
      {label}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="input w-28 text-center"
        {...inputProps}
      />
    </label>
  );
}

function RemovableItem({ label, onRemove }) {
  return (
    <li className="flex items-center rounded-field border border-base-300 bg-base-200 pl-4">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Fjern ${label}`}
        title="Fjern"
        className="btn btn-square btn-ghost"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </li>
  );
}

export default BombSettings;
