import { useState, useEffect } from "react";
import { ArrowRight, Eye, EyeOff, Moon, Search, Shield, VenetianMask } from "lucide-react";
import { ROLES } from "../../lib/mafia";
import { playSound } from "../../lib/sound";
import { useAppStore } from "../../store/useAppStore";
import PlayerGrid from "./PlayerGrid";

function MafiaNight({
  players,
  roundNumber,
  isNightOneRegistration = false,
  roleDistribution,
  onCompleteNight,
  onRegisterRoles,
}) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  // If night 1 registration is active, we start in 'reg-sleep' | 'reg-mafia' | 'reg-doctor' | 'reg-detective'
  const [step, setStep] = useState(() => (isNightOneRegistration ? "reg-sleep" : "sleep"));

  // Registration state for Natt 1 (Admin picking who opened eyes)
  const [registeredMafiaIds, setRegisteredMafiaIds] = useState([]);
  const [registeredDoctorId, setRegisteredDoctorId] = useState(null);
  const [registeredDetectiveId, setRegisteredDetectiveId] = useState(null);

  // Normal Night selections
  const [mafiaTargetId, setMafiaTargetId] = useState(null);
  const [doctorTargetId, setDoctorTargetId] = useState(null);
  const [detectiveTargetId, setDetectiveTargetId] = useState(null);

  // Projector-safe detective result
  const [isDetectiveResultRevealed, setIsDetectiveResultRevealed] = useState(false);

  useEffect(() => {
    playSound("nightChime", soundEnabled);
  }, []);

  const livingPlayers = players.filter((p) => p.alive);

  // Registered or active special roles
  const livingDoctor = players.find((p) => p.alive && p.role === ROLES.DOCTOR);
  const livingDetective = players.find((p) => p.alive && p.role === ROLES.DETECTIVE);

  function toggleRegisteredMafia(id) {
    setRegisteredMafiaIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  }

  function handleCompleteRegistration() {
    // Update all player roles: selected Mafia, Doctor, Detective, rest are Civilians
    const updatedPlayers = players.map((p) => {
      let assignedRole = ROLES.CIVILIAN;
      if (registeredMafiaIds.includes(p.id)) assignedRole = ROLES.MAFIA;
      else if (p.id === registeredDoctorId) assignedRole = ROLES.DOCTOR;
      else if (p.id === registeredDetectiveId) assignedRole = ROLES.DETECTIVE;

      return { ...p, role: assignedRole };
    });

    onRegisterRoles(updatedPlayers);
    setStep("mafia");
  }

  function handleNextStep() {
    setIsDetectiveResultRevealed(false);

    // Registration steps
    if (step === "reg-sleep") {
      setStep("reg-mafia");
    } else if (step === "reg-mafia") {
      if (roleDistribution?.doctor > 0) {
        setStep("reg-doctor");
      } else if (roleDistribution?.detective > 0) {
        setStep("reg-detective");
      } else {
        handleCompleteRegistration();
      }
    } else if (step === "reg-doctor") {
      if (roleDistribution?.detective > 0) {
        setStep("reg-detective");
      } else {
        handleCompleteRegistration();
      }
    } else if (step === "reg-detective") {
      handleCompleteRegistration();
    }
    // Standard night steps
    else if (step === "sleep") {
      setStep("mafia");
    } else if (step === "mafia") {
      if (!mafiaTargetId) return;
      if (livingDoctor) {
        setStep("doctor");
      } else if (livingDetective) {
        setStep("detective");
      } else {
        setStep("ready");
      }
    } else if (step === "doctor") {
      if (livingDetective) {
        setStep("detective");
      } else {
        setStep("ready");
      }
    } else if (step === "detective") {
      setStep("ready");
    }
  }

  function handleFinishNight() {
    onCompleteNight({
      mafiaTargetId,
      doctorTargetId: livingDoctor ? doctorTargetId : null,
      detectiveTargetId: livingDetective ? detectiveTargetId : null,
    });
  }

  if (step === "reg-sleep" || step === "sleep") {
    return (
      <NightMessage
        icon={EyeOff}
        title="«Byen går til ro. Alle lukker øynene og er helt stille.»"
        text={
          step === "reg-sleep"
            ? "Elevene har fått hvert sitt kort. Vent til alle har lukket øynene. Så åpner mafiaen, legen og detektiven øynene etter tur, og du registrerer dem her."
            : "Les teksten høyt. Vent til alle har lukket øynene og senket hodet."
        }
        buttonLabel={step === "reg-sleep" ? "Registrer mafiaen" : "Start mafiaens tur"}
        onNext={handleNextStep}
      />
    );
  }

  if (step === "ready") {
    return (
      <NightMessage
        icon={Moon}
        title="Natten er over"
        text="Alt er registrert. Be alle åpne øynene når du går videre."
        buttonLabel={`Start dag ${roundNumber}`}
        onNext={handleFinishNight}
      />
    );
  }

  const mafiaCount = roleDistribution?.mafia ?? 2;
  const turn = {
    "reg-mafia": {
      icon: VenetianMask,
      title: "Hvem er mafia?",
      readFirst: "Mafiaen våkner. Åpne øynene og se hvem de andre er.",
      task: `Trykk på ${mafiaCount === 1 ? "eleven" : `de ${mafiaCount} elevene`} som åpner øynene.`,
      readLast: "Mafiaen lukker øynene og sover igjen.",
      selectedIds: registeredMafiaIds,
      onSelect: toggleRegisteredMafia,
      canContinue: registeredMafiaIds.length > 0,
    },
    "reg-doctor": {
      icon: Shield,
      title: "Hvem er lege?",
      readFirst: "Legen våkner. Åpne øynene.",
      task: "Trykk på eleven som åpner øynene.",
      readLast: "Legen lukker øynene og sover igjen.",
      selectedIds: [registeredDoctorId],
      onSelect: setRegisteredDoctorId,
    },
    "reg-detective": {
      icon: Search,
      title: "Hvem er detektiv?",
      readFirst: "Detektiven våkner. Åpne øynene.",
      task: "Trykk på eleven som åpner øynene.",
      readLast: "Detektiven lukker øynene og sover igjen.",
      selectedIds: [registeredDetectiveId],
      onSelect: setRegisteredDetectiveId,
      nextLabel: "Fullfør registreringen",
    },
    mafia: {
      icon: VenetianMask,
      title: "Mafiaens tur",
      readFirst: "Mafiaen våkner. Pek stille på den dere vil ta i natt.",
      task: "Trykk på den mafiaen peker på.",
      readLast: "Mafiaen lukker øynene og sover igjen.",
      selectedIds: [mafiaTargetId],
      onSelect: setMafiaTargetId,
      canContinue: Boolean(mafiaTargetId),
    },
    doctor: {
      icon: Shield,
      title: "Legens tur",
      readFirst: "Legen våkner. Pek på den du vil beskytte i natt.",
      task: "Trykk på den legen peker på.",
      readLast: "Legen lukker øynene og sover igjen.",
      selectedIds: [doctorTargetId],
      onSelect: setDoctorTargetId,
    },
    detective: {
      icon: Search,
      title: "Detektivens tur",
      readFirst: "Detektiven våkner. Pek på den du vil undersøke.",
      task: "Trykk på den detektiven peker på.",
      readLast: "Detektiven lukker øynene og sover igjen.",
      selectedIds: [detectiveTargetId],
      onSelect: (id) => {
        setDetectiveTargetId(id);
        setIsDetectiveResultRevealed(false);
      },
      nextLabel: "Fullfør natten",
    },
  }[step];

  const detectiveTarget =
    step === "detective" ? players.find((p) => p.id === detectiveTargetId) : null;

  return (
    <NightScene>
      <div className="flex shrink-0 items-start gap-4">
        <turn.icon className="mt-1 size-10 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h2 className="text-3xl font-bold">{turn.title}</h2>
          <p className="text-xl">Les høyt: «{turn.readFirst}»</p>
        </div>
      </div>

      <p className="shrink-0 text-lg text-white/85">{turn.task}</p>
      <PlayerGrid
        night
        players={livingPlayers}
        selectedIds={turn.selectedIds}
        onSelect={turn.onSelect}
      />

      {detectiveTarget && (
        <DetectiveResult
          player={detectiveTarget}
          isRevealed={isDetectiveResultRevealed}
          onToggle={() => setIsDetectiveResultRevealed((v) => !v)}
        />
      )}

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <p className="text-xl">Les høyt: «{turn.readLast}»</p>
        <button
          type="button"
          disabled={turn.canContinue === false}
          onClick={handleNextStep}
          className="btn btn-lg btn-accent disabled:bg-white/10 disabled:text-white/60"
        >
          {turn.nextLabel ?? "Neste"}
          <ArrowRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </NightScene>
  );
}

