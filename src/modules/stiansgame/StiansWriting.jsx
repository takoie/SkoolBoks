import { useState, useEffect, useRef } from "react";
import { Megaphone, Pause, Play } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { getGroupTotal } from "../../lib/stiansGame";

export default function StiansWriting() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const currentLetter = useAppStore((s) => s.stiansGame.currentLetter);
  const categories = useAppStore((s) => s.stiansGame.categories);
  const groups = useAppStore((s) => s.stiansGame.groups);
  const scores = useAppStore((s) => s.stiansGame.scores);
  const timerSeconds = useAppStore((s) => s.stiansGame.timerSeconds);
  const roundMode = useAppStore((s) => s.stiansGame.roundMode);
  const stopStiansWriting = useAppStore((s) => s.stopStiansWriting);

  const isTimed = roundMode === "timed";

  const [remaining, setRemaining] = useState(timerSeconds);
  const [running, setRunning] = useState(isTimed);
  const intervalRef = useRef(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    setRemaining(timerSeconds);
    setRunning(isTimed);
    stoppedRef.current = false;
  }, [timerSeconds, isTimed]);

  useEffect(() => {
    if (!isTimed || !running) return undefined;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) return 0;
        if (prev <= 4) playSound("tick", soundEnabled);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isTimed, running, soundEnabled]);

  useEffect(() => {
    if (!isTimed || remaining > 0 || stoppedRef.current) return;
    setRunning(false);
    playSound("ding", soundEnabled);
    stoppedRef.current = true;
    stopStiansWriting(null);
  }, [isTimed, remaining, soundEnabled, stopStiansWriting]);

  function handleShout(groupId) {
    if (stoppedRef.current) return;
    stoppedRef.current = true;
    stopStiansWriting(groupId);
  }

  function handleManualStop() {
    if (stoppedRef.current) return;
    stoppedRef.current = true;
    stopStiansWriting(null);
  }

  const mm = Math.floor(remaining / 60).toString().padStart(2, "0");
  const ss = (remaining % 60).toString().padStart(2, "0");

  const urgent = remaining > 0 && remaining <= 10;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex min-h-0 flex-1 flex-col gap-4 @min-[56rem]:flex-row">
        <div
          role="status"
          aria-live="polite"
          className="grid min-h-0 flex-1 place-items-center overflow-hidden rounded-box bg-primary font-heading text-[min(30cqw,52cqh)] leading-none font-extrabold text-primary-content shadow-clay"
        >
          {currentLetter}
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[2cqh] overflow-y-auto rounded-box border border-base-300 bg-base-100 p-4 text-center shadow-clay">
          {isTimed && (
            <div className="flex flex-wrap items-center justify-center gap-4">
              <p
                className={`font-heading text-[min(13cqw,24cqh)] leading-none font-extrabold tabular-nums ${
                  urgent ? "text-accent-coral-ink" : "text-ink"
                }`}
              >
                {mm}:{ss}
              </p>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                disabled={remaining === 0}
                aria-label={running ? "Pause" : "Fortsett"}
                title={running ? "Pause" : "Fortsett"}
                className="btn btn-circle btn-lg"
              >
                {running ? (
                  <Pause className="size-6" aria-hidden="true" />
                ) : (
                  <Play className="size-6" aria-hidden="true" />
                )}
              </button>
            </div>
          )}
          <ul className="flex flex-wrap justify-center gap-[min(1cqw,1.5cqh)] font-heading text-[max(1.125rem,min(2.6cqw,4.6cqh))] leading-tight font-bold">
            {categories.map((name) => (
              <li key={name} className="rounded-field bg-base-200 px-[0.6em] py-[0.25em]">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="shrink-0">
        <p className="mb-2 text-center font-heading text-xl font-bold text-ink">
          Første lag som er ferdig, roper «Stians game!»
        </p>
        <div className="flex flex-wrap items-stretch justify-center gap-2">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => handleShout(g.id)}
              aria-label={`${g.name} ropte`}
              className="btn flex-1 whitespace-nowrap btn-lg btn-accent"
            >
              <Megaphone className="size-6" aria-hidden="true" />
              {g.name}
              <span className="font-normal">{getGroupTotal(scores, g.id)} p</span>
            </button>
          ))}
          <button type="button" onClick={handleManualStop} className="btn btn-lg">
            Stopp uten lag
          </button>
        </div>
      </div>
    </div>
  );
}
