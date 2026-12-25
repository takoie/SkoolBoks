import { useEffect, useRef, useState } from "react";
import { Flame, Play, RotateCcw, Settings, Trophy } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import {
  TIMER_OPTIONS,
  TABLE_PRESETS,
  CUSTOM_TABLE_OPTIONS,
  generateQuestion,
  milestoneMessage,
} from "../../lib/gangemester";

const TICK_MS = 50;

function activeTables(gangemester) {
  if (gangemester.mode === "small") return TABLE_PRESETS.small.tables;
  if (gangemester.mode === "large") return TABLE_PRESETS.large.tables;
  return gangemester.customTables;
}

function GangemesterArena() {
  const presenting = usePresenting();
  const gangemester = useAppStore((s) => s.gangemester);
  const setGangemesterSettings = useAppStore((s) => s.setGangemesterSettings);
  const setGangemesterHighScore = useAppStore((s) => s.setGangemesterHighScore);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [phase, setPhase] = useState("config"); // config | playing | gameover
  const [question, setQuestion] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(gangemester.timerSeconds);
  const [feedback, setFeedback] = useState(null); // null | "correct"
  const [milestone, setMilestone] = useState(null);
  const [newHighScore, setNewHighScore] = useState(false);

  const inputRef = useRef(null);
  const deadlineRef = useRef(0);

  useEffect(() => {
    if (phase !== "playing") return;
    if (timeLeft <= 0) {
      endRound();
      return;
    }
    // Measured against the clock: counting ticks runs slow on a busy machine.
    const id = setTimeout(
      () => setTimeLeft(Math.max(0, (deadlineRef.current - Date.now()) / 1000)),
      TICK_MS
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft]);

  useEffect(() => {
    if (phase === "playing") inputRef.current?.focus();
  }, [phase, question]);

  useEffect(() => {
    if (!milestone) return;
    const id = setTimeout(() => setMilestone(null), 1800);
    return () => clearTimeout(id);
  }, [milestone]);

  function nextQuestion(previous = null) {
    setQuestion(generateQuestion(activeTables(gangemester), previous));
    deadlineRef.current = Date.now() + gangemester.timerSeconds * 1000;
    setTimeLeft(gangemester.timerSeconds);
    setInputValue("");
  }

  function startGame() {
    if (activeTables(gangemester).length === 0) return;
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setNewHighScore(false);
    setFeedback(null);
    setMilestone(null);
    nextQuestion();
    setPhase("playing");
  }

  function endRound() {
    setPhase("gameover");
    setFeedback(null);
    if (score > gangemester.highScore) {
      setNewHighScore(true);
      setGangemesterHighScore(score);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!question || inputValue.trim() === "") return;
    const guess = Number(inputValue);

    if (guess === question.answer) {
      playSound("tick", soundEnabled);
      const nextScore = score + 1;
      const nextStreak = streak + 1;
      setScore(nextScore);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setFeedback("correct");
      setTimeout(() => setFeedback(null), 250);

      const msg = milestoneMessage(nextStreak);
      if (msg) {
        setMilestone(msg);
        playSound("tada", soundEnabled);
      }

      nextQuestion(question);
    } else {
      playSound("ding", soundEnabled);
      endRound();
    }
  }

  const pct = question ? Math.max(0, (timeLeft / gangemester.timerSeconds) * 100) : 0;
  const urgent = phase === "playing" && timeLeft <= Math.min(2, gangemester.timerSeconds * 0.3);

  return (
    <ModulePage
      title="Gangemester"
      width="full"
      fill={phase !== "config"}
      hideHeader={presenting}
      actions={
        phase === "playing" && (
          <button type="button" onClick={endRound} className="btn">
            Avslutt runden
          </button>
        )
      }
    >
      {phase === "config" && (
        <ConfigScreen
          gangemester={gangemester}
          setGangemesterSettings={setGangemesterSettings}
          onStart={startGame}
        />
      )}

      {phase === "playing" && question && (
        <div
          className={`relative flex min-h-0 flex-1 flex-col items-center gap-[2cqh] rounded-box border-2 bg-base-100 p-[min(2cqw,3cqh)] shadow-clay transition-colors duration-200 ${
            feedback === "correct" ? "border-success" : "border-base-300"
          }`}
        >
          <div className="flex w-full items-center justify-between font-heading text-[max(1.25rem,min(3cqw,5cqh))] font-bold text-ink">
            <span>{score} riktige</span>
            <span
              key={streak}
              className={`flex items-center gap-1 ${
                streak > 0 ? "animate-pop-in text-accent-gold-ink" : "text-ink-muted"
              }`}
              aria-label={`${streak} på rad`}
            >
              <Flame className="size-[1.1em]" aria-hidden="true" />
              {streak}
            </span>
          </div>

          <div className="h-[max(0.75rem,2.5cqh)] w-full shrink-0 overflow-hidden rounded-full bg-base-300">
            <div
              className={`h-full rounded-full ${urgent ? "bg-error" : "bg-primary"}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <p className="my-auto font-heading text-[min(19cqw,42cqh)] leading-none font-extrabold whitespace-nowrap text-ink tabular-nums">
            {question.a} × {question.b}
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex h-[max(4rem,min(15cqh,16cqw))] w-full max-w-[90cqh] shrink-0 gap-3"
          >
            <input
              ref={inputRef}
              type="number"
              inputMode="numeric"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoComplete="off"
              aria-label="Skriv inn svaret"
              className="input h-full min-w-0 flex-1 text-center font-heading text-[max(2rem,min(8cqw,9cqh))] font-bold [&::-webkit-inner-spin-button]:hidden"
            />
            <button type="submit" className="btn h-full px-8 text-3xl btn-primary">
              Svar
            </button>
          </form>

          {milestone && (
            <div
              role="status"
              aria-live="polite"
              className="absolute top-[18%] animate-pop-in rounded-box bg-accent-gold px-6 py-3 font-heading text-3xl font-bold text-accent-ink shadow-clay"
            >
              {milestone}
            </div>
          )}
        </div>
      )}

      {phase === "gameover" && (
        <div className="m-auto flex animate-modal-in flex-col items-center gap-[2cqh] text-center">
          <h2 className="text-[max(1.5rem,min(4cqw,6cqh))] font-bold text-ink">Runden er over</h2>
          <p className="font-heading text-[min(30cqw,38cqh)] leading-none font-extrabold text-primary">
            {score}
          </p>
          <p className="text-2xl text-ink">riktige svar. Lengste rekke: {bestStreak}</p>
          {question && (
            <p className="text-2xl text-ink">
              Siste oppgave:{" "}
              <strong>
                {question.a} × {question.b} = {question.answer}
              </strong>
            </p>
          )}
          {newHighScore ? (
            <p className="flex items-center gap-2 rounded-box bg-accent-gold px-5 py-2 font-heading text-2xl font-bold text-accent-ink">
              <Trophy className="size-7" aria-hidden="true" />
              Ny rekord!
            </p>
          ) : (
            gangemester.highScore > 0 && (
              <p className="text-xl text-ink-muted">Rekord: {gangemester.highScore}</p>
            )
          )}
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startGame} className="btn btn-lg btn-primary">
              <RotateCcw className="size-6" aria-hidden="true" />
              Spill igjen
            </button>
            <button
              type="button"
              onClick={() => setPhase("config")}
              className="btn btn-lg stage:hidden"
            >
              <Settings className="size-6" aria-hidden="true" />
              Endre innstillinger
            </button>
          </div>
        </div>
      )}
    </ModulePage>
  );
}

function ConfigScreen({ gangemester, setGangemesterSettings, onStart }) {
  const tables = activeTables(gangemester);
  const canStart = tables.length > 0;

  function toggleCustomTable(n) {
    const has = gangemester.customTables.includes(n);
    const next = has
      ? gangemester.customTables.filter((t) => t !== n)
      : [...gangemester.customTables, n].sort((a, b) => a - b);
    setGangemesterSettings({ customTables: next });
  }

  return (
    <div className="m-auto flex w-full max-w-4xl flex-col gap-6 rounded-box border border-base-300 bg-base-100 p-6 shadow-clay">
      <fieldset>
        <legend className="mb-2 font-heading text-xl font-bold text-ink">
          Hva vil du øve på?
        </legend>
        <div className="grid gap-2 @min-[48rem]:grid-cols-3">
          {[
            { id: "small", label: TABLE_PRESETS.small.label },
            { id: "large", label: TABLE_PRESETS.large.label },
            { id: "custom", label: "Velg gangetabeller selv" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setGangemesterSettings({ mode: opt.id })}
              aria-pressed={gangemester.mode === opt.id}
              className={`btn h-auto min-h-20 py-3 text-lg text-balance ${
                gangemester.mode === opt.id ? "btn-secondary" : ""
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      {gangemester.mode === "custom" && (
        <fieldset>
          <legend className="mb-2 font-heading text-xl font-bold text-ink">Gangetabeller</legend>
          <div className="flex flex-wrap gap-2">
            {CUSTOM_TABLE_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => toggleCustomTable(n)}
                aria-pressed={gangemester.customTables.includes(n)}
                aria-label={`${n}-gangen`}
                className={`btn btn-square text-lg ${
                  gangemester.customTables.includes(n) ? "btn-secondary" : ""
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 font-heading text-xl font-bold text-ink">
          Tid per oppgave
        </legend>
        <div className="flex gap-2">
          {TIMER_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setGangemesterSettings({ timerSeconds: s })}
              aria-pressed={gangemester.timerSeconds === s}
              className={`btn px-6 text-lg ${gangemester.timerSeconds === s ? "btn-secondary" : ""}`}
            >
              {s} sekunder
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={onStart}
        disabled={!canStart}
        className="btn text-2xl btn-xl btn-primary"
      >
        <Play className="size-7" aria-hidden="true" />
        Start spillet
      </button>
      {!canStart && (
        <p className="text-center text-lg text-ink">Velg minst én gangetabell for å starte.</p>
      )}
    </div>
  );
}

export default GangemesterArena;
