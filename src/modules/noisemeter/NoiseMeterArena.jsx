import { useEffect, useRef, useState } from "react";
import { ArrowRight, Flame, MicOff, Play, Plus, RotateCcw, Settings, Trophy, X } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import FitText from "../../components/ui/FitText";
import {
  ROUND_SECONDS,
  COUNTDOWN_STEPS,
  levelFromTimeDomainData,
  rankTeams,
} from "../../lib/noiseMeter";

function micErrorMessage(err) {
  if (err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError") {
    return "Mikrofontilgang ble avslått. Gi appen tilgang til mikrofonen i systeminnstillingene og prøv igjen.";
  }
  if (err?.name === "NotFoundError" || err?.name === "DevicesNotFoundError") {
    return "Fant ingen mikrofon på denne enheten.";
  }
  return "Klarte ikke å starte mikrofonen. Prøv igjen.";
}

const CARD = "rounded-box border border-base-300 bg-base-100 shadow-clay";

function NoiseMeterArena() {
  const noiseMeter = useAppStore((s) => s.noiseMeter);
  const addNoiseMeterTeam = useAppStore((s) => s.addNoiseMeterTeam);
  const removeNoiseMeterTeam = useAppStore((s) => s.removeNoiseMeterTeam);
  const setNoiseMeterScore = useAppStore((s) => s.setNoiseMeterScore);
  const resetNoiseMeterScores = useAppStore((s) => s.resetNoiseMeterScores);
  const resetNoiseMeterFull = useAppStore((s) => s.resetNoiseMeterFull);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const presenting = usePresenting();

  // setup | mic-error | ready | countdown | measuring | result | scoreboard
  const [phase, setPhase] = useState("setup");
  const [teamNameInput, setTeamNameInput] = useState("");
  const [micError, setMicError] = useState(null);
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);
  const [countdownStep, setCountdownStep] = useState(0);

  // Måle-tilstander
  const [liveMetrics, setLiveMetrics] = useState({ score: 0, db: 30, label: "Stille 🤫" });
  const [runningAvgDb, setRunningAvgDb] = useState(30);
  const [remainingSeconds, setRemainingSeconds] = useState(ROUND_SECONDS);
  const [lastResult, setLastResult] = useState({ avgDb: 0, peakDb: 0, avgScore: 0 });

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const dataArrayRef = useRef(null);
  const rafIdRef = useRef(null);
  // Bumped when a microphone request is no longer wanted, so a late answer
  // does not leave the microphone on.
  const micRequestRef = useRef(0);

  const sumDbRef = useRef(0);
  const sumScoreRef = useRef(0);
  const countRef = useRef(0);
  const peakDbRef = useRef(0);

  const teams = noiseMeter.teams;
  const currentTeam = teams[currentTeamIndex] ?? null;

  function teardownAudio() {
    micRequestRef.current += 1;
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close();
    }
    audioCtxRef.current = null;
    analyserRef.current = null;
  }

  useEffect(() => teardownAudio, []);

  async function startCompetition() {
    teardownAudio();
    const request = micRequestRef.current;
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== micRequestRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.fftSize);

      setCurrentTeamIndex(0);
      setPhase("ready");
    } catch (err) {
      if (request !== micRequestRef.current) return;
      setMicError(micErrorMessage(err));
      setPhase("mic-error");
    }
  }

  function beginCountdown() {
    setCountdownStep(0);
    setPhase("countdown");
  }

  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdownStep >= COUNTDOWN_STEPS.length) {
      beginMeasuring();
      return;
    }
    playSound("tick", soundEnabled);
    const id = setTimeout(
      () => setCountdownStep((n) => n + 1),
      COUNTDOWN_STEPS[countdownStep].durationMs
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, countdownStep]);

  function beginMeasuring() {
    sumDbRef.current = 0;
    sumScoreRef.current = 0;
    countRef.current = 0;
    peakDbRef.current = 0;
    setLiveMetrics({ score: 0, db: 30, label: "Stille 🤫" });
    setRunningAvgDb(30);
    setRemainingSeconds(ROUND_SECONDS);
    setPhase("measuring");

    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;
    const startedAt = performance.now();

    function tick(now) {
      if (!analyser || !dataArray) return;
      analyser.getByteTimeDomainData(dataArray);
      const metrics = levelFromTimeDomainData(dataArray);

      sumDbRef.current += metrics.db;
      sumScoreRef.current += metrics.score;
      countRef.current += 1;
      if (metrics.db > peakDbRef.current) {
        peakDbRef.current = metrics.db;
      }

      const elapsedMs = now - startedAt;
      const totalMs = ROUND_SECONDS * 1000;
      const secondsLeft = Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
      setRemainingSeconds(secondsLeft);

      const currentAvgDb = Math.round(sumDbRef.current / countRef.current);
      setRunningAvgDb(currentAvgDb);
      setLiveMetrics(metrics);

      if (elapsedMs < totalMs) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        finishMeasuring();
      }
    }
    rafIdRef.current = requestAnimationFrame(tick);
  }

  function finishMeasuring() {
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = null;

    const count = countRef.current || 1;
    const avgDb = Math.round(sumDbRef.current / count);
    const avgScore = Math.round(sumScoreRef.current / count);
    const peakDb = peakDbRef.current || avgDb;

    const result = { avgDb, peakDb, avgScore };
    setNoiseMeterScore(currentTeam.id, result);
    setLastResult(result);
    playSound("tada", soundEnabled);
    setPhase("result");
  }

  function goToNextTeam() {
    const nextIndex = currentTeamIndex + 1;
    if (nextIndex < teams.length) {
      setCurrentTeamIndex(nextIndex);
      setPhase("ready");
    } else {
      setPhase("scoreboard");
    }
  }

  function playAgain() {
    resetNoiseMeterScores();
    setCurrentTeamIndex(0);
    setPhase("ready");
  }

  function backToSetup() {
    teardownAudio();
    setPhase("setup");
  }

  function newSetup() {
    teardownAudio();
    resetNoiseMeterFull();
    setPhase("setup");
  }

  function handleAddTeam(e) {
    e.preventDefault();
    addNoiseMeterTeam(teamNameInput);
    setTeamNameInput("");
  }

  const ranked = phase === "scoreboard" ? rankTeams(teams, noiseMeter.scores) : [];

  const inRound = ["ready", "countdown", "measuring", "result"].includes(phase);

  return (
    <ModulePage
      title="Støymeter"
      width={phase === "setup" ? "narrow" : "full"}
      fill={phase !== "setup"}
      hideHeader={presenting}
      actions={
        inRound && (
          <button type="button" onClick={backToSetup} className="btn">
            <X className="size-5" aria-hidden="true" />
            Avbryt konkurranse
          </button>
        )
      }
    >
      {phase === "setup" && (
        <SetupScreen
          teams={teams}
          teamNameInput={teamNameInput}
          setTeamNameInput={setTeamNameInput}
          onAddTeam={handleAddTeam}
          onRemoveTeam={removeNoiseMeterTeam}
          onStart={startCompetition}
        />
      )}

      {phase === "mic-error" && (
        <div className={`m-auto flex max-w-2xl flex-col items-center gap-5 p-8 text-center ${CARD}`}>
          <MicOff className="size-14 text-error" aria-hidden="true" />
          <p className="text-xl">{micError}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setPhase("setup")} className="btn btn-lg">
              Tilbake til lagene
            </button>
            <button type="button" onClick={startCompetition} className="btn btn-lg btn-primary">
              Prøv igjen
            </button>
          </div>
        </div>
      )}

      {phase === "ready" && currentTeam && (
        <div className={`flex min-h-0 flex-1 flex-col items-center gap-5 p-6 ${CARD}`}>
          <p className="shrink-0 text-2xl text-ink-muted">
            Lag {currentTeamIndex + 1} av {teams.length}
          </p>
          <div className="min-h-0 w-full flex-1 text-primary">
            <FitText maxRatio={0.6}>{currentTeam.name}</FitText>
          </div>
          <button
            type="button"
            onClick={beginCountdown}
            className="btn min-w-60 shrink-0 text-2xl btn-xl btn-primary"
          >
            <Play className="size-7" aria-hidden="true" />
            Start
          </button>
        </div>
      )}

      {phase === "countdown" && currentTeam && (
        <div className={`flex min-h-0 flex-1 flex-col items-center gap-5 p-6 ${CARD}`}>
          <p className="shrink-0 font-heading text-3xl font-bold">{currentTeam.name}</p>
          <div
            className={`min-h-0 w-full flex-1 ${
              countdownStep === COUNTDOWN_STEPS.length - 1 ? "text-accent-coral-ink" : "text-primary"
            }`}
          >
            <FitText key={countdownStep} maxRatio={0.9} className="animate-pop-in">
              {COUNTDOWN_STEPS[countdownStep]?.label}
            </FitText>
          </div>
        </div>
      )}

      {phase === "measuring" && currentTeam && (
        <div className={`flex min-h-0 flex-1 flex-col gap-5 p-6 ${CARD}`}>
          <div className="flex shrink-0 items-center justify-between gap-4">
            <p className="min-w-0 truncate font-heading text-4xl font-bold">{currentTeam.name}</p>
            <p className="shrink-0 rounded-box bg-accent-coral px-5 py-2 font-heading text-4xl font-bold text-accent-ink tabular-nums">
              {remainingSeconds} s
            </p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden [container-type:size]">
            <p className="font-heading text-[min(28cqw,72cqh)] leading-none font-extrabold text-primary tabular-nums">
              {liveMetrics.db}
              <span className="ml-[0.15em] text-[0.4em]">dB</span>
            </p>
            <p className="text-[min(4cqw,10cqh)] font-semibold">{liveMetrics.label}</p>
          </div>
          {/* The colours span the whole track; the cover hides what is not reached. */}
          <div className="relative h-20 shrink-0 overflow-hidden rounded-box bg-linear-to-r from-accent-lime via-accent-gold to-error">
            <div
              className="absolute inset-y-0 right-0 bg-base-300 transition-[width] duration-75 ease-out"
              style={{ width: `${100 - liveMetrics.score}%` }}
            />
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-x-12 gap-y-2 text-2xl">
            <p>
              Snitt hittil <strong className="tabular-nums">{runningAvgDb} dB</strong>
            </p>
            <p className="flex items-center gap-2">
              <Flame className="size-6 text-accent-coral-ink" aria-hidden="true" />
              Høyeste{" "}
              <strong className="tabular-nums">{peakDbRef.current || liveMetrics.db} dB</strong>
            </p>
          </div>
        </div>
      )}

      {phase === "result" && currentTeam && (
        <div className={`flex min-h-0 flex-1 flex-col items-center gap-5 p-6 text-center ${CARD}`}>
          <p className="shrink-0 font-heading text-4xl font-bold">{currentTeam.name}</p>
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-hidden rounded-box bg-primary text-primary-content [container-type:size]">
            <p className="animate-pop-in font-heading text-[min(28cqw,70cqh)] leading-none font-extrabold tabular-nums">
              {lastResult.avgDb}
              <span className="ml-[0.15em] text-[0.4em]">dB</span>
            </p>
            <p className="text-[min(4cqw,10cqh)] font-semibold">i snitt</p>
          </div>
          <p className="shrink-0 text-2xl">
            Høyeste måling <strong>{lastResult.peakDb} dB</strong>
          </p>
          <button
            type="button"
            onClick={goToNextTeam}
            className="btn min-w-60 shrink-0 text-2xl btn-xl btn-primary"
          >
            {currentTeamIndex + 1 < teams.length ? (
              <>
                Neste lag
                <ArrowRight className="size-7" aria-hidden="true" />
              </>
            ) : (
              <>
                <Trophy className="size-7" aria-hidden="true" />
                Se resultatene
              </>
            )}
          </button>
        </div>
      )}

      {phase === "scoreboard" && (
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          <div className={`flex min-h-0 flex-1 flex-col gap-4 p-6 ${CARD}`}>
            <div className="shrink-0">
              <h2 className="font-heading text-3xl font-bold">Resultater</h2>
              <p className="text-lg text-ink-muted">Høyest snitt over {ROUND_SECONDS} sekunder vinner.</p>
            </div>
            <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
              {ranked.map((team) => (
                <li
                  key={team.id}
                  className={`flex max-h-40 min-h-20 flex-1 items-center gap-5 rounded-box px-5 font-heading text-3xl font-bold ${
                    team.rank === 1 ? "bg-accent-gold text-accent-ink" : "bg-base-200"
                  }`}
                >
                  <span className="w-10 shrink-0 tabular-nums">{team.rank}.</span>
                  <span className="min-w-0 flex-1 truncate">{team.name}</span>
                  {team.rank === 1 && <Trophy className="size-9 shrink-0" aria-hidden="true" />}
                  <span className="shrink-0 text-right">
                    <span className="block tabular-nums">{team.avgDb} dB</span>
                    <span className="block font-body text-lg font-normal">
                      Høyeste {team.peakDb} dB
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-3">
            <button type="button" onClick={newSetup} className="btn btn-xl">
              <Settings className="size-6" aria-hidden="true" />
              Nye lag
            </button>
            <button type="button" onClick={playAgain} className="btn btn-xl btn-primary">
              <RotateCcw className="size-6" aria-hidden="true" />
              Spill igjen
            </button>
          </div>
        </div>
      )}
    </ModulePage>
  );
}

function SetupScreen({ teams, teamNameInput, setTeamNameInput, onAddTeam, onRemoveTeam, onStart }) {
  const canStart = teams.length >= 2;

  return (
    <div className={`flex flex-col gap-6 p-6 ${CARD}`}>
      <p className="text-lg">
        Lagene bråker etter tur i {ROUND_SECONDS} sekunder. Laget med høyest snitt vinner.
      </p>
      <form onSubmit={onAddTeam} className="flex gap-2">
        <input
          type="text"
          value={teamNameInput}
          onChange={(e) => setTeamNameInput(e.target.value)}
          placeholder="Navn på lag"
          autoComplete="off"
          aria-label="Navn på lag"
          className="input min-w-0 flex-1 input-lg"
        />
        <button type="submit" disabled={!teamNameInput.trim()} className="btn btn-lg">
          <Plus className="size-5" aria-hidden="true" />
          Legg til
        </button>
      </form>

      {teams.length > 0 && (
        <ul className="grid gap-2 @min-[50rem]:grid-cols-2">
          {teams.map((team) => (
            <li
              key={team.id}
              className="flex items-center justify-between gap-2 rounded-field bg-base-200 py-1 pr-1 pl-4 text-lg"
            >
              <span className="min-w-0 truncate">{team.name}</span>
              <button
                type="button"
                onClick={() => onRemoveTeam(team.id)}
                aria-label={`Fjern ${team.name}`}
                className="btn btn-square btn-ghost hover:text-error"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={onStart}
        disabled={!canStart}
        className="btn text-2xl btn-xl btn-primary"
      >
        <Play className="size-7" aria-hidden="true" />
        Start konkurranse
      </button>
      {!canStart && (
        <p className="text-center text-lg text-ink-muted">Legg til minst to lag for å starte.</p>
      )}
    </div>
  );
}

export default NoiseMeterArena;
