import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Play,
  FolderOpen,
  Save,
  Check,
} from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";
import ActivityIcon from "./ActivityIcon";
import {
  CLASSROOM_ACTIVITIES,
  formatDuration,
  getActivity,
  getTotalSeconds,
} from "./oktConstants";

function SortableIntervalItem({
  interval,
  index,
  totalItems,
  students = [],
  activeClassName = "",
  onUpdate,
  onRemove,
  onDuplicate,
  onMoveUp,
  onMoveDown,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: interval.id,
  });
  const activity = getActivity(interval.activityId);
  const [isCustomStudent, setIsCustomStudent] = useState(false);

  function handleMinutesChange(val) {
    onUpdate({ ...interval, minutes: Math.max(0, Math.min(599, parseInt(val) || 0)) });
  }

  function handleSecondsChange(val) {
    onUpdate({ ...interval, seconds: Math.max(0, Math.min(59, parseInt(val) || 0)) });
  }

  function addSeconds(delta) {
    const total = Math.min(
      599 * 60 + 59,
      (Number(interval.minutes) || 0) * 60 + (Number(interval.seconds) || 0) + delta
    );
    onUpdate({ ...interval, minutes: Math.floor(total / 60), seconds: total % 60 });
  }

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition: isDragging ? undefined : transition,
      }}
      className={`flex flex-wrap items-center gap-3 rounded-box border bg-base-100 p-3 ${
        isDragging ? "relative z-30 border-primary shadow-2xl" : "border-base-300 shadow-clay"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Dra for å endre rekkefølge"
        title="Dra for å endre rekkefølge"
        className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-ink-muted hover:text-ink active:cursor-grabbing"
      >
        <GripVertical className="size-6" aria-hidden="true" />
      </button>
      <ActivityIcon activityId={interval.activityId} className="size-11" />

      <select
        value={interval.activityId}
        onChange={(e) => {
          const id = e.target.value;
          onUpdate({
            ...interval,
            activityId: id,
            customTitle: id === "annet" ? "" : getActivity(id).name,
          });
        }}
        aria-label="Aktivitet"
        className="select w-56"
      >
        {CLASSROOM_ACTIVITIES.map((act) => (
          <option key={act.id} value={act.id}>
            {act.shortName || act.name}
          </option>
        ))}
      </select>

      <input
        type="text"
        value={interval.customTitle ?? ""}
        onChange={(e) => onUpdate({ ...interval, customTitle: e.target.value })}
        placeholder={
          interval.activityId === "annet" ? "Skriv hva dere skal gjøre" : `Tittel, ellers «${activity.name}»`
        }
        aria-label="Tittel"
        className="input min-w-56 flex-1"
      />

      {isCustomStudent ? (
        <form
          className="join"
          onSubmit={(e) => {
            e.preventDefault();
            setIsCustomStudent(false);
          }}
        >
          <input
            type="text"
            placeholder="Skriv navn"
            aria-label="Ansvarlig"
            value={interval.assignedStudent || ""}
            onChange={(e) => onUpdate({ ...interval, assignedStudent: e.target.value })}
            className="input join-item w-40"
            autoFocus
          />
          <button type="submit" className="btn join-item">
            OK
          </button>
        </form>
      ) : (
        <select
          value={
            students.includes(interval.assignedStudent)
              ? interval.assignedStudent
              : interval.assignedStudent
              ? "__custom_value__"
              : ""
          }
          onChange={(e) => {
            if (e.target.value === "__custom__") setIsCustomStudent(true);
            else onUpdate({ ...interval, assignedStudent: e.target.value });
          }}
          aria-label="Ansvarlig"
          className="select w-52"
        >
          <option value="">Ingen ansvarlig</option>
          {students.length > 0 && (
            <optgroup label={`Navneliste (${activeClassName || "klasse"})`}>
              {students.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </optgroup>
          )}
          {interval.assignedStudent && !students.includes(interval.assignedStudent) && (
            <option value="__custom_value__">{interval.assignedStudent}</option>
          )}
          <option value="__custom__">Skriv inn navn</option>
        </select>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="input w-28">
          <input
            type="number"
            min="0"
            max="599"
            value={interval.minutes}
            onChange={(e) => handleMinutesChange(e.target.value)}
            aria-label="Minutter"
            className="text-lg font-bold"
          />
          <span className="text-ink-muted">min</span>
        </label>
        <label className="input w-28">
          <input
            type="number"
            min="0"
            max="59"
            value={interval.seconds}
            onChange={(e) => handleSecondsChange(e.target.value)}
            aria-label="Sekunder"
            className="text-lg font-bold"
          />
          <span className="text-ink-muted">sek</span>
        </label>
        <div className="join">
          <button type="button" onClick={() => addSeconds(30)} className="btn join-item px-3">
            +30 s
          </button>
          <button type="button" onClick={() => addSeconds(60)} className="btn join-item px-3">
            +1 m
          </button>
          <button type="button" onClick={() => addSeconds(300)} className="btn join-item px-3">
            +5 m
          </button>
        </div>
      </div>

      <div className="ml-auto flex items-center">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          aria-label="Flytt opp"
          title="Flytt opp"
          className="btn btn-square btn-ghost"
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === totalItems - 1}
          aria-label="Flytt ned"
          title="Flytt ned"
          className="btn btn-square btn-ghost"
        >
          <ArrowDown className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          aria-label="Dupliser aktivitet"
          title="Dupliser aktivitet"
          className="btn btn-square btn-ghost"
        >
          <Copy className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Fjern aktivitet"
          title="Fjern aktivitet"
          className="btn btn-square btn-ghost text-error"
        >
          <Trash2 className="size-5" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export default function OktBuilder({
  sessionId,
  title,
  setTitle,
  intervals,
  setIntervals,
  onStartRun,
  onOpenPresets,
  onSaveAsNew,
  onBackToOverview,
}) {
  const activeClass = useAppStore(
    (s) => s.classes[s.activeClassId]
  ) ?? { name: "Min klasse", students: [] };
  const savedSession = useAppStore((s) => s.oktSessions.find((x) => x.id === sessionId));
  const updateOktSession = useAppStore((s) => s.updateOktSession);

  // Templates are never overwritten; changes to them are saved as a new session.
  const canUpdate = savedSession && !savedSession.id.startsWith("preset-");
  const isSaved =
    canUpdate &&
    savedSession.title === title &&
    JSON.stringify(savedSession.intervals) === JSON.stringify(intervals);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  function handleSave() {
    if (canUpdate) updateOktSession(sessionId, { title, intervals });
    else onSaveAsNew();
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = intervals.findIndex((item) => item.id === active.id);
    const newIndex = intervals.findIndex((item) => item.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      setIntervals(arrayMove(intervals, oldIndex, newIndex));
    }
  }

  function handleAddInterval(activityId) {
    setIntervals([
      ...intervals,
      {
        id: crypto.randomUUID(),
        activityId,
        customTitle: activityId === "annet" ? "" : getActivity(activityId).name,
        minutes: 5,
        seconds: 0,
      },
    ]);
  }

  function handleUpdateInterval(index, updated) {
    const next = [...intervals];
    next[index] = updated;
    setIntervals(next);
  }

  function handleDuplicateInterval(index) {
    const next = [...intervals];
    next.splice(index + 1, 0, { ...intervals[index], id: crypto.randomUUID() });
    setIntervals(next);
  }

  const totalSeconds = getTotalSeconds(intervals);

  return (
    <ModulePage
      title="Rediger økt"
      onBack={onBackToOverview}
      backLabel="Tilbake til øktene"
      actions={
        <>
          <button type="button" onClick={onOpenPresets} className="btn">
            <FolderOpen className="size-5" aria-hidden="true" />
            Hent økt
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaved || intervals.length === 0}
            className="btn"
          >
            {isSaved ? (
              <Check className="size-5" aria-hidden="true" />
            ) : (
              <Save className="size-5" aria-hidden="true" />
            )}
            {isSaved ? "Lagret" : "Lagre"}
          </button>
          <button
            type="button"
            onClick={onStartRun}
            disabled={totalSeconds === 0}
            className="btn btn-primary"
          >
            <Play className="size-5 fill-current" aria-hidden="true" />
            Start økt
          </button>
        </>
      }
      className="gap-6"
    >
      <label className="block max-w-3xl">
        <span className="mb-1 block font-semibold">Navn på økten</span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="For eksempel skrive- og leseøkt"
          className="input input-lg w-full font-bold"
        />
      </label>

      <section>
        <h2 className="mb-3 font-heading text-xl font-bold">Legg til aktivitet</h2>
        <div className="flex flex-wrap gap-2">
          {CLASSROOM_ACTIVITIES.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => handleAddInterval(act.id)}
              title={act.description}
              className="btn h-14 pl-2"
            >
              <ActivityIcon activityId={act.id} />
              {act.shortName || act.name}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-heading text-xl font-bold">
          Tidslinje
          {intervals.length > 0 && (
            <span className="ml-3 font-body text-base font-normal text-ink-muted">
              {intervals.length} intervaller, {formatDuration(totalSeconds)} totalt
            </span>
          )}
        </h2>

        {intervals.length === 0 ? (
          <p className="rounded-box border-2 border-dashed border-base-300 p-10 text-center text-lg text-ink-muted">
            Velg en aktivitet over for å bygge økten.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={intervals.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <ol className="space-y-3">
                {intervals.map((interval, index) => (
                  <SortableIntervalItem
                    key={interval.id}
                    interval={interval}
                    index={index}
                    totalItems={intervals.length}
                    students={activeClass.students}
                    activeClassName={activeClass.name}
                    onUpdate={(updated) => handleUpdateInterval(index, updated)}
                    onRemove={() => setIntervals(intervals.filter((_, i) => i !== index))}
                    onDuplicate={() => handleDuplicateInterval(index)}
                    onMoveUp={() => setIntervals(arrayMove(intervals, index, index - 1))}
                    onMoveDown={() => setIntervals(arrayMove(intervals, index, index + 1))}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
      </section>
    </ModulePage>
  );
}