/** Dark in both themes. */
function NightScene({ className = "", children }) {
  return (
    <section
      className={`flex min-h-0 flex-1 animate-fade-in flex-col gap-4 rounded-box bg-neutral p-6 text-white shadow-clay ${className}`}
    >
      {children}
    </section>
  );
}

function NightMessage({ icon: Icon, title, text, buttonLabel, onNext }) {
  return (
    <NightScene className="items-center justify-center overflow-y-auto text-center">
      <Icon className="size-[min(18cqw,18cqh)] shrink-0 text-accent" aria-hidden="true" />
      <h2 className="max-w-[22ch] text-[max(1.75rem,min(4.6cqw,8.5cqh))] leading-tight font-extrabold text-balance">
        {title}
      </h2>
      <p className="max-w-[60ch] text-[max(1.125rem,min(1.6cqw,3cqh))] text-white/85 text-balance">
        {text}
      </p>
      <button type="button" onClick={onNext} className="btn mt-2 text-2xl btn-xl btn-accent">
        {buttonLabel}
        <ArrowRight className="size-7" aria-hidden="true" />
      </button>
    </NightScene>
  );
}

/** Kept small and hidden until asked for: it may be on the projector. */
function DetectiveResult({ player, isRevealed, onToggle }) {
  const isMafia = player.role === ROLES.MAFIA;
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-4">
      {isRevealed && (
        <p className="text-lg">
          {player.name}: <strong>{isMafia ? "mafia" : "ikke mafia"}</strong>.{" "}
          {isMafia ? "Nikk til detektiven." : "Rist på hodet til detektiven."}
        </p>
      )}
      <button
        type="button"
        onClick={onToggle}
        className="btn border-white/25 bg-white/10 text-white shadow-none hover:bg-white/20"
      >
        {isRevealed ? (
          <EyeOff className="size-5" aria-hidden="true" />
        ) : (
          <Eye className="size-5" aria-hidden="true" />
        )}
        {isRevealed ? "Skjul svaret" : "Vis svaret til detektiven"}
      </button>
    </div>
  );
}

export default MafiaNight;
