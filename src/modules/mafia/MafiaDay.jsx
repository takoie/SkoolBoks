import { useEffect, useState } from "react";
import {
  ArrowRight,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
  Skull,
  Sun,
  Vote,
} from "lucide-react";
import { ROLE_DETAILS } from "../../lib/mafia";
import { playSound } from "../../lib/sound";
import { useAppStore } from "../../store/useAppStore";
import PlayerGrid from "./PlayerGrid";

const DEFENSE_SECONDS = 30;
const VOTE_SECONDS = 3;

const STEPS = [
  { id: "reveal", label: "Nattens resultat" },
  { id: "discussion", label: "Diskusjon" },
  { id: "nomination", label: "Nominasjon" },
  { id: "defense", label: "Forsvar" },
  { id: "countdown", label: "Avstemning" },
  { id: "elimination", label: "Hvem røk ut?" },
];

const HERO_TEXT = "text-[max(1.75rem,min(4.6cqw,8.5cqh))] leading-tight font-extrabold";

function useCountdown(seconds, soundEnabled) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setTimeout(() => {
      const next = left - 1;
      setLeft(next);
      if (next <= 0) {
        setRunning(false);
        playSound("ding", soundEnabled);
      } else if (next <= 5) {
        playSound("tick", soundEnabled);
      }
    }, 1000);
    return () => clearTimeout(id);
  }, [running, left, soundEnabled]);

  function reset() {
    setRunning(false);
    setLeft(seconds);
  }

  return { left, running, setRunning, reset };
}

