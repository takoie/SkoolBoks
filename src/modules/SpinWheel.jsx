import { useEffect, useRef, useState } from "react";
import { Dices, History, RotateCcw, Undo2, UserPlus } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { playSound } from "../lib/sound";
import { fireConfetti } from "../lib/confetti";
import { usePresenting } from "../lib/appWindow";
import { drawOrder, remainingNames } from "../lib/drawNames";
import ModulePage from "../components/ui/ModulePage";
import FitText, { FitNames } from "../components/ui/FitText";

const SPIN_STEPS = 18;
const SPIN_BASE_DELAY = 70;
const DRAW_COUNT_PRESETS = [1, 2, 3, 4];
const MAX_CUSTOM_DRAW_COUNT = 99;
const EMPTY_ARRAY = [];

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function SpinWheel() {
  const activeClassId = useAppStore((s) => s.activeClassId);
  const students = useAppStore(
    (s) => s.classes[s.activeClassId]?.students ?? EMPTY_ARRAY
  );
  const drawnStudents = useAppStore(
    (s) => s.drawnStudents[s.activeClassId] ?? EMPTY_ARRAY
  );
  // Undo covers the latest draw only, and not after a restart.
  const canUndo = useAppStore((s) => (s.lastDrawSize[s.activeClassId] ?? 0) > 0);
  const markDrawn = useAppStore((s) => s.markDrawn);
  const resetDrawn = useAppStore((s) => s.resetDrawn);
  const undoLastDraw = useAppStore((s) => s.undoLastDraw);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const setClassSwitchGuard = useAppStore((s) => s.setClassSwitchGuard);

  const [removeAfterDraw, setRemoveAfterDraw] = useState(true);
  const [drawCount, setDrawCount] = useState(1);
  const [customCountDraft, setCustomCountDraft] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [displayNames, setDisplayNames] = useState(null);
  const [winners, setWinners] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(true);
  const timeoutRef = useRef(null);
  const presenting = usePresenting();
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  // Drawn students persist per class, but a bytt-klasse mid-draw still looks
  // like data loss to the teacher — warn before it happens, then clear the
  // stale winner/display once the switch is confirmed.
  useEffect(() => {
    if (drawnStudents.length > 0) {
      setClassSwitchGuard({
        moduleId: "spinwheel",
        message:
          "Elevtrekker har trukket elever fra denne klassen. Bytter du klasse nå, nullstilles visningen (trekkhistorikken beholdes per klasse). Fortsette?",
      });
    } else {
      setClassSwitchGuard(null);
    }
    return () => setClassSwitchGuard(null);
  }, [drawnStudents.length, setClassSwitchGuard]);

  // A draw still running belongs to the old class, so stop it when the class
  // changes and when the module closes.
  useEffect(() => {
    setWinners(null);
    setDisplayNames(null);
    setSpinning(false);
    return () => clearTimeout(timeoutRef.current);
  }, [activeClassId]);

  const pool = removeAfterDraw ? remainingNames(students, drawnStudents) : students;
  const allDrawn = removeAfterDraw && students.length > 0 && pool.length === 0;
  const isCustomCount = !DRAW_COUNT_PRESETS.includes(drawCount);

  function selectPreset(n) {
    setDrawCount(n);
    setCustomCountDraft("");
  }

  function commitCustomCount() {
    const n = parseInt(customCountDraft, 10);
    if (!n || n < 1) {
      setCustomCountDraft("");
      return;
    }
    setDrawCount(Math.min(n, MAX_CUSTOM_DRAW_COUNT));
  }

  function draw() {
    if (spinning || pool.length === 0) return;
    const count = Math.min(drawCount, pool.length);
    setSpinning(true);
    setWinners(null);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finalPicks = shuffle(pool).slice(0, count);

    if (prefersReduced) {
      setDisplayNames(finalPicks);
      finishDraw(finalPicks);
      return;
    }

    let step = 0;
    const runStep = () => {
      const candidates = Array.from(
        { length: count },
        () => students[Math.floor(Math.random() * students.length)]
      );
      setDisplayNames(candidates);
      playSound("tick", soundEnabled);
      step += 1;
      if (step < SPIN_STEPS) {
        timeoutRef.current = setTimeout(runStep, SPIN_BASE_DELAY + step * 12);
      } else {
        setDisplayNames(finalPicks);
        finishDraw(finalPicks);
      }
    };
    runStep();
  }

  function finishDraw(names) {
    setSpinning(false);
    setWinners(names);
    if (removeAfterDraw) markDrawn(activeClassId, names);
    playSound("tada", soundEnabled);
    fireConfetti();
  }

  function handleReset() {
    resetDrawn(activeClassId);
    setWinners(null);
    setDisplayNames(null);
  }

  function handleUndo() {
    if (drawnStudents.length === 0) return;
    undoLastDraw(activeClassId);
    setWinners(null);
    setDisplayNames(null);
  }

  const shownNames = displayNames ?? winners;
  const showWinners = Boolean(winners) && !spinning;
  const order = drawOrder(students, drawnStudents);
  const nextCount = Math.min(drawCount, Math.max(pool.length, 1));

  if (students.length === 0) {
    return (
      <ModulePage title="Elevtrekker" width="full" fill>
        <div className="m-auto flex max-w-lg flex-col items-center gap-5 text-center">
          <UserPlus className="size-16 text-primary" aria-hidden="true" />
          <p className="font-heading text-2xl font-bold">Listen er tom</p>
          <p className="text-lg text-ink-muted">
            Legg til navn i navnelisten før du trekker elever.
          </p>
          <button
            type="button"
            onClick={() => setActiveModule("classlist")}
            className="btn btn-lg btn-primary"
          >
            Åpne navnelister
          </button>
        </div>
      </ModulePage>
    );
  }

  const resetButton = (
    <button
      type="button"
      onClick={handleReset}
      disabled={spinning || (drawnStudents.length === 0 && !shownNames)}
      className="btn btn-lg"
    >
      <RotateCcw className="size-5" aria-hidden="true" />
      Nullstill
    </button>
  );

  return (
    <ModulePage
      title="Elevtrekker"
      width="full"
      fill
      hideHeader={presenting}
      actions={
        <>
          <span className="mr-2 text-lg text-ink-muted">
            {pool.length} av {students.length} igjen
          </span>
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            aria-expanded={historyOpen}
            className="btn"
          >
            <History className="size-5" aria-hidden="true" />
            {historyOpen ? "Skjul historikk" : "Vis historikk"}
          </button>
        </>
      }
      className="gap-5 @min-[56rem]:flex-row"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5">
        <div
          aria-live={spinning ? "off" : "polite"}
          className={`min-h-0 flex-1 rounded-box border p-[min(3cqw,4cqh)] shadow-clay ${
            showWinners
              ? "border-primary bg-primary text-primary-content"
              : "border-base-300 bg-base-100 text-primary"
          }`}
        >
          <FitText
            hold={spinning}
            maxRatio={shownNames ? 0.8 : 0.3}
            className={showWinners ? "animate-pop-in" : ""}
          >
            {shownNames ? (
              <FitNames names={shownNames} />
            ) : allDrawn ? (
              "Alle er trukket!"
            ) : (
              "Klar for å trekke?"
            )}
          </FitText>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {!presenting && (
            <div className="flex items-center gap-2">
              <span className="text-lg">Antall</span>
              <div className="join">
                {DRAW_COUNT_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => selectPreset(n)}
                    disabled={spinning}
                    aria-pressed={drawCount === n}
                    className={`btn join-item btn-lg ${drawCount === n ? "btn-secondary" : ""}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={MAX_CUSTOM_DRAW_COUNT}
                value={customCountDraft || (isCustomCount ? String(drawCount) : "")}
                onChange={(e) => setCustomCountDraft(e.target.value)}
                onBlur={commitCustomCount}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                disabled={spinning}
                placeholder="Annet"
                aria-label="Annet antall elever å trekke"
                className={`input w-24 text-center input-lg ${isCustomCount ? "input-secondary" : ""}`}
              />
            </div>
          )}

          <button
            type="button"
            onClick={draw}
            disabled={spinning || pool.length === 0}
            className="btn min-w-72 text-2xl btn-xl btn-primary"
          >
            <Dices className="size-7" aria-hidden="true" />
            {spinning ? "Trekker…" : nextCount === 1 ? "Trekk elev" : `Trekk ${nextCount} elever`}
          </button>

          {!presenting && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={spinning || !canUndo}
                className="btn btn-lg"
              >
                <Undo2 className="size-5" aria-hidden="true" />
                Angre trekk
              </button>
              {resetButton}
            </div>
          )}
          {presenting && allDrawn && resetButton}
        </div>

        {!presenting && (
          <label className="mx-auto flex min-h-11 shrink-0 cursor-pointer items-center gap-3 text-lg">
            <input
              type="checkbox"
              checked={removeAfterDraw}
              onChange={(e) => setRemoveAfterDraw(e.target.checked)}
              disabled={spinning}
              className="toggle toggle-primary"
            />
            Trekk hver elev bare én gang
          </label>
        )}
      </div>

      {historyOpen && !presenting && (
        <aside className="flex max-h-[35%] min-h-0 w-full shrink-0 flex-col rounded-box border border-base-300 bg-base-100 p-5 shadow-clay @min-[56rem]:max-h-none @min-[56rem]:w-80 @min-[120rem]:w-[40rem]">
          <h2 className="mb-3 shrink-0 font-heading text-xl font-bold">Trekkhistorikk</h2>
          <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-x-4 overflow-y-auto @min-[56rem]:grid-cols-1 @min-[120rem]:grid-cols-2">
            {students.map((name, i) => (
              <li
                key={`${name}-${i}`}
                className={`flex items-center gap-3 py-1.5 text-lg ${
                  order[i] ? "text-ink-muted line-through" : ""
                }`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full font-heading font-bold ${
                    order[i] ? "bg-accent-lime text-accent-ink" : "bg-base-200"
                  }`}
                >
                  {order[i]}
                </span>
                <span className="min-w-0 break-words">{name}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </ModulePage>
  );
}

export default SpinWheel;
