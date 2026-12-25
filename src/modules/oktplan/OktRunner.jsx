import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  Pencil,
  CheckCircle2,
  PartyPopper,
  User,
} from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { fireConfetti } from "../../lib/confetti";
import ModulePage from "../../components/ui/ModulePage";
import ActivityIcon from "./ActivityIcon";
import { formatDuration, getActivity, getIntervalSeconds } from "./oktConstants";

const NEW_ACTIVITY_NOTICE_MS = 3000;

function getTitle(interval) {
  return interval.customTitle || getActivity(interval.activityId).name;
}

export default function OktRunner({ title, intervals, onBack, onEdit }) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isNewActivity, setIsNewActivity] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => getIntervalSeconds(intervals[0]));
  const endsAtRef = useRef(0);

  const currentInterval = intervals[currentIndex] ?? intervals[0];
  const nextInterval = intervals[currentIndex + 1] ?? null;
  const duration = getIntervalSeconds(currentInterval);

  function goTo(index, run) {
    const seconds = getIntervalSeconds(intervals[index]);
    endsAtRef.current = Date.now() + seconds * 1000;
    setCurrentIndex(index);
    setTimeLeft(seconds);
    setIsRunning(run);
    setIsCompleted(false);
  }

  function goToNext({ finished }) {
    if (nextInterval) {
      playSound("ding", soundEnabled && finished);
      goTo(currentIndex + 1, true);
      setIsNewActivity(true);
    } else {
      setIsCompleted(true);
      setIsRunning(false);
      playSound("tada", soundEnabled && finished);
      fireConfetti();
    }
  }

  const goToNextRef = useRef(goToNext);
  goToNextRef.current = goToNext;

  // Counts towards a timestamp, so a busy or sleeping computer cannot slow it down.
  useEffect(() => {
    if (!isRunning) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) goToNextRef.current({ finished: true });
    }, 200);
    return () => clearInterval(id);
  }, [isRunning, currentIndex]);

  useEffect(() => {
    if (!isNewActivity) return undefined;
    const id = setTimeout(() => setIsNewActivity(false), NEW_ACTIVITY_NOTICE_MS);
    return () => clearTimeout(id);
  }, [isNewActivity, currentIndex]);

  function handleTogglePlay() {
    if (!isRunning) endsAtRef.current = Date.now() + timeLeft * 1000;
    setIsRunning(!isRunning);
  }

  const formattedTime = `${String(Math.floor(timeLeft / 60)).padStart(2, "0")}:${String(
    timeLeft % 60
  ).padStart(2, "0")}`;

  return (
    <ModulePage
      title={title || "Økt"}
      onBack={onBack}
      width="full"
      fill
      actions={
        <button type="button" onClick={onEdit} className="btn stage:hidden">
          <Pencil className="size-5" aria-hidden="true" />
          Rediger
        </button>
      }
      className="gap-4 @min-[60rem]:flex-row"
    >
      {isCompleted ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-[3cqh] text-center">
          <PartyPopper
            className="size-[min(24cqw,24cqh)] text-accent-peach-ink"
            aria-hidden="true"
          />
          <h2 className="font-heading text-[min(9cqw,14cqh)] leading-tight font-extrabold">
            Økten er ferdig
          </h2>
          <button type="button" onClick={() => goTo(0, false)} className="btn btn-primary btn-xl">
            <RotateCcw className="size-6" aria-hidden="true" />
            Kjør på nytt
          </button>
        </div>
      ) : (
        <>
          <section className="flex min-h-0 min-w-0 flex-1 flex-col rounded-box border border-base-300 bg-base-100 p-4 shadow-clay">
            {/* Own size container: the numbers fill what the side list leaves free. */}
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[2cqh] text-center [container-type:size]">
              <p role="status" className="flex h-[1.6em] items-center text-[min(4cqw,6cqh)]">
                {isNewActivity ? (
                  <span className="rounded-field bg-accent px-[0.6em] font-bold text-accent-content">
                    Ny aktivitet
                  </span>
                ) : (
                  <span className="text-ink-muted">
                    {currentIndex + 1} av {intervals.length}
                  </span>
                )}
              </p>
              <h2 className="flex max-w-full items-center justify-center gap-[0.4em] text-[min(7cqw,14cqh)] leading-[1.1] font-bold">
                <ActivityIcon activityId={currentInterval.activityId} className="size-[1.3em]" />
                <span className="line-clamp-2 min-w-0 text-left">{getTitle(currentInterval)}</span>
              </h2>
              <p
                className={`font-heading leading-none font-extrabold tabular-nums ${
                  timeLeft >= 6000 ? "text-[min(26cqw,54cqh)]" : "text-[min(31cqw,54cqh)]"
                }`}
              >
                {formattedTime}
              </p>
              {currentInterval.assignedStudent && (
                <p className="flex items-center gap-[0.4em] text-[min(4cqw,6cqh)] font-semibold">
                  <User className="size-[1.1em] text-primary" aria-hidden="true" />
                  {currentInterval.assignedStudent}
                </p>
              )}
            </div>

            <progress
              className="progress mt-3 h-4 shrink-0 progress-primary"
              value={duration > 0 ? duration - timeLeft : 0}
              max={duration || 1}
              aria-label="Brukt tid i denne aktiviteten"
            />

            <div className="mt-4 flex shrink-0 flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => goTo(0, false)}
                aria-label="Start økten på nytt"
                title="Start økten på nytt"
                className="btn btn-square btn-lg stage:hidden"
              >
                <RotateCcw className="size-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(currentIndex - 1, false)}
                disabled={currentIndex === 0}
                aria-label="Forrige aktivitet"
                title="Forrige aktivitet"
                className="btn btn-square btn-lg"
              >
                <SkipBack className="size-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                className={`btn min-w-44 btn-lg ${isRunning ? "" : "btn-primary"}`}
              >
                {isRunning ? (
                  <Pause className="size-6 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="size-6 fill-current" aria-hidden="true" />
                )}
                {isRunning ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => goToNext({ finished: false })}
                aria-label={nextInterval ? "Neste aktivitet" : "Avslutt økten"}
                title={nextInterval ? "Neste aktivitet" : "Avslutt økten"}
                className="btn btn-square btn-lg"
              >
                <SkipForward className="size-6" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* From the back row only the next activity matters, not the whole list. */}
          <p className="hidden min-w-0 items-center justify-center gap-4 text-[min(3cqw,5cqh)] stage:flex @min-[60rem]:stage:w-[24cqw] @min-[60rem]:stage:flex-col">
            {nextInterval ? (
              <>
                <span className="text-ink-muted">Neste</span>
                <ActivityIcon activityId={nextInterval.activityId} className="size-[2em]" />
                <span className="line-clamp-3 max-w-full font-bold @min-[60rem]:text-center">
                  {getTitle(nextInterval)}
                </span>
                <span className="text-ink-muted">
                  {formatDuration(getIntervalSeconds(nextInterval))}
                </span>
              </>
            ) : (
              <span className="text-ink-muted @min-[60rem]:text-center">Siste aktivitet</span>
            )}
          </p>

          <aside className="max-h-[30cqh] min-h-0 overflow-y-auto rounded-box border border-base-300 bg-base-100 p-3 shadow-clay stage:hidden @min-[60rem]:max-h-none @min-[60rem]:w-96">
            <ol className="space-y-1" aria-label="Øktforløp">
              {intervals.map((interval, idx) => {
                const isCurrent = idx === currentIndex;
                const isDone = idx < currentIndex;
                return (
                  <li key={interval.id || idx}>
                    <button
                      type="button"
                      onClick={() => !isCurrent && goTo(idx, isRunning)}
                      aria-current={isCurrent ? "step" : undefined}
                      className={`flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-field px-3 py-2 text-left ${
                        isCurrent ? "bg-primary text-primary-content" : "hover:bg-base-200"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="size-9 shrink-0 p-1 text-success" aria-label="Ferdig" />
                      ) : (
                        <ActivityIcon activityId={interval.activityId} />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-heading text-lg font-semibold">
                          {getTitle(interval)}
                        </span>
                        {interval.assignedStudent && (
                          <span className="flex items-center gap-1">
                            <User className="size-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{interval.assignedStudent}</span>
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {formatDuration(getIntervalSeconds(interval))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </aside>
        </>
      )}
    </ModulePage>
  );
}