function formatTime(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function MafiaDay({
  players,
  nightResult,
  discussionMinutes = 3,
  revealRoleOnDeath = true,
  onEliminatePlayer,
  onProceedNoElimination,
}) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [step, setStep] = useState("reveal");
  const discussion = useCountdown(discussionMinutes * 60, soundEnabled);
  const defense = useCountdown(DEFENSE_SECONDS, soundEnabled);
  const vote = useCountdown(VOTE_SECONDS, soundEnabled);

  const [nominatedPlayerIds, setNominatedPlayerIds] = useState([]);
  const [defenseIndex, setDefenseIndex] = useState(0);
  const [selectedEliminationId, setSelectedEliminationId] = useState(null);

  const livingPlayers = players.filter((p) => p.alive);

  useEffect(() => {
    playSound("dayGong", soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clocks belong to one step. A forgotten one must not ring in the next.
  function goToStep(nextStep) {
    discussion.setRunning(false);
    defense.reset();
    vote.reset();
    setDefenseIndex(0);
    setStep(nextStep);
  }

  function toggleNomination(id) {
    setNominatedPlayerIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  }

  function handleNextDefense() {
    if (defenseIndex + 1 < nominatedPlayerIds.length) {
      defense.reset();
      setDefenseIndex(defenseIndex + 1);
    } else {
      goToStep("countdown");
    }
  }

  function handleStartVote() {
    vote.reset();
    vote.setRunning(true);
    playSound("tick", soundEnabled);
  }

  function handleConfirmElimination() {
    if (selectedEliminationId === "none") {
      onProceedNoElimination();
    } else if (selectedEliminationId) {
      onEliminatePlayer(selectedEliminationId);
    }
  }

  const killedPlayer = nightResult?.killedPlayer;
  const isSavedByDoctor = nightResult?.isSavedByDoctor;
  const currentDefensePlayer = players.find((p) => p.id === nominatedPlayerIds[defenseIndex]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="tabs-box tabs w-fit shrink-0 flex-nowrap self-center overflow-x-auto bg-base-300 stage:hidden">
        {STEPS.map((tab, i) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => goToStep(tab.id)}
            aria-current={step === tab.id ? "step" : undefined}
            className={`tab h-11 text-base font-semibold whitespace-nowrap ${
              step === tab.id ? "tab-active" : "text-ink"
            }`}
          >
            {i + 1}. {tab.label}
          </button>
        ))}
      </div>

      <section
        key={step}
        className="flex min-h-0 flex-1 animate-fade-in flex-col items-center justify-center gap-[2.5cqh] overflow-y-auto rounded-box border border-base-300 bg-base-100 p-6 text-center shadow-clay"
      >
        {step === "reveal" && (
          <>
            {isSavedByDoctor ? (
              <>
                <HeroIcon icon={HeartHandshake} className="bg-success text-success-content" />
                <h2 className={HERO_TEXT}>Legen reddet offeret i natt</h2>
                <p className="text-2xl text-ink">Noen ble angrepet, men ingen røk ut.</p>
              </>
            ) : killedPlayer ? (
              <>
                <HeroIcon icon={Skull} className="bg-error text-error-content" />
                <h2 className={HERO_TEXT}>
                  {killedPlayer.name} ble tatt av mafiaen i natt
                </h2>
                {revealRoleOnDeath && (
                  <p className="text-3xl text-ink">
                    Rollen var{" "}
                    <strong>{ROLE_DETAILS[killedPlayer.role]?.name.toLowerCase() ?? "ukjent"}</strong>
                  </p>
                )}
                <p className="text-2xl text-ink">
                  Er du ute, må du være helt stille og kan ikke diskutere.
                </p>
              </>
            ) : (
              <>
                <HeroIcon icon={Sun} className="bg-accent text-accent-content" />
                <h2 className={HERO_TEXT}>Ingenting skjedde i natt</h2>
              </>
            )}
            <NextButton onClick={() => goToStep("discussion")}>Start diskusjonen</NextButton>
          </>
        )}

        {step === "discussion" && (
          <>
            <h2 className={HERO_TEXT}>Hvem er mafia?</h2>
            <Clock countdown={discussion} text={formatTime(discussion.left)}>
              <NextButton onClick={() => goToStep("nomination")}>Gå til nominasjon</NextButton>
            </Clock>
          </>
        )}

        {step === "nomination" && (
          <>
            <h2 className="shrink-0 text-3xl font-bold">Hvem blir nominert?</h2>
            <div className="flex min-h-0 w-full flex-1 flex-col">
              <PlayerGrid
                players={livingPlayers}
                selectedIds={nominatedPlayerIds}
                onSelect={toggleNomination}
              />
            </div>
            <NextButton
              onClick={() => goToStep(nominatedPlayerIds.length > 0 ? "defense" : "countdown")}
            >
              {nominatedPlayerIds.length > 0
                ? `Start forsvar (${nominatedPlayerIds.length} nominert)`
                : "Gå rett til avstemning"}
            </NextButton>
          </>
        )}

        {step === "defense" &&
          (currentDefensePlayer ? (
            <>
              <div>
                <h2 className={HERO_TEXT}>{currentDefensePlayer.name} forsvarer seg</h2>
                <p className="text-xl text-ink-muted">
                  {defenseIndex + 1} av {nominatedPlayerIds.length} nominerte
                </p>
              </div>
              <Clock countdown={defense} text={defense.left}>
                <NextButton onClick={handleNextDefense}>
                  {defenseIndex + 1 < nominatedPlayerIds.length ? "Neste" : "Gå til avstemning"}
                </NextButton>
              </Clock>
            </>
          ) : (
            <>
              <h2 className={HERO_TEXT}>Ingen er nominert</h2>
              <NextButton onClick={() => goToStep("countdown")}>Gå til avstemning</NextButton>
            </>
          ))}

        {step === "countdown" && (
          <>
            <h2 className={vote.left === 0 ? "sr-only" : HERO_TEXT}>Alle peker samtidig</h2>
            <p
              role="status"
              className="font-heading text-[min(24cqw,40cqh)] leading-none font-extrabold text-primary tabular-nums"
            >
              {vote.left === 0 ? "Pek nå!" : vote.running ? vote.left : "3-2-1"}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleStartVote}
                disabled={vote.running}
                className={`btn text-2xl btn-xl ${vote.left === 0 ? "" : "btn-primary"}`}
              >
                <Vote className="size-7" aria-hidden="true" />
                {vote.left === 0 ? "Tell ned på nytt" : "Tell ned"}
              </button>
              <button
                type="button"
                onClick={() => goToStep("elimination")}
                className={`btn text-2xl btn-xl ${vote.left === 0 ? "btn-primary" : ""}`}
              >
                Registrer resultatet
                <ArrowRight className="size-7" aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {step === "elimination" && (
          <>
            <h2 className="shrink-0 text-3xl font-bold">Hvem fikk flest stemmer?</h2>
            <div className="flex min-h-0 w-full flex-1 flex-col">
              <PlayerGrid
                players={[...livingPlayers, { id: "none", name: "Ingen røk ut" }]}
                selectedIds={[selectedEliminationId]}
                onSelect={setSelectedEliminationId}
              />
            </div>
            <button
              type="button"
              disabled={!selectedEliminationId}
              onClick={handleConfirmElimination}
              className="btn shrink-0 text-2xl btn-xl btn-primary"
            >
              Bekreft og avslutt dagen
              <ArrowRight className="size-7" aria-hidden="true" />
            </button>
          </>
        )}
      </section>
    </div>
  );
}

function HeroIcon({ icon: Icon, className }) {
  return (
    <span
      className={`grid size-[min(20cqw,18cqh)] shrink-0 animate-pop-in place-items-center rounded-box ${className}`}
    >
      <Icon className="size-3/5" aria-hidden="true" />
    </span>
  );
}

function NextButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="btn shrink-0 text-2xl btn-xl btn-primary">
      {children}
      <ArrowRight className="size-7" aria-hidden="true" />
    </button>
  );
}

function Clock({ countdown, text, children }) {
  const { left, running, setRunning, reset } = countdown;
  return (
    <div className="flex flex-col items-center gap-[2cqh]">
      <p
        className={`font-heading text-[min(28cqw,36cqh)] leading-none font-extrabold tabular-nums ${
          left <= 10 ? "text-accent-coral-ink" : "text-ink"
        }`}
      >
        {text}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning(!running)}
          disabled={left === 0}
          className="btn text-2xl btn-xl btn-secondary"
        >
          {running ? (
            <Pause className="size-6" aria-hidden="true" />
          ) : (
            <Play className="size-6" aria-hidden="true" />
          )}
          {running ? "Pause" : "Start klokka"}
        </button>
        <button type="button" onClick={reset} className="btn text-2xl btn-xl">
          <RotateCcw className="size-6" aria-hidden="true" />
          Nullstill
        </button>
        {children}
      </div>
    </div>
  );
}

export default MafiaDay;
