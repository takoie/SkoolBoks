import { useState } from "react";
import { CalendarOff, Check, Pencil, Plus, X } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { useAppStore } from "../../store/useAppStore";
import { HOLIDAY_PRESETS, parseWeekInput } from "../../lib/ukasUtils";

/** Weeks the schedule skips, such as school holidays. */
export default function UkasTimeline({ currentPlan, onClose }) {
  const toggleUkasBlockedWeek = useAppStore((s) => s.toggleUkasBlockedWeek);
  const setUkasBlockedWeekLabel = useAppStore((s) => s.setUkasBlockedWeekLabel);

  const [weekInput, setWeekInput] = useState("");
  const [labelInput, setLabelInput] = useState("");
  const [editingWeek, setEditingWeek] = useState(null);
  const [editingLabel, setEditingLabel] = useState("");

  const blockedWeeks = currentPlan.blockedWeeks || [];
  const labels = currentPlan.blockedWeekLabels || {};

  function blockWeek(week, label) {
    // The store removes a blocked week when it gets no label, so skip those.
    if (blockedWeeks.includes(week) && !label) return;
    toggleUkasBlockedWeek(currentPlan.id, week, label);
  }

  function handleTogglePreset(preset, isActive) {
    if (isActive) preset.weeks.forEach((w) => toggleUkasBlockedWeek(currentPlan.id, w));
    else preset.weeks.forEach((w) => blockWeek(w, preset.name));
  }

  function handleAddWeeks(e) {
    e.preventDefault();
    const weeks = parseWeekInput(weekInput);
    if (weeks.length === 0) return;
    weeks.forEach((w) => blockWeek(w, labelInput.trim()));
    setWeekInput("");
    setLabelInput("");
  }

  function handleSaveLabel(e) {
    e.preventDefault();
    setUkasBlockedWeekLabel(currentPlan.id, editingWeek, editingLabel);
    setEditingWeek(null);
  }

  return (
    <Modal
      title="Sperrede uker"
      icon={CalendarOff}
      onClose={onClose}
      actions={
        <button type="button" onClick={onClose} className="btn btn-primary">
          Ferdig
        </button>
      }
    >
      <div className="space-y-6">
        <div>
          <p className="mb-3 text-ink-muted">Tidsplanen hopper over disse ukene.</p>
          <div className="flex flex-wrap gap-2">
            {HOLIDAY_PRESETS.map((preset) => {
              const isActive = preset.weeks.every((w) => blockedWeeks.includes(w));
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleTogglePreset(preset, isActive)}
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
        </div>

        <form onSubmit={handleAddWeeks} className="flex flex-wrap items-end gap-2">
          <label className="w-36">
            <span className="mb-1 block font-semibold">Uke</span>
            <input
              type="text"
              placeholder="41-42"
              value={weekInput}
              onChange={(e) => setWeekInput(e.target.value)}
              className="input w-full"
            />
          </label>
          <label className="min-w-40 flex-1">
            <span className="mb-1 block font-semibold">Beskrivelse (valgfritt)</span>
            <input
              type="text"
              placeholder="Prøveuke"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              className="input w-full"
            />
          </label>
          <button type="submit" className="btn">
            <Plus className="size-5" aria-hidden="true" />
            Legg til
          </button>
        </form>

        {blockedWeeks.length > 0 && (
          <ul className="divide-y divide-base-300 border-t border-base-300">
            {blockedWeeks.map((week) => (
              <li key={week} className="flex min-h-14 items-center gap-2 py-1.5">
                <span className="w-20 shrink-0 font-heading text-lg font-bold">Uke {week}</span>
                {editingWeek === week ? (
                  <form onSubmit={handleSaveLabel} className="flex flex-1 gap-2">
                    <input
                      type="text"
                      autoFocus
                      value={editingLabel}
                      onChange={(e) => setEditingLabel(e.target.value)}
                      placeholder="Beskrivelse"
                      aria-label={`Beskrivelse for uke ${week}`}
                      className="input min-w-0 flex-1"
                    />
                    <button type="submit" className="btn">
                      Lagre
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate text-ink-muted">{labels[week]}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWeek(week);
                        setEditingLabel(labels[week] || "");
                      }}
                      aria-label={`Endre beskrivelse for uke ${week}`}
                      title="Endre beskrivelse"
                      className="btn btn-square btn-ghost"
                    >
                      <Pencil className="size-5" aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => toggleUkasBlockedWeek(currentPlan.id, week)}
                  aria-label={`Fjern sperring for uke ${week}`}
                  title="Fjern sperring"
                  className="btn btn-square btn-ghost"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
