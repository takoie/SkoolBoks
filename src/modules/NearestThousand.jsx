import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Hash, Info, Play, RotateCcw, Square } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { playSound } from "../lib/sound";
import { findClosestArrangement } from "../lib/nearestThousand";
import { usePresenting } from "../lib/appWindow";
import Die3D from "../components/Die3D";
import Modal from "../components/ui/Modal";
import ModulePage from "../components/ui/ModulePage";

const TOTAL_ROUNDS = 9;
// Short pause after landing before the button unlocks, so a double-tap on
// "Neste kast" can't skip a digit.
const UNLOCK_DELAY = 300;
// Time between throws in the automatic round.
const AUTO_INTERVAL = 3000;

function NearestThousand() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const presenting = usePresenting();
  const [draws, setDraws] = useState([]);
  // Mirrors `draws` synchronously so drawNext always sees the true latest
  // value even if a second click fires before React re-renders.
  const drawsRef = useRef(draws);
  drawsRef.current = draws;

  const [rolling, setRolling] = useState(false);
  const [request, setRequest] = useState(null);
  const [showFasit, setShowFasit] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [auto, setAuto] = useState(false);
  // Bumped on reset so a throw that is still in the air is ignored when it
  // lands, and used as the die's throw key.
  const rollTokenRef = useRef(0);
  const pendingRef = useRef(null);

  const done = draws.length === TOTAL_ROUNDS;
  const fasit = done ? findClosestArrangement(draws) : null;
  const fasitVisible = showFasit && fasit;

  function drawNext() {
    if (pendingRef.current || drawsRef.current.length >= TOTAL_ROUNDS) return;
    const key = ++rollTokenRef.current;
    const digit = Math.floor(Math.random() * 10);
    pendingRef.current = { key, digit };
    setRolling(true);
    setRequest({ key, digit });
  }

  function handleImpact() {
    playSound("tick", soundEnabled);
  }

  function handleLand() {
    const pending = pendingRef.current;
    if (!pending || pending.key !== rollTokenRef.current) return;
    pendingRef.current = null;

    const next = [...drawsRef.current, pending.digit];
    drawsRef.current = next;
    setDraws(next);
    if (next.length === TOTAL_ROUNDS) setAuto(false);
    playSound(next.length === TOTAL_ROUNDS ? "tada" : "ding", soundEnabled);
    setTimeout(() => {
      if (rollTokenRef.current === pending.key) setRolling(false);
    }, UNLOCK_DELAY);
  }

  // Automatic round: throw now, then every AUTO_INTERVAL until all digits are
  // drawn. The ref keeps the interval calling the latest drawNext.
  const drawNextRef = useRef(drawNext);
  drawNextRef.current = drawNext;
  useEffect(() => {
    if (!auto) return undefined;
    drawNextRef.current();
    const id = setInterval(() => drawNextRef.current(), AUTO_INTERVAL);
    return () => clearInterval(id);
  }, [auto]);

  function reset() {
    setAuto(false);
    rollTokenRef.current += 1;
    pendingRef.current = null;
    drawsRef.current = [];
    setDraws([]);
    setRolling(false);
    setRequest(null);
    setShowFasit(false);
  }

  const slots = Array.from({ length: TOTAL_ROUNDS }, (_, i) =>
    fasitVisible ? fasit.rows.flat()[i] : draws[i]
  );

  return (
    <ModulePage
      title="Nærmest tusen"
      width="full"
      fill
      hideHeader={presenting}
      actions={
        <button type="button" onClick={() => setShowInfo(true)} className="btn">
          <Info className="size-5" aria-hidden="true" />
          Slik spiller dere
        </button>
      }
      className="gap-5 @min-[56rem]:flex-row"
    >
      <div className="flex min-h-0 min-w-0 flex-[1.35] flex-col gap-4">
        {/* The die stage is 2.15 dice high, so this fills the box, unless the box
            is so narrow that the die would be cropped. */}
        <div className="flex min-h-0 flex-1 items-center [container-type:size]">
          <div className="w-full" style={{ "--die": "min(100cqh / 2.15, 50cqw)" }}>
            <Die3D request={request} onImpact={handleImpact} onLand={handleLand} />
          </div>
        </div>

        {/* Reserved height so the bar appearing doesn't move anything. */}
        <div className="h-2 shrink-0 overflow-hidden rounded-full bg-base-300">
          {auto && (
            <div
              key={request?.key}
              className="auto-progress h-full rounded-full bg-primary"
              style={{ animationDuration: `${AUTO_INTERVAL}ms` }}
            />
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={drawNext}
            disabled={done || rolling || auto}
            className="btn min-w-60 text-2xl btn-xl btn-primary"
          >
            <Hash className="size-7" aria-hidden="true" />
            {done ? "Alle er kastet" : rolling ? "Kaster…" : "Neste kast"}
          </button>
          <button
            type="button"
            onClick={() => setAuto((v) => !v)}
            disabled={done}
            aria-pressed={auto}
            className={`btn btn-lg ${auto ? "btn-secondary" : ""}`}
          >
            {auto ? (
              <Square className="size-5" aria-hidden="true" />
            ) : (
              <Play className="size-5" aria-hidden="true" />
            )}
            {auto ? "Stopp automatisk" : "Automatisk runde"}
          </button>
        </div>
      </div>

      {/* The slots are always rendered and the fasit swaps into the same grid,
          so nothing shifts as digits arrive. */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
        <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="font-heading text-2xl font-bold">
            {fasitVisible ? "Fasit: nærmeste mulige sum" : "Trukne tall"}
          </h2>
          <p className="text-lg text-ink-muted">
            Kast {draws.length} av {TOTAL_ROUNDS}
          </p>
        </div>
        <div className="min-h-0 flex-1 [container-type:size]">
          <div className="grid h-full grid-cols-3 grid-rows-3 gap-3">
            {slots.map((digit, i) => (
              <span
                key={`${fasitVisible ? "f" : "d"}-${i}-${digit ?? "empty"}`}
                className={`relative flex items-center justify-center rounded-field border-2 font-heading text-[min(24cqw,25cqh)] leading-none font-extrabold ${
                  digit === undefined
                    ? "border-dashed border-base-300"
                    : fasitVisible
                      ? "animate-pop-in border-accent-lime bg-accent-lime text-accent-ink"
                      : i === draws.length - 1
                        ? "animate-pop-in border-accent-gold bg-accent-gold text-accent-ink"
                        : "border-primary bg-primary text-primary-content"
                }`}
              >
                {digit === undefined && (
                  <span className="absolute top-1 left-2 font-body text-base font-semibold text-ink-muted">
                    {i + 1}
                  </span>
                )}
                {digit}
              </span>
            ))}
          </div>
        </div>
        <p className="min-h-8 shrink-0 font-heading text-2xl font-bold">
          {fasitVisible &&
            `Sum: ${fasit.total} (${fasit.difference >= 0 ? "+" : ""}${fasit.difference} fra 1000)`}
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => setShowFasit((v) => !v)}
            disabled={!done}
            className={`btn flex-1 btn-lg ${done && !fasitVisible ? "btn-primary" : ""}`}
          >
            {fasitVisible ? (
              <EyeOff className="size-6" aria-hidden="true" />
            ) : (
              <Eye className="size-6" aria-hidden="true" />
            )}
            {fasitVisible ? "Skjul fasit" : "Vis fasit"}
          </button>
          {(!presenting || done) && (
            <button type="button" onClick={reset} className="btn btn-lg">
              <RotateCcw className="size-5" aria-hidden="true" />
              Nullstill
            </button>
          )}
        </div>
      </div>

      {showInfo && (
        <Modal title="Slik spiller dere Nærmest tusen" icon={Info} onClose={() => setShowInfo(false)}>
          <ol className="list-decimal space-y-3 pl-6 text-lg">
            <li>Alle tegner et rutenett på 3 × 3.</li>
            <li>Skriv hvert tall inn i en ledig rute før neste tall kommer.</li>
            <li>
              Når rutenettet er fullt, er hver rad et tresifret tall. Legg sammen de tre tallene.
            </li>
            <li>Den som er nærmest 1000, over eller under, vinner.</li>
          </ol>
        </Modal>
      )}
    </ModulePage>
  );
}

export default NearestThousand;
