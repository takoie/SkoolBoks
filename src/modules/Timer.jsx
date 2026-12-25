import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { playSound } from "../lib/sound";
import { usePresenting } from "../lib/appWindow";
import ModulePage from "../components/ui/ModulePage";

const PRESETS = [
  { label: "1 min", seconds: 60 },
  { label: "3 min", seconds: 180 },
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
];

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const secondsLeft = (ms) => Math.max(0, Math.ceil(ms / 1000));

function Timer() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const [duration, setDuration] = useState(300);
  const [remaining, setRemaining] = useState(300);
  // Milliseconds left while paused, and the clock time the countdown ends while
  // running. The time comes from the clock, so it is right even when the window
  // is in the background and its timers are slowed down.
  const [pausedMs, setPausedMs] = useState(300_000);
  const [endAt, setEndAt] = useState(null);
  const [customMinutes, setCustomMinutes] = useState(5);
  const [customSeconds, setCustomSeconds] = useState(0);
  const presenting = usePresenting();
  const running = endAt !== null;
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    if (endAt === null) return undefined;
    let shown = secondsLeft(endAt - Date.now());
    function update() {
      const seconds = secondsLeft(endAt - Date.now());
      if (seconds === shown) return;
      shown = seconds;
      setRemaining(seconds);
      if (seconds === 0) {
        setEndAt(null);
        setPausedMs(0);
        playSound("ding", soundRef.current);
      } else if (seconds <= 3) {
        playSound("tick", soundRef.current);
      }
    }
    const id = setInterval(update, 100);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, [endAt]);

  function setTime(seconds) {
    setEndAt(null);
    setDuration(seconds);
    setRemaining(seconds);
    setPausedMs(seconds * 1000);
  }

  function toggleRunning() {
    if (running) {
      const left = Math.max(0, endAt - Date.now());
      setPausedMs(left);
      setRemaining(secondsLeft(left));
      setEndAt(null);
    } else {
      setEndAt(Date.now() + pausedMs);
    }
  }

  function selectPreset(seconds) {
    setTime(seconds);
    setCustomMinutes(Math.floor(seconds / 60));
    setCustomSeconds(seconds % 60);
  }

  function applyCustomDuration(minutes, seconds) {
    const clampedMinutes = Math.max(0, Math.min(60, Number(minutes) || 0));
    const clampedSeconds = Math.max(0, Math.min(59, Number(seconds) || 0));
    const total = clampedMinutes * 60 + clampedSeconds;
    setTime(total);
    return { clampedMinutes, clampedSeconds };
  }

  function handleCustomMinutes(e) {
    const { clampedMinutes } = applyCustomDuration(e.target.value, customSeconds);
    setCustomMinutes(clampedMinutes);
  }

  function handleCustomSeconds(e) {
    const { clampedSeconds } = applyCustomDuration(customMinutes, e.target.value);
    setCustomSeconds(clampedSeconds);
  }

  function reset() {
    setTime(duration);
  }

  const isLastTenSeconds = remaining > 0 && remaining <= 10;
  const isDone = remaining === 0 && duration > 0;

  return (
    <ModulePage title="Nedtelling" width="full" fill hideHeader={presenting} className="gap-5">
      <div
        className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-box border-2 shadow-clay transition-colors duration-300 [container-type:size] ${
          isDone
            ? "border-accent-coral bg-accent-coral text-accent-ink"
            : isLastTenSeconds
              ? "animate-urgent border-accent-coral bg-base-100 text-primary"
              : "border-base-300 bg-base-100 text-primary"
        }`}
      >
        <span
          key={isLastTenSeconds ? remaining : "time"}
          role="timer"
          className={`font-heading text-[min(35cqw,80cqh)] leading-none font-bold tabular-nums ${
            isLastTenSeconds ? "animate-pop-in" : ""
          }`}
        >
          {formatTime(remaining)}
        </span>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {!presenting && (
          <>
            <div className="join">
              {PRESETS.map((p) => (
                <button
                  key={p.seconds}
                  type="button"
                  onClick={() => selectPreset(p.seconds)}
                  aria-pressed={duration === p.seconds}
                  className={`btn join-item btn-lg ${duration === p.seconds ? "btn-secondary" : ""}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-lg">
              <input
                type="number"
                min={0}
                max={60}
                value={customMinutes}
                onChange={handleCustomMinutes}
                aria-label="Minutter"
                className="input w-24 text-center input-lg"
              />
              min
              <input
                type="number"
                min={0}
                max={59}
                value={customSeconds}
                onChange={handleCustomSeconds}
                aria-label="Sekunder"
                className="input w-24 text-center input-lg"
              />
              sek
            </div>
          </>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleRunning}
            disabled={remaining === 0}
            className={`btn min-w-48 text-2xl btn-xl btn-primary ${presenting && isDone ? "hidden" : ""}`}
          >
            {running ? (
              <Pause className="size-7" aria-hidden="true" />
            ) : (
              <Play className="size-7" aria-hidden="true" />
            )}
            {running ? "Pause" : "Start"}
          </button>
          {(!presenting || isDone) && (
            <button type="button" onClick={reset} className="btn btn-lg">
              <RotateCcw className="size-5" aria-hidden="true" />
              Nullstill
            </button>
          )}
        </div>
      </div>
    </ModulePage>
  );
}

export default Timer;
