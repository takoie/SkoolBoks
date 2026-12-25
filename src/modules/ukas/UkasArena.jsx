import { useState, useMemo } from "react";
import {
  Plus,
  Shuffle,
  RotateCcw,
  Users,
  Settings,
  Trash2,
  CheckCircle2,
  CalendarArrowDown,
  CalendarArrowUp,
  CalendarOff,
  Share2,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { useAppStore } from "../../store/useAppStore";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import UkasSetupModal from "./UkasSetupModal";
import UkasGroupItem, { getListedStudents } from "./UkasGroupItem";
import UkasOverview from "./UkasOverview";
import UkasStage from "./UkasStage";
import { UkasExportModal, UkasImportModal } from "./UkasShareModals";
import UkasTimeline from "./UkasTimeline";
import { getCurrentWeekNumber, getCurrentYear } from "../../lib/ukasUtils";

export default function UkasArena() {
  const ukasPlans = useAppStore((s) => s.ukasPlans);
  const ukasPlanUndo = useAppStore((s) => s.ukasPlanUndo);
  const createUkasPlan = useAppStore((s) => s.createUkasPlan);
  const importUkasPlan = useAppStore((s) => s.importUkasPlan);
  const deleteUkasPlan = useAppStore((s) => s.deleteUkasPlan);
  const setUkasGroups = useAppStore((s) => s.setUkasGroups);
  const markUkasGroupStatus = useAppStore((s) => s.markUkasGroupStatus);
  const shiftUkasPlanSchedule = useAppStore((s) => s.shiftUkasPlanSchedule);
  const shiftBackUkasPlanSchedule = useAppStore(
    (s) => s.shiftBackUkasPlanSchedule
  );
  const undoUkasPlanShift = useAppStore((s) => s.undoUkasPlanShift);
  const shuffleUkasPlanGroups = useAppStore((s) => s.shuffleUkasPlanGroups);
  const reorderUkasPlanGroups = useAppStore((s) => s.reorderUkasPlanGroups);
  const autoGenerateUkasGroupsFromClass = useAppStore(
    (s) => s.autoGenerateUkasGroupsFromClass
  );

  const classes = useAppStore((s) => s.classes);
  const activeClassId = useAppStore((s) => s.activeClassId);
  const activeClass = classes[activeClassId] || { name: "", students: [] };

  const planIds = Object.keys(ukasPlans);
  const isPresenting = usePresenting();
  const [viewMode, setViewMode] = useState("overview"); // "overview" | "detail"
  const [selectedPlanId, setSelectedPlanId] = useState(planIds[0] || null);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [exportPlanModal, setExportPlanModal] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isBlockedWeeksOpen, setIsBlockedWeeksOpen] = useState(false);

  // Active plan object
  const currentPlan = ukasPlans[selectedPlanId] || ukasPlans[planIds[0]] || null;

  const currentWeek = getCurrentWeekNumber();
  const currentYear = getCurrentYear();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  // Find the next active group ("Neste ut")
  const nextGroup = useMemo(() => {
    if (!currentPlan || !currentPlan.groups || currentPlan.groups.length === 0)
      return null;

    // First preference: non-completed group assigned to current week
    const currentWeekGroup = currentPlan.groups.find(
      (g) =>
        g.status !== "completed" &&
        g.assignedWeek === currentWeek &&
        (g.assignedYear === currentYear || !g.assignedYear)
    );
    if (currentWeekGroup) return currentWeekGroup;

    // Second preference: first non-completed group in chronological schedule
    return currentPlan.groups.find((g) => g.status !== "completed") || null;
  }, [currentPlan, currentWeek, currentYear]);

  function handleCreatePresetPlan(presetTitle, presetGroupSize = 1) {
    const newId = createUkasPlan({
      title: presetTitle,
      subject: activeClass.name || "",
      classId: activeClassId,
      startWeek: currentWeek,
      startYear: currentYear,
      interval: 1,
      groupSize: presetGroupSize,
      blockedWeeks: [40, 51, 52, 8, 14],
      initialStudents: activeClass.students || [],
    });
    openPlan(newId);
  }

  function openPlan(id) {
    setSelectedPlanId(id);
    setViewMode("detail");
  }

  function openSetup(plan) {
    setEditingPlan(plan);
    setIsSetupModalOpen(true);
  }

  function handleDeletePlan(plan) {
    if (!window.confirm(`Er du sikker på at du vil slette «${plan.title}»?`)) return;
    deleteUkasPlan(plan.id);
    setViewMode("overview");
  }

  function handleGetStudents() {
    if (
      currentPlan.groups?.length > 0 &&
      !window.confirm(
        `Dette erstatter alle gruppene i «${currentPlan.title}» med elevene fra ${activeClass.name}. Vil du fortsette?`
      )
    )
      return;
    autoGenerateUkasGroupsFromClass(currentPlan.id, activeClassId, currentPlan.groupSize || 1);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || !currentPlan || active.id === over.id) return;
    const oldIndex = currentPlan.groups.findIndex((g) => g.id === active.id);
    const newIndex = currentPlan.groups.findIndex((g) => g.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newGroups = arrayMove(currentPlan.groups, oldIndex, newIndex);
    reorderUkasPlanGroups(currentPlan.id, newGroups);
  }

  function handleMoveGroupUp(index) {
    if (!currentPlan || index <= 0) return;
    const newGroups = arrayMove(currentPlan.groups, index, index - 1);
    reorderUkasPlanGroups(currentPlan.id, newGroups);
  }

  function handleMoveGroupDown(index) {
    if (!currentPlan || index >= currentPlan.groups.length - 1) return;
    const newGroups = arrayMove(currentPlan.groups, index, index + 1);
    reorderUkasPlanGroups(currentPlan.id, newGroups);
  }

  function handleAddManualGroup() {
    if (!currentPlan) return;
    const newGroupNumber = currentPlan.groups.length + 1;
    const newGroup = {
      id: crypto.randomUUID(),
      name: `Gruppe ${newGroupNumber}`,
      students: [],
      assignedWeek: null,
      assignedYear: null,
      status: "planned",
    };
    setUkasGroups(currentPlan.id, [...currentPlan.groups, newGroup]);
  }

  function handleDeleteGroup(groupId) {
    if (!currentPlan) return;
    const filtered = currentPlan.groups.filter((g) => g.id !== groupId);
    setUkasGroups(currentPlan.id, filtered);
  }

  function handleUpdateGroup(groupId, partial) {
    if (!currentPlan) return;
    const updated = currentPlan.groups.map((g) =>
      g.id === groupId ? { ...g, ...partial } : g
    );
    setUkasGroups(currentPlan.id, updated);
  }

  const modals = (
    <>
      {isSetupModalOpen && (
        <UkasSetupModal
          onClose={() => {
            setIsSetupModalOpen(false);
            setEditingPlan(null);
          }}
          initialPlan={editingPlan}
        />
      )}
      {exportPlanModal && (
        <UkasExportModal plan={exportPlanModal} onClose={() => setExportPlanModal(null)} />
      )}
      {isImportModalOpen && (
        <UkasImportModal
          onImport={(planData) => openPlan(importUkasPlan(planData))}
          onClose={() => setIsImportModalOpen(false)}
        />
      )}
      {isBlockedWeeksOpen && currentPlan && (
        <UkasTimeline currentPlan={currentPlan} onClose={() => setIsBlockedWeeksOpen(false)} />
      )}
    </>
  );

  if (viewMode === "overview" || !currentPlan) {
    return (
      <>
        <UkasOverview
          plans={ukasPlans}
          onSelectPlan={openPlan}
          onCreatePlan={() => openSetup(null)}
          onCreateFromTemplate={handleCreatePresetPlan}
          onEditPlan={openSetup}
          onDeletePlan={handleDeletePlan}
          onExportPlan={setExportPlanModal}
          onImportPlan={() => setIsImportModalOpen(true)}
        />
        {modals}
      </>
    );
  }

  if (isPresenting) {
    return (
      <UkasStage
        plan={currentPlan}
        nextGroup={nextGroup}
        onBack={() => setViewMode("overview")}
      />
    );
  }

  const groups = currentPlan.groups || [];
  const completedCount = groups.filter((g) => g.status === "completed").length;
  const nextStudents = nextGroup ? getListedStudents(nextGroup) : [];

  return (
    <ModulePage
      title={currentPlan.title}
      onBack={() => setViewMode("overview")}
      backLabel="Tilbake til oversikten"
      width="full"
      actions={
        <>
          {planIds.length > 1 && (
            <select
              value={currentPlan.id}
              onChange={(e) => openPlan(e.target.value)}
              aria-label="Velg opplegg"
              className="select w-64"
            >
              {planIds.map((id) => (
                <option key={id} value={id}>
                  {ukasPlans[id].title}
                </option>
              ))}
            </select>
          )}
          <button type="button" onClick={() => setExportPlanModal(currentPlan)} className="btn">
            <Share2 className="size-5" aria-hidden="true" />
            Eksporter
          </button>
          <button type="button" onClick={() => openSetup(currentPlan)} className="btn">
            <Settings className="size-5" aria-hidden="true" />
            Innstillinger
          </button>
          <button
            type="button"
            onClick={() => handleDeletePlan(currentPlan)}
            aria-label="Slett opplegget"
            title="Slett opplegget"
            className="btn btn-square btn-soft btn-error"
          >
            <Trash2 className="size-5" aria-hidden="true" />
          </button>
        </>
      }
    >
      <div className="grid items-start gap-5 @min-[80rem]:grid-cols-[minmax(22rem,1fr)_3fr]">
        <section className="flex flex-col gap-5 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
          {nextGroup ? (
            <>
              <div>
                <p className="text-lg text-ink-muted">
                  {nextGroup.assignedWeek === currentWeek ? "Denne uka" : "Neste ut"}
                  {nextGroup.assignedWeek && `, uke ${nextGroup.assignedWeek}`}
                </p>
                <h2 className="font-heading text-4xl font-extrabold wrap-anywhere">
                  {nextGroup.name}
                </h2>
                {nextStudents.length > 0 ? (
                  <p className="mt-1 text-xl font-semibold">{nextStudents.join(", ")}</p>
                ) : (
                  !nextGroup.students?.length && (
                    <p className="mt-1 text-ink-muted">Ingen elever i gruppen ennå</p>
                  )
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => markUkasGroupStatus(currentPlan.id, nextGroup.id, "completed")}
                  className="btn flex-1 btn-primary"
                >
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                  Gjennomført
                </button>
                <button
                  type="button"
                  onClick={() => shiftUkasPlanSchedule(currentPlan.id, nextGroup.id)}
                  title="Skyv denne og resten én uke fram"
                  className="btn flex-1"
                >
                  <CalendarArrowDown className="size-5" aria-hidden="true" />
                  Utsett
                </button>
              </div>
            </>
          ) : (
            <h2 className="flex items-center gap-3 font-heading text-2xl font-bold">
              {groups.length > 0 && (
                <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
              )}
              {groups.length > 0 ? "Alle grupper er gjennomført" : "Ingen grupper ennå"}
            </h2>
          )}

          <div>
            <progress
              className="progress h-3 progress-success"
              value={completedCount}
              max={groups.length || 1}
              aria-label="Gjennomførte grupper"
            />
            <p className="text-ink-muted">
              {completedCount} av {groups.length} gjennomført
            </p>
          </div>

          <div className="grid gap-2 border-t border-base-300 pt-4 sm:grid-cols-2 @min-[80rem]:grid-cols-1">
            {ukasPlanUndo[currentPlan.id] && (
              <button
                type="button"
                onClick={() => undoUkasPlanShift(currentPlan.id)}
                className="btn justify-start btn-soft btn-primary"
              >
                <RotateCcw className="size-5" aria-hidden="true" />
                Angre forskyving
              </button>
            )}
            <button
              type="button"
              onClick={() => shiftUkasPlanSchedule(currentPlan.id)}
              className="btn justify-start btn-ghost"
            >
              <CalendarArrowDown className="size-5" aria-hidden="true" />
              Skyv planen én uke fram
            </button>
            <button
              type="button"
              onClick={() => shiftBackUkasPlanSchedule(currentPlan.id)}
              className="btn justify-start btn-ghost"
            >
              <CalendarArrowUp className="size-5" aria-hidden="true" />
              Trekk planen én uke tilbake
            </button>
            <button
              type="button"
              onClick={() => shuffleUkasPlanGroups(currentPlan.id)}
              className="btn justify-start btn-ghost"
            >
              <Shuffle className="size-5" aria-hidden="true" />
              Stokk rekkefølgen
            </button>
            <button
              type="button"
              onClick={() => setIsBlockedWeeksOpen(true)}
              className="btn justify-start btn-ghost"
            >
              <CalendarOff className="size-5" aria-hidden="true" />
              Sperrede uker ({currentPlan.blockedWeeks?.length || 0})
            </button>
            {activeClass.students.length > 0 && (
              <button
                type="button"
                onClick={handleGetStudents}
                className="btn justify-start btn-ghost"
              >
                <Users className="size-5" aria-hidden="true" />
                Hent elever fra {activeClass.name}
              </button>
            )}
          </div>
        </section>

        <section className="space-y-3">
          {groups.length > 0 && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={groups.map((g) => g.id)} strategy={rectSortingStrategy}>
                <ol className="grid gap-3 @min-[150rem]:grid-cols-2">
                  {groups.map((group, index) => (
                    <UkasGroupItem
                      key={group.id}
                      group={group}
                      index={index}
                      totalCount={groups.length}
                      isNext={nextGroup?.id === group.id}
                      onMarkCompleted={(gid) =>
                        markUkasGroupStatus(currentPlan.id, gid, "completed")
                      }
                      onMarkPlanned={(gid) => markUkasGroupStatus(currentPlan.id, gid, "planned")}
                      onShiftRest={(gid) => shiftUkasPlanSchedule(currentPlan.id, gid)}
                      onUpdateGroup={handleUpdateGroup}
                      onDeleteGroup={handleDeleteGroup}
                      onMoveUp={handleMoveGroupUp}
                      onMoveDown={handleMoveGroupDown}
                    />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
          <button
            type="button"
            onClick={handleAddManualGroup}
            className="btn w-full border-dashed btn-outline btn-lg"
          >
            <Plus className="size-5" aria-hidden="true" />
            Legg til gruppe
          </button>
        </section>
      </div>
      {modals}
    </ModulePage>
  );
}
