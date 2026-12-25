import { useState } from "react";
import { X, Plus, Check, CalendarDays } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import Modal from "../../components/ui/Modal";
import {
  getCurrentWeekNumber,
  getCurrentYear,
  HOLIDAY_PRESETS,
  parseWeekInput,
} from "../../lib/ukasUtils";

export default function UkasSetupModal({ onClose, initialPlan = null }) {
  const classes = useAppStore((s) => s.classes);
  const activeClassId = useAppStore((s) => s.activeClassId);
  const createUkasPlan = useAppStore((s) => s.createUkasPlan);
  const updateUkasPlan = useAppStore((s) => s.updateUkasPlan);

  const isEditing = Boolean(initialPlan?.id);

  const [title, setTitle] = useState(initialPlan?.title || "Forskerframlegg");
  const [subject, setSubject] = useState(initialPlan?.subject || "");
  const [selectedClassId, setSelectedClassId] = useState(
    initialPlan?.classId || activeClassId || Object.keys(classes)[0] || ""
  );
  const [startWeek, setStartWeek] = useState(
    initialPlan?.startWeek || getCurrentWeekNumber()
  );
  const [startYear, setStartYear] = useState(
    initialPlan?.startYear || getCurrentYear()
  );
  const [interval, setWeekInterval] = useState(initialPlan?.interval || 1);
  const [groupSize, setGroupSize] = useState(initialPlan?.groupSize || 1);
  const [blockedWeeks, setBlockedWeeks] = useState(
    initialPlan?.blockedWeeks || [40, 51, 52, 8, 14]
  );
  const [customWeekInput, setCustomWeekInput] = useState("");

  function togglePreset(presetWeeks) {
    const allSelected = presetWeeks.every((w) => blockedWeeks.includes(w));
    if (allSelected) {
      setBlockedWeeks(blockedWeeks.filter((w) => !presetWeeks.includes(w)));
    } else {
      const merged = [...new Set([...blockedWeeks, ...presetWeeks])].sort(
        (a, b) => a - b
      );
      setBlockedWeeks(merged);
    }
  }

  function addCustomWeeks() {
    const parsed = parseWeekInput(customWeekInput);
    if (parsed.length > 0) {
      const merged = [...new Set([...blockedWeeks, ...parsed])].sort(
        (a, b) => a - b
      );
      setBlockedWeeks(merged);
      setCustomWeekInput("");
    }
  }

  function removeBlockedWeek(w) {
    setBlockedWeeks(blockedWeeks.filter((week) => week !== w));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    if (isEditing) {
      updateUkasPlan(initialPlan.id, {
        title: title.trim(),
        subject: subject.trim(),
        classId: selectedClassId || null,
        startWeek: Number(startWeek),
        startYear: Number(startYear),
        interval: Number(interval),
        groupSize: Number(groupSize),
        blockedWeeks,
      });
    } else {
      const classStudents = selectedClassId
        ? classes[selectedClassId]?.students || []
        : [];

      createUkasPlan({
        title: title.trim(),
        subject: subject.trim(),
        classId: selectedClassId || null,
        startWeek: Number(startWeek),
        startYear: Number(startYear),
        interval: Number(interval),
        groupSize: Number(groupSize),
        blockedWeeks,
        initialStudents: classStudents,
      });
    }

    onClose();
  }

  return (
    <Modal
      title={isEditing ? "Rediger opplegg" : "Nytt opplegg"}
      icon={CalendarDays}
      onClose={onClose}
      size="lg"
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button type="submit" form="ukas-setup-form" className="btn btn-primary">
            {isEditing ? "Lagre endringer" : "Opprett opplegg"}
          </button>
        </>
      }
    >
      <form id="ukas-setup-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-1 block font-semibold">Tittel</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Forskerframlegg"
              required
              className="input w-full"
            />
          </label>
          <label>
            <span className="mb-1 block font-semibold">Fag eller klasse (valgfritt)</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Naturfag 8A"
              className="input w-full"
            />
          </label>

          {!isEditing && (
            <label>
              <span className="mb-1 block font-semibold">Hent elever fra</span>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="select w-full"
              >
                <option value="">Ingen, jeg legger til grupper selv</option>
                {Object.entries(classes).map(([id, cls]) => (
                  <option key={id} value={id}>
                    {cls.name} ({cls.students.length} elever)
                  </option>
                ))}
              </select>
            </label>
          )}

          <fieldset>
            <legend className="mb-1 font-semibold">
              Elever per gruppe{isEditing && " (gjelder neste gang du henter elever)"}
            </legend>
            <div className="join w-full">
              {[1, 2, 3, 4].map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={groupSize === size}
                  onClick={() => setGroupSize(size)}
                  className={`btn join-item flex-1 ${groupSize === size ? "btn-primary" : ""}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label>
            <span className="mb-1 block font-semibold">Startuke</span>
            <input
              type="number"
              min="1"
              max="53"
              value={startWeek}
              onChange={(e) => setStartWeek(e.target.value)}
              required
              className="input w-full"
            />
          </label>
          <label>
            <span className="mb-1 block font-semibold">Startår</span>
            <input
              type="number"
              min="2024"
              max="2035"
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
              required
              className="input w-full"
            />
          </label>
          <label>
            <span className="mb-1 block font-semibold">Hvor ofte</span>
            <select
              value={interval}
              onChange={(e) => setWeekInterval(Number(e.target.value))}
              className="select w-full"
            >
              <option value={1}>Hver uke</option>
              <option value={2}>Annenhver uke</option>
              <option value={3}>Hver tredje uke</option>
              <option value={4}>Hver fjerde uke</option>
            </select>
          </label>
        </div>

        <fieldset className="space-y-3">
          <legend className="font-semibold">Uker som hoppes over</legend>
          <div className="flex flex-wrap gap-2">
            {HOLIDAY_PRESETS.map((preset) => {
              const isActive = preset.weeks.every((w) => blockedWeeks.includes(w));
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => togglePreset(preset.weeks)}
                  className={`btn ${isActive ? "btn-secondary" : ""}`}
                >
                  {isActive ? (
                    <Check className="size-5" aria-hidden="true" />
                  ) : (
                    <Plus className="size-5" aria-hidden="true" />
                  )}
                  {preset.label}
                </button>
              );
            })}
          </div>
          <div className="join w-full max-w-md">
            <input
              type="text"
              placeholder="Andre uker, for eksempel 41-42, 5"
              aria-label="Andre uker som hoppes over"
              value={customWeekInput}
              onChange={(e) => setCustomWeekInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomWeeks();
                }
              }}
              className="input join-item flex-1"
            />
            <button type="button" onClick={addCustomWeeks} className="btn join-item">
              Legg til
            </button>
          </div>
          {blockedWeeks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {blockedWeeks.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => removeBlockedWeek(w)}
                  aria-label={`Fjern uke ${w}`}
                  title={`Fjern uke ${w}`}
                  className="btn px-3 btn-ghost"
                >
                  Uke {w}
                  <X className="size-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}
