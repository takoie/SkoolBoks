import { useRef, useState } from "react";
import { List, Plus, Trash2, Upload } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import Modal from "../../components/ui/Modal";
import { parseWheelString } from "../../lib/wheelSpin";

function SectorEditor({ sectors, onChange, disabled = false }) {
  const lists = useAppStore((s) => s.classes);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [listImportOpen, setListImportOpen] = useState(false);
  const [selectedListId, setSelectedListId] = useState("");
  const inputRefs = useRef({});

  function updateLabel(id, label) {
    onChange(sectors.map((s) => (s.id === id ? { ...s, label } : s)));
  }

  function addRow(afterId) {
    const newSector = { id: crypto.randomUUID(), label: "" };
    if (!afterId) {
      onChange([...sectors, newSector]);
    } else {
      const idx = sectors.findIndex((s) => s.id === afterId);
      const next = [...sectors];
      next.splice(idx + 1, 0, newSector);
      onChange(next);
    }
    requestAnimationFrame(() => inputRefs.current[newSector.id]?.focus());
  }

  function removeRow(id) {
    onChange(sectors.filter((s) => s.id !== id));
  }

  function handleKeyDown(e, id) {
    if (e.key === "Enter") {
      e.preventDefault();
      addRow(id);
    }
  }

  function applyImport() {
    const parsed = parseWheelString(importText);
    if (parsed && parsed.sectors.length > 0) {
      onChange(parsed.sectors.map((label) => ({ id: crypto.randomUUID(), label })));
    } else {
      const labels = importText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (labels.length > 0) {
        onChange(labels.map((label) => ({ id: crypto.randomUUID(), label })));
      }
    }
    setImportText("");
    setImportOpen(false);
  }

  function openListImport() {
    setSelectedListId((current) => current || Object.keys(lists)[0] || "");
    setListImportOpen(true);
  }

  function applyListImport() {
    const names = lists[selectedListId]?.students ?? [];
    if (names.length > 0) {
      onChange(names.map((label) => ({ id: crypto.randomUUID(), label })));
    }
    setListImportOpen(false);
  }

  return (
    <fieldset disabled={disabled} className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="grid min-h-24 flex-1 auto-rows-min gap-2 overflow-y-auto p-1 @min-[120rem]:grid-cols-2">
        {sectors.map((sector) => (
          <div key={sector.id} className="flex items-center gap-1">
            <input
              ref={(el) => (inputRefs.current[sector.id] = el)}
              type="text"
              value={sector.label}
              onChange={(e) => updateLabel(sector.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, sector.id)}
              placeholder="Sektortekst"
              aria-label="Sektortekst"
              className="input min-w-0 flex-1 text-base"
            />
            <button
              type="button"
              onClick={() => removeRow(sector.id)}
              aria-label={`Fjern ${sector.label || "tom sektor"}`}
              className="btn btn-square btn-ghost hover:text-error"
            >
              <Trash2 className="size-5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-2">
        <button type="button" onClick={() => addRow(null)} className="btn col-span-2">
          <Plus className="size-5" aria-hidden="true" />
          Legg til sektor
        </button>
        <button type="button" onClick={() => setImportOpen(true)} className="btn">
          <Upload className="size-5" aria-hidden="true" />
          Fra tekst
        </button>
        <button type="button" onClick={openListImport} className="btn">
          <List className="size-5" aria-hidden="true" />
          Fra liste
        </button>
      </div>

      {importOpen && (
        <Modal
          title="Sektorer fra tekst"
          icon={Upload}
          onClose={() => setImportOpen(false)}
          actions={
            <>
              <button type="button" onClick={() => setImportOpen(false)} className="btn">
                Avbryt
              </button>
              <button
                type="button"
                onClick={applyImport}
                disabled={!importText.trim()}
                className="btn btn-primary"
              >
                Erstatt sektorer
              </button>
            </>
          }
        >
          <textarea
            autoFocus
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Én sektor per linje"
            aria-label="Sektorer, én per linje"
            rows={10}
            className="textarea w-full text-base"
          />
        </Modal>
      )}

      {listImportOpen && (
        <Modal
          title="Sektorer fra navneliste"
          icon={List}
          onClose={() => setListImportOpen(false)}
          actions={
            <>
              <button type="button" onClick={() => setListImportOpen(false)} className="btn">
                Avbryt
              </button>
              <button
                type="button"
                onClick={applyListImport}
                disabled={!lists[selectedListId]?.students.length}
                className="btn btn-primary"
              >
                Erstatt sektorer
              </button>
            </>
          }
        >
          <select
            value={selectedListId}
            onChange={(e) => setSelectedListId(e.target.value)}
            aria-label="Velg navneliste"
            className="select w-full text-base"
          >
            {Object.entries(lists).map(([id, list]) => (
              <option key={id} value={id}>
                {list.name} ({list.students.length} navn)
              </option>
            ))}
          </select>
        </Modal>
      )}
    </fieldset>
  );
}

export default SectorEditor;
