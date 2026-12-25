import { useEffect } from "react";
import { Trophy } from "lucide-react";
import FitText from "../../components/ui/FitText";
import { fireConfetti } from "../../lib/confetti";
import { playSound } from "../../lib/sound";
import { getGroupTotal } from "../../lib/stiansGame";
import { useAppStore } from "../../store/useAppStore";

export default function StiansEnded() {
  const groups = useAppStore((s) => s.stiansGame.groups);
  const scores = useAppStore((s) => s.stiansGame.scores);
  const resumeStiansGame = useAppStore((s) => s.startStiansGame);
  const resetStiansGameFull = useAppStore((s) => s.resetStiansGameFull);

  const best = Math.max(...groups.map((g) => getGroupTotal(scores, g.id)));
  const winners = groups.filter((g) => getGroupTotal(scores, g.id) === best);

  useEffect(() => {
    playSound("tada", useAppStore.getState().settings.soundEnabled);
    fireConfetti();
  }, []);

  return (
    <div className="flex min-h-0 flex-[2] flex-col items-center gap-4 rounded-box border border-base-300 bg-base-100 p-5 text-center shadow-clay">
      <Trophy className="size-16 shrink-0 text-accent-gold-ink" aria-hidden="true" />
      <p className="text-2xl font-bold text-ink-muted">
        {winners.length > 1 ? "Uavgjort" : "Vinner"}, {best} poeng
      </p>
      <FitText maxRatio={0.6} className="text-primary">
        {winners.map((g) => g.name).join(" og ")}
      </FitText>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={resumeStiansGame} className="btn btn-lg">
          Spill videre
        </button>
        <button type="button" onClick={resetStiansGameFull} className="btn btn-lg btn-primary">
          Nytt spill
        </button>
      </div>
    </div>
  );
}
