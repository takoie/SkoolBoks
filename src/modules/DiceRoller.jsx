import { useEffect, useRef, useState } from "react";
import { Dice5, Minus, Plus } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { playSound } from "../lib/sound";
import { usePresenting } from "../lib/appWindow";
import ModulePage from "../components/ui/ModulePage";

const SIDE_OPTIONS = [4, 6, 8, 10, 12, 20];
// Outline and colour per die type. `text` is the digit size relative to the
// die, smaller where the shape is narrow.
const DIE_STYLES = {
  4: { fill: "bg-accent-peach text-accent-ink", clip: "polygon(50% 4%, 100% 96%, 0 96%)", text: 0.36, shift: "18%" },
  6: { fill: "bg-primary text-primary-content", clip: "inset(4% round 16%)", text: 0.56 },
  8: { fill: "bg-accent-teal text-accent-ink", clip: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)", text: 0.4 },
  10: { fill: "bg-accent-gold text-accent-ink", clip: "polygon(50% 0, 100% 58%, 50% 100%, 0 58%)", text: 0.4, shift: "4%" },
  12: { fill: "bg-accent-coral text-accent-ink", clip: "polygon(50% 2%, 100% 39%, 81% 98%, 19% 98%, 0 39%)", text: 0.46, shift: "4%" },
  20: { fill: "bg-accent-violet text-accent-ink", clip: "polygon(50% 0, 94% 25%, 94% 75%, 50% 100%, 6% 75%, 6% 25%)", text: 0.46 },
};
const ROLL_STEPS = 10;
const ROLL_BASE_DELAY = 60;

function rollOne(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function DiceRoller() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const [numDice, setNumDice] = useState(2);
  const [sides, setSides] = useState(6);
  // The type the shown values were rolled with, so changing the choice does not
  // redraw an old d20 roll as d4.
  const [rolledSides, setRolledSides] = useState(6);
  const [values, setValues] = useState(null);
  const [rolling, setRolling] = useState(false);
  const timeoutRef = useRef(null);
  const presenting = usePresenting();

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  function roll() {
    if (rolling) return;
    setRolling(true);
    setRolledSides(sides);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const final = Array.from({ length: numDice }, () => rollOne(sides));

    if (prefersReduced) {
      setValues(final);
      setRolling(false);
      playSound("tada", soundEnabled);
      return;
    }

    let step = 0;
    const runStep = () => {
      setValues(Array.from({ length: numDice }, () => rollOne(sides)));
      playSound("tick", soundEnabled);
      step += 1;
      if (step < ROLL_STEPS) {
        timeoutRef.current = setTimeout(runStep, ROLL_BASE_DELAY + step * 8);
      } else {
        setValues(final);
        setRolling(false);
        playSound("tada", soundEnabled);
      }
    };
    runStep();
  }

  const sum = values?.reduce((a, b) => a + b, 0) ?? null;

  const shown = values ?? [];
  const die = DIE_STYLES[rolledSides];
  // One row or two, whichever gives the bigger dice.
  const n = shown.length;
  const half = Math.ceil(n / 2);
  const oneRow = `min(${92 / n - 3}cqw, 88cqh)`;
  const twoRows = `min(${92 / half - 3}cqw, 43cqh)`;
  const dieSize = `max(${oneRow}, ${twoRows})`;
  // Wide enough for half the dice, so they split evenly; no real limit when one
  // row won.
  const rowWidth = `calc(${half} * (${dieSize} + 2.1cqw) + max(0px, (${oneRow} - ${twoRows}) * 999))`;

  return (
    <ModulePage title="Terningkast" width="full" fill hideHeader={presenting} className="gap-5">
      <div className="flex min-h-0 flex-1 flex-col rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
        <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">
          {values ? (
            <div
              className="flex flex-wrap items-center justify-center gap-x-[2cqw] gap-y-[3cqh]"
              style={{ maxWidth: rowWidth }}
            >
              {shown.map((v, i) => (
              <span
                key={`${i}-${v}`}
                className={`flex shrink-0 items-center justify-center font-heading leading-none font-bold tabular-nums ${die.fill} ${
                  rolling ? "animate-fade-in" : "animate-pop-in"
                }`}
                style={{ width: dieSize, height: dieSize, clipPath: die.clip }}
              >
                <span
                  style={{
                    fontSize: `calc(${dieSize} * ${die.text})`,
                    translate: `0 ${die.shift ?? 0}`,
                  }}
                >
                  {v}
                </span>
              </span>
              ))}
            </div>
          ) : (
            <span className="text-center font-heading text-[min(8cqw,30cqh)] leading-tight font-bold text-primary">
              Klar for å kaste?
            </span>
          )}
        </div>
        {n > 1 && (
          <p
            aria-live="polite"
            className={`shrink-0 pt-3 text-center font-heading text-5xl font-bold ${
              rolling ? "invisible" : ""
            }`}
          >
            Sum: {sum}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {!presenting && (
          <>
            <div className="flex items-center gap-2 text-lg">
              Antall
              <button
                type="button"
                onClick={() => setNumDice((c) => Math.max(1, c - 1))}
                disabled={rolling || numDice === 1}
                aria-label="Færre terninger"
                className="btn btn-square btn-lg"
              >
                <Minus className="size-5" aria-hidden="true" />
              </button>
              <span className="w-10 text-center font-heading text-3xl font-bold">{numDice}</span>
              <button
                type="button"
                onClick={() => setNumDice((c) => Math.min(6, c + 1))}
                disabled={rolling || numDice === 6}
                aria-label="Flere terninger"
                className="btn btn-square btn-lg"
              >
                <Plus className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="join">
              {SIDE_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSides(s)}
                  disabled={rolling}
                  aria-pressed={sides === s}
                  aria-label={`${s} sider`}
                  className={`btn join-item btn-lg ${sides === s ? "btn-secondary" : ""}`}
                >
                  d{s}
                </button>
              ))}
            </div>
          </>
        )}
        <button
          type="button"
          onClick={roll}
          disabled={rolling}
          className="btn min-w-48 text-2xl btn-xl btn-primary"
        >
          <Dice5 className="size-7" aria-hidden="true" />
          {rolling ? "Kaster…" : "Kast"}
        </button>
      </div>
    </ModulePage>
  );
}

export default DiceRoller;
