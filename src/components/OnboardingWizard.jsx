import { useEffect, useRef, useState } from "react";
import { GraduationCap, Grid3x3, Maximize, Share2, Users } from "lucide-react";
import Modal from "./ui/Modal";
import { useAppStore } from "../store/useAppStore";

const STEPS = [
  {
    title: "Velkommen til SkoolBoks",
    icon: GraduationCap,
    text: [
      "Her finner du spill, elevtrekking, timere og ferdige opplegg til undervisningen.",
      "Omvisningen tar under et minutt.",
    ],
  },
  {
    title: "Legg inn klassene dine",
    icon: Users,
    text: [
      "Trykk på «Navnelister» øverst for å lage en klasse og lime inn navn.",
      "Velg klassen i menyen til høyre i linjen øverst. Modulene bruker navnene fra klassen du har valgt.",
    ],
  },
  {
    title: "Finn og ordne modulene",
    icon: Grid3x3,
    text: [
      "Søk etter en modul på dashbordet, eller åpne en av skuffene.",
      "Trykk på «Tilpass» for å flytte moduler, lage egne skuffer og skjule det du ikke bruker.",
    ],
  },
  {
    title: "Vis på tavlen",
    icon: Maximize,
    text: [
      "Trykk F11 for fullskjerm uten menyer. Trykk Esc for å gå tilbake.",
      "Lyd og lyst eller mørkt tema skrur du på og av øverst til høyre.",
    ],
  },
  {
    title: "Del med kolleger",
    icon: Share2,
    text: [
      "I flere av modulene kan du lage en delingskode av et opplegg. Kollegaen limer den inn med «Importer».",
      "Du finner omvisningen igjen under spørsmålstegnet øverst, og innstillinger under i-en ved siden av.",
    ],
  },
];

export default function OnboardingWizard({ onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const setHasSeenOnboarding = useAppStore((s) => s.setHasSeenOnboarding);
  const nextRef = useRef(null);

  const step = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;

  useEffect(() => {
    nextRef.current?.focus();
    function handleKeyDown(e) {
      if (e.key === "ArrowRight") setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
      if (e.key === "ArrowLeft") setStepIndex((i) => Math.max(0, i - 1));
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleComplete() {
    setHasSeenOnboarding(true);
    onClose();
  }

  return (
    <Modal
      title={step.title}
      icon={step.icon}
      onClose={handleComplete}
      actions={
        <>
          <span className="mr-auto self-center text-ink-muted">
            {stepIndex + 1} av {STEPS.length}
          </span>
          {stepIndex > 0 && (
            <button type="button" onClick={() => setStepIndex(stepIndex - 1)} className="btn">
              Forrige
            </button>
          )}
          <button
            ref={nextRef}
            type="button"
            onClick={isLastStep ? handleComplete : () => setStepIndex(stepIndex + 1)}
            className="btn btn-primary"
          >
            {isLastStep ? "Kom i gang" : "Neste"}
          </button>
        </>
      }
    >
      <div className="min-h-36 space-y-3 text-lg">
        {step.text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </Modal>
  );
}
