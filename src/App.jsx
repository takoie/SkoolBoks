import { lazy, Suspense, useEffect } from "react";
import { useAppStore } from "./store/useAppStore";
import AppShell from "./components/AppShell";
import UpdateChecker from "./components/UpdateChecker";
import Dashboard from "./modules/Dashboard";

// Loaded on first use, so startup does not wait for all 22 modules.
const SpinWheel = lazy(() => import("./modules/SpinWheel"));
const QuizArena = lazy(() => import("./modules/quiz/QuizArena"));
const Timer = lazy(() => import("./modules/Timer"));
const ClassList = lazy(() => import("./modules/ClassList"));
const NearestThousand = lazy(() => import("./modules/NearestThousand"));
const DiceRoller = lazy(() => import("./modules/DiceRoller"));
const StiansGame = lazy(() => import("./modules/StiansGame"));
const WheelArena = lazy(() => import("./modules/wheel/WheelArena"));
const GjetteArena = lazy(() => import("./modules/gjette/GjetteArena"));
const TofaktaArena = lazy(() => import("./modules/tofakta/TofaktaArena"));
const BombArena = lazy(() => import("./modules/bomb/BombArena"));
const HangmanArena = lazy(() => import("./modules/hangman/HangmanArena"));
const AdjektivfortellingArena = lazy(
  () => import("./modules/adjektivfortelling/AdjektivfortellingArena"),
);
const GangemesterArena = lazy(() => import("./modules/gangemester/GangemesterArena"));
const NoiseMeterArena = lazy(() => import("./modules/noisemeter/NoiseMeterArena"));
const MafiaArena = lazy(() => import("./modules/mafia/MafiaArena"));
const ByebyeArena = lazy(() => import("./modules/byebye/ByebyeArena"));
const OktplanArena = lazy(() => import("./modules/oktplan/OktplanArena"));
const UkasArena = lazy(() => import("./modules/ukas/UkasArena"));
const DilemmaArena = lazy(() => import("./modules/dilemma/DilemmaArena"));
const NotaterArena = lazy(() => import("./modules/notater/NotaterArena"));
const OrdskyTankekartArena = lazy(() => import("./modules/ordskytankekart/OrdskyTankekartArena"));

const MODULE_COMPONENTS = {
  dashboard: Dashboard,
  spinwheel: SpinWheel,
  quizarena: QuizArena,
  timer: Timer,
  classlist: ClassList,
  nearestthousand: NearestThousand,
  dice: DiceRoller,
  stiansgame: StiansGame,
  wheel: WheelArena,
  gjette: GjetteArena,
  tofakta: TofaktaArena,
  bomb: BombArena,
  hangman: HangmanArena,
  adjektivfortelling: AdjektivfortellingArena,
  gangemester: GangemesterArena,
  noisemeter: NoiseMeterArena,
  mafia: MafiaArena,
  byebye: ByebyeArena,
  oktplan: OktplanArena,
  ukas: UkasArena,
  dilemma: DilemmaArena,
  notater: NotaterArena,
  ordskytankekart: OrdskyTankekartArena,
};

function App() {
  const activeModule = useAppStore((s) => s.activeModule);
  const theme = useAppStore((s) => s.settings.theme);
  const ActiveComponent = MODULE_COMPONENTS[activeModule] ?? Dashboard;

  useEffect(() => {
    const isDark = theme !== "light";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.dataset.theme = isDark ? "skool-dark" : "skool-light";
  }, [theme]);

  return (
    <>
      <AppShell>
        <Suspense
          fallback={<span className="loading loading-lg loading-spinner m-auto text-primary" />}
        >
          <ActiveComponent />
        </Suspense>
      </AppShell>
      <UpdateChecker />
    </>
  );
}

export default App;
