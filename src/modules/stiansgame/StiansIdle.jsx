import { useState, useEffect } from "react";
import { Flag, Undo2 } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { NORWEGIAN_ALPHABET } from "../../lib/stiansGame";

function ClampedNumberInput({ value, onCommit, className, ...inputProps }) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  return (
    <input
      type="number"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onCommit(draft)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className={className}
      {...inputProps}
    />
  );
}

export default function StiansIdle() {
  const usedLetters = useAppStore((s) => s.stiansGame.usedLetters);
  const currentLetter = useAppStore((s) => s.stiansGame.currentLetter);
  const pointsPerRound = useAppStore((s) => s.stiansGame.pointsPerRound);
  const bonusEnabled = useAppStore((s) => s.stiansGame.bonusEnabled);
  const bonusPoints = useAppStore((s) => s.stiansGame.bonusPoints);
  const timerSeconds = useAppStore((s) => s.stiansGame.timerSeconds);
  const roundMode = useAppStore((s) => s.stiansGame.roundMode);
  const canUndoMark = useAppStore((s) => !!s.stiansGameUndo);

  const drawStiansLetter = useAppStore((s) => s.drawStiansLetter);
  const setStiansManualLetter = useAppStore((s) => s.setStiansManualLetter);
  const setStiansPointsPerRound = useAppStore((s) => s.setStiansPointsPerRound);
  const setStiansBonusEnabled = useAppStore((s) => s.setStiansBonusEnabled);
  const setStiansBonusPoints = useAppStore((s) => s.setStiansBonusPoints);
  const setStiansTimerSeconds = useAppStore((s) => s.setStiansTimerSeconds);
  const setStiansRoundMode = useAppStore((s) => s.setStiansRoundMode);
  const startStiansWriting = useAppStore((s) => s.startStiansWriting);
  const endStiansGame = useAppStore((s) => s.endStiansGame);
  const hasPlayed = useAppStore((s) => Object.keys(s.stiansGame.scores).length > 0);
  const undoStiansMark = useAppStore((s) => s.undoStiansMark);

  const [manualDraft, setManualDraft] = useState("");

  function handleDraw() {
    drawStiansLetter();
    startStiansWriting();
  }

  function handleManualLetter() {
    const trimmed = manualDraft.trim();
    if (!trimmed || !NORWEGIAN_ALPHABET.includes(trimmed.toLocaleUpperCase("no")))
      return;
    setStiansManualLetter(trimmed);
    setManualDraft("");
    startStiansWriting();
  }

  return (
    <div className="flex min-h-0 flex-[2] flex-col gap-4 overflow-y-auto rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
      <div className="m-auto flex flex-col items-center gap-5 text-center">
        <p className="font-heading text-[min(12cqw,20cqh)] leading-none font-extrabold text-primary">
          {currentLetter ?? "?"}
        </p>
        <button type="button" onClick={handleDraw} className="btn text-2xl btn-xl btn-primary">
          Trekk bokstav
        </button>
        <form
          className="flex items-center gap-2 text-lg stage:hidden"
          onSubmit={(e) => {
            e.preventDefault();
            handleManualLetter();
          }}
        >
          <label htmlFor="stians-letter">Egen bokstav</label>
          <input
            id="stians-letter"
            type="password"
            autoComplete="off"
            maxLength={1}
            value={manualDraft}
            onChange={(e) => setManualDraft(e.target.value)}
            title="Skjult til du trykker Bruk"
            className="input w-14 text-center text-lg [&::-ms-reveal]:hidden"
          />
          <button type="submit" disabled={!manualDraft.trim()} className="btn">
            Bruk
          </button>
        </form>
        {canUndoMark && (
          <button type="button" onClick={undoStiansMark} className="btn btn-ghost">
            <Undo2 className="size-5" aria-hidden="true" />
            Angre siste vurdering
          </button>
        )}
        {hasPlayed && (
          <button type="button" onClick={endStiansGame} className="btn">
            <Flag className="size-5" aria-hidden="true" />
            Avslutt og kår vinner
          </button>
        )}
        <p className="text-lg text-ink-muted">
          Brukte bokstaver: {usedLetters.join(", ") || "ingen ennå"}
        </p>
      </div>

      <div className="flex flex-wrap items-end justify-center gap-x-6 gap-y-4 border-t border-base-300 pt-4 stage:hidden">
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Rundetype</span>
          <div className="tabs-box tabs w-fit flex-nowrap">
            {[
              { id: "timed", label: "På tid" },
              { id: "shout", label: "Kun rop" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setStiansRoundMode(option.id)}
                aria-pressed={roundMode === option.id}
                className={`tab h-11 text-base font-semibold ${
                  roundMode === option.id ? "tab-active" : "text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        {roundMode === "timed" && (
          <label className="flex flex-col gap-1 font-semibold">
            Sekunder
            <ClampedNumberInput
              min={5}
              max={600}
              value={timerSeconds}
              onCommit={setStiansTimerSeconds}
              className="input w-24 text-center text-lg"
            />
          </label>
        )}
        <label className="flex flex-col gap-1 font-semibold">
          Poeng per svar
          <ClampedNumberInput
            min={1}
            value={pointsPerRound}
            onCommit={setStiansPointsPerRound}
            className="input w-24 text-center text-lg"
          />
        </label>
        <label className="flex h-11 cursor-pointer items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={bonusEnabled}
            onChange={(e) => setStiansBonusEnabled(e.target.checked)}
            className="toggle toggle-primary"
          />
          Bonus til først ferdig
        </label>
        {bonusEnabled && (
          <label className="flex flex-col gap-1 font-semibold">
            Bonuspoeng
            <ClampedNumberInput
              min={1}
              value={bonusPoints}
              onCommit={setStiansBonusPoints}
              className="input w-24 text-center text-lg"
            />
          </label>
        )}
      </div>
    </div>
  );
}
