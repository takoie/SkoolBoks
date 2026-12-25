import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Settings } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { isKeyTaken } from "../../lib/gameKeys";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import BombSvg from "../../components/bomb/BombSvg";
import Explosion from "../../components/bomb/Explosion";
import FitText from "../../components/ui/FitText";

const MIN_TICK_MS = 120;
const MAX_TICK_MS = 700;

function randomDuration(minSeconds, maxSeconds) {
  // An emptied number field is stored as 0. Never let the bomb go off at once.
  const min = Math.max(1, Math.min(minSeconds, maxSeconds));
  const max = Math.max(min, minSeconds, maxSeconds);
  return (min + Math.random() * (max - min)) * 1000;
}

function pickWord(wordBank, lastWord) {
  const pool = wordBank.length > 1 ? wordBank.filter((w) => w !== lastWord) : wordBank;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

function pickHolder(participants, lastId) {
  const pool =
    participants.length > 1
      ? participants.filter((p) => p.id !== lastId)
      : participants;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

function BombGame({ onOpenSettings }) {
  const presenting = usePresenting();
  const bomb = useAppStore((s) => s.bomb);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [phase, setPhase] = useState("idle"); // idle | running | exploded
  const [word, setWord] = useState(null);
  const [progress, setProgress] = useState(0);
  const [holder, setHolder] = useState(null);

  const startRef = useRef(0);
  const durationRef = useRef(0);
  const rafRef = useRef(null);
  const tickTimeoutRef = useRef(null);
  const lastHolderRef = useRef(null);

  function stopTimers() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (tickTimeoutRef.current) clearTimeout(tickTimeoutRef.current);
  }

  function scheduleTick() {
    const elapsed = Date.now() - startRef.current;
    const p = Math.min(elapsed / durationRef.current, 1);
    if (p >= 1) return;
    playSound("bombTick", soundEnabled);
    const interval = MAX_TICK_MS - (MAX_TICK_MS - MIN_TICK_MS) * p;
    tickTimeoutRef.current = setTimeout(scheduleTick, interval);
  }

  function startRound() {
    const w = pickWord(bomb.wordBank, word);
    if (!w) return;
    setWord(w);
    if (bomb.mode === "names") {
      const h = pickHolder(bomb.participants, lastHolderRef.current);
      lastHolderRef.current = h?.id ?? null;
      setHolder(h);
    }
    setProgress(0);
    setPhase("running");
    startRef.current = Date.now();
    durationRef.current = randomDuration(bomb.minSeconds, bomb.maxSeconds);
    scheduleTick();

    function frame() {
      const elapsed = Date.now() - startRef.current;
      const p = Math.min(elapsed / durationRef.current, 1);
      setProgress(p);
      if (p >= 1) {
        stopTimers();
        setPhase("exploded");
        playSound("explosion", soundEnabled);
        return;
      }
      rafRef.current = requestAnimationFrame(frame);
    }
    rafRef.current = requestAnimationFrame(frame);
  }

  function passBomb() {
    if (phase !== "running") return;
    const w = pickWord(bomb.wordBank, word);
    if (w) setWord(w);
    if (bomb.mode === "names") {
      const h = pickHolder(bomb.participants, lastHolderRef.current);
      lastHolderRef.current = h?.id ?? null;
      setHolder(h);
    }
  }

  useEffect(() => {
    if (phase !== "running") return;
    function handleKeyDown(e) {
      if (e.code === "Space" && !isKeyTaken(e)) {
        e.preventDefault();
        if (!e.repeat) passBomb();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, word, bomb.participants, bomb.wordBank, bomb.mode]);

  useEffect(() => stopTimers, []);

  const canStart =
    bomb.wordBank.length > 0 &&
    (bomb.mode === "anonymous" || bomb.participants.length > 0);

  let headline = "Send videre!";
  if (phase === "exploded") {
    headline = bomb.mode === "names" && holder ? `Bang! ${holder.name} tapte!` : "Bang!";
  } else if (bomb.mode === "names") {
    headline = holder?.name;
  }

  return (
    <ModulePage
      title="Send bomben"
      width="full"
      fill
      hideHeader={presenting}
      actions={
        <button type="button" onClick={onOpenSettings} className="btn">
          <Settings className="size-5" aria-hidden="true" />
          Innstillinger
        </button>
      }
    >
      {phase === "idle" ? (
        <div className="m-auto flex flex-col items-center gap-6 text-center">
          <div className="size-[min(60cqw,45cqh)]">
            <BombSvg progress={0} />
          </div>
          {canStart ? (
            <button
              type="button"
              onClick={startRound}
              className="btn text-2xl btn-xl btn-primary"
            >
              <Play className="size-7" aria-hidden="true" />
              Start runde
            </button>
          ) : (
            <>
              <p className="text-xl text-ink">
                {bomb.wordBank.length === 0
                  ? "Legg til ord i ordbanken før du starter."
                  : "Legg til deltakere før du starter."}
              </p>
              <button type="button" onClick={onOpenSettings} className="btn btn-lg btn-primary">
                <Settings className="size-6" aria-hidden="true" />
                Åpne innstillinger
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center gap-[2cqh] text-center">
          <div className="flex min-h-0 w-full flex-1 flex-col gap-[2cqh] @min-[56rem]:flex-row">
            <div className="grid min-h-0 flex-[2] place-items-center overflow-hidden">
              <div className="size-[min(38cqw,40cqh)] @min-[56rem]:size-[min(38cqw,68cqh)]">
                {phase === "running" ? <BombSvg progress={progress} /> : <Explosion />}
              </div>
            </div>
            <div className="flex min-h-0 flex-[3] flex-col gap-[2cqh]">
              <FitText
                max={14}
                boxClassName="rounded-box border border-base-300 bg-base-100 p-4 shadow-clay"
                className="font-extrabold text-primary"
              >
                {word}
              </FitText>
              <FitText
                max={10}
                boxClassName={phase === "exploded" ? "rounded-box bg-error p-3" : ""}
                className={`font-extrabold ${phase === "exploded" ? "text-error-content" : "text-ink"}`}
              >
                {headline}
              </FitText>
            </div>
          </div>

          {phase === "running" ? (
            <button
              type="button"
              onClick={passBomb}
              className="btn w-full shrink-0 text-2xl btn-xl btn-primary"
            >
              Send bomben videre
              <kbd className="kbd bg-transparent text-base text-inherit">Mellomrom</kbd>
            </button>
          ) : (
            <button
              type="button"
              onClick={startRound}
              disabled={!canStart}
              className="btn w-full shrink-0 text-2xl btn-xl btn-primary"
            >
              <RotateCcw className="size-7" aria-hidden="true" />
              Ny runde
            </button>
          )}
        </div>
      )}
    </ModulePage>
  );
}

export default BombGame;
