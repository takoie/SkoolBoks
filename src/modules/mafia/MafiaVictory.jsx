import { useEffect } from "react";
import { RotateCcw, Trophy, VenetianMask } from "lucide-react";
import { ROLES } from "../../lib/mafia";
import { playSound } from "../../lib/sound";
import { useAppStore } from "../../store/useAppStore";
import RoleRow from "./RoleRow";

function MafiaVictory({ winner, players, roundNumber, onRestartSamePlayers, onNewSetup }) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  useEffect(() => {
    if (winner === "civilians") {
      playSound("tada", soundEnabled);
    } else {
      playSound("elimination", soundEnabled);
    }
  }, [winner, soundEnabled]);

  const isCivilians = winner === "civilians";
  const WinnerIcon = isCivilians ? Trophy : VenetianMask;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 @min-[64rem]:flex-row">
      <section
        className={`flex min-h-0 flex-[2] animate-fade-in flex-col items-center justify-center gap-[2.5cqh] rounded-box p-6 text-center shadow-clay ${
          isCivilians ? "bg-success text-success-content" : "bg-neutral text-white"
        }`}
      >
        <WinnerIcon className="size-[min(22cqw,20cqh)] shrink-0" aria-hidden="true" />
        <h2 className="text-[max(2rem,min(5cqw,10cqh))] leading-tight font-extrabold">
          {isCivilians ? "Byen vant!" : "Mafiaen vant!"}
        </h2>
        <p className="text-2xl text-balance">
          {isCivilians
            ? `All mafia var ute i runde ${roundNumber}.`
            : `Mafiaen ble minst like mange som resten i runde ${roundNumber}.`}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRestartSamePlayers} className="btn btn-lg btn-accent">
            <RotateCcw className="size-6" aria-hidden="true" />
            Spill igjen
          </button>
          <button type="button" onClick={onNewSetup} className="btn text-ink btn-lg">
            Nytt oppsett
          </button>
        </div>
      </section>

      <section className="flex min-h-0 flex-[3] flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
        <h2 className="shrink-0 text-2xl font-bold text-ink">Hvem var hvem?</h2>
        <ul className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] content-start gap-2 overflow-y-auto">
          {[...players].sort(byRole).map((p) => (
            <RoleRow key={p.id} player={p} />
          ))}
        </ul>
      </section>
    </div>
  );
}

const ROLE_ORDER = [ROLES.MAFIA, ROLES.DOCTOR, ROLES.DETECTIVE, ROLES.CIVILIAN];

function byRole(a, b) {
  return ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role);
}

export default MafiaVictory;
