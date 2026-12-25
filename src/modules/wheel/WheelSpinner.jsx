import { useEffect, useMemo, useRef, useState } from "react";
import { PanelRightClose, PanelRightOpen, RotateCcw, Share2, Trophy, Undo2 } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { fireConfetti } from "../../lib/confetti";
import { usePresenting } from "../../lib/appWindow";
import { pickWinnerIndex, computeSpinRotation, randomLandingOffset } from "../../lib/wheelSpin";
import Modal from "../../components/ui/Modal";
import ModulePage from "../../components/ui/ModulePage";
import FitText from "../../components/ui/FitText";
import SectorEditor from "./SectorEditor";
import WheelFace from "./WheelFace";
import { WheelExportModal } from "./WheelShareModals";

const EMPTY_REMOVED_IDS = [];

// A steep early deceleration with a long, slow-crawling tail — the last
// stretch before landing drags out noticeably, which is what makes the
// finish feel suspenseful instead of just linearly slowing down.
function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 4.3);
}

/** The angle the wheel is drawn at right now, idle animation included. */
function currentAngle(element) {
  const { transform } = getComputedStyle(element);
  if (!transform || transform === "none") return 0;
  const { a, b } = new DOMMatrixReadOnly(transform);
  return (Math.atan2(b, a) * 180) / Math.PI;
}

function WheelSpinner({ wheelId, onBack }) {
  const wheel = useAppStore((s) => s.wheels[wheelId]);
  const removedIds = useAppStore(
    (s) => s.removedSectors[wheelId] ?? EMPTY_REMOVED_IDS
  );
  const setWheelSectors = useAppStore((s) => s.setWheelSectors);
  const renameWheel = useAppStore((s) => s.renameWheel);
  const setWheelRemoveAfterSpin = useAppStore((s) => s.setWheelRemoveAfterSpin);
  const markSectorRemoved = useAppStore((s) => s.markSectorRemoved);
  const undoLastSectorRemoval = useAppStore((s) => s.undoLastSectorRemoval);
  const resetRemovedSectors = useAppStore((s) => s.resetRemovedSectors);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const presenting = usePresenting();

  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  // The sectors as they were when the wheel stopped. Keeps the winner under the
  // pointer behind the dialog even when it has just been removed.
  const [landedSectors, setLandedSectors] = useState(null);
  const rafRef = useRef(null);
  const faceRef = useRef(null);
  const [hasSpunOnce, setHasSpunOnce] = useState(false);
  const [showEditor, setShowEditor] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [respinTrigger, setRespinTrigger] = useState(0);
  const [nameDraft, setNameDraft] = useState(wheel.name);

  useEffect(() => {
    setNameDraft(wheel.name);
  }, [wheel.id, wheel.name]);

  const labelledSectors = useMemo(
    () => wheel.sectors.filter((s) => s.label.trim() !== ""),
    [wheel.sectors]
  );
  const activeSectors = useMemo(
    () => labelledSectors.filter((s) => !removedIds.includes(s.id)),
    [labelledSectors, removedIds]
  );
  const removedCount = labelledSectors.length - activeSectors.length;
  const canSpin = activeSectors.length >= 2;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Fires after a respin request from the winner popup, once the store's
  // removal (if any) has been committed and `activeSectors` reflects it.
  useEffect(() => {
    if (respinTrigger === 0) return;
    spin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [respinTrigger]);

  // Written straight to the element: rendering every label on each frame is
  // heavy with a whole class on the wheel.
  function setRotation(deg) {
    faceRef.current.style.transform = `rotate(${deg}deg)`;
  }

  function spin() {
    if (spinning || !canSpin) return;
    setSpinning(true);
    setWinner(null);
    setLandedSectors(null);
    setHasSpunOnce(true);

    const sliceDeg = 360 / activeSectors.length;
    const startRotation = currentAngle(faceRef.current);
    const winnerIndex = pickWinnerIndex(activeSectors.length);
    const landingOffset = randomLandingOffset(activeSectors.length);
    const targetRotation = computeSpinRotation(
      startRotation,
      winnerIndex,
      activeSectors.length,
      6,
      landingOffset
    );
    const deltaDeg = targetRotation - startRotation;
    const duration = 7500;
    setRotation(startRotation);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    function finish() {
      const picked = activeSectors[winnerIndex];
      setRotation(targetRotation);
      setWinner(picked);
      setLandedSectors(activeSectors);
      setSpinning(false);
      if (wheel.removeAfterSpin) markSectorRemoved(wheelId, picked.id);
      playSound("tada", soundEnabled);
      fireConfetti();
    }

    if (prefersReduced) {
      finish();
      return;
    }

    let lastTickSlice = Math.floor(startRotation / sliceDeg);
    let start = null;

    function frame(timestamp) {
      if (start === null) start = timestamp;
      const elapsed = timestamp - start;
      const t = Math.min(elapsed / duration, 1);
      const current = startRotation + deltaDeg * easeOutQuint(t);
      setRotation(current);

      const currentSlice = Math.floor(current / sliceDeg);
      if (currentSlice > lastTickSlice) {
        lastTickSlice = currentSlice;
        playSound("tick", soundEnabled);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        finish();
      }
    }

    rafRef.current = requestAnimationFrame(frame);
  }

  function handleUndo() {
    if (removedIds.length === 0) return;
    undoLastSectorRemoval(wheelId);
    setWinner(null);
  }

  function handleReset() {
    resetRemovedSectors(wheelId);
    setWinner(null);
  }

  function handleRespin(shouldRemoveWinner) {
    setLandedSectors(null);
    if (shouldRemoveWinner && winner && !removedIds.includes(winner.id)) {
      markSectorRemoved(wheelId, winner.id);
    }
    setRespinTrigger((n) => n + 1);
  }

  function commitName() {
    if (nameDraft.trim()) renameWheel(wheelId, nameDraft);
    else setNameDraft(wheel.name);
  }

  const winnerStillOnWheel = winner && !removedIds.includes(winner.id);
  const status = !canSpin
    ? removedCount > 0
      ? "For få sektorer igjen. Nullstill for å spinne på nytt."
      : "Legg til minst to sektorer med tekst for å spinne."
    : spinning
      ? "Snurrer…"
      : winner
        ? winner.label
        : "Klar for å spinne?";

  const resetButton = (
    <button
      type="button"
      onClick={handleReset}
      disabled={spinning || removedIds.length === 0}
      className="btn btn-lg"
    >
      <RotateCcw className="size-5" aria-hidden="true" />
      Nullstill
    </button>
  );

  return (
    <ModulePage
      width="full"
      fill
      hideHeader={presenting}
      onBack={onBack}
      backLabel="Tilbake til hjulene"
      title={
        <input
          type="text"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-label="Navn på hjulet"
          className="w-full rounded-field border border-transparent bg-transparent px-2 py-1 transition-colors hover:border-base-300 focus:border-primary focus:bg-base-100 focus:outline-none"
        />
      }
      actions={
        <>
          <button type="button" onClick={() => setShowExportModal(true)} className="btn">
            <Share2 className="size-5" aria-hidden="true" />
            Eksporter
          </button>
          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            aria-expanded={showEditor}
            className="btn"
          >
            {showEditor ? (
              <PanelRightClose className="size-5" aria-hidden="true" />
            ) : (
              <PanelRightOpen className="size-5" aria-hidden="true" />
            )}
            {showEditor ? "Skjul panel" : "Vis panel"}
          </button>
        </>
      }
      className="gap-5 @min-[56rem]:flex-row"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center gap-4">
        <div className="flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]">
          <div className="relative mt-[2cqh] size-[min(97cqw,95cqh)] shrink-0">
            <svg
              viewBox="0 0 40 44"
              className="absolute top-0 left-1/2 z-10 w-[6%] -translate-x-1/2 -translate-y-[35%] fill-ink stroke-base-100"
              strokeWidth="3"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 3 H37 L20 41 Z" />
            </svg>
            <div className="absolute inset-0 rounded-full shadow-wheel" aria-hidden="true" />
            {/* Clipped to a circle: the turning corners of the square SVG would
                otherwise make the page scroll. */}
            <div className="absolute inset-0 overflow-hidden rounded-full">
              <WheelFace
                ref={faceRef}
                sectors={landedSectors ?? activeSectors}
                className={`size-full will-change-transform ${
                  hasSpunOnce ? "" : "animate-idle-spin"
                }`}
              />
            </div>
            <button
              type="button"
              onClick={spin}
              disabled={spinning || !canSpin}
              aria-label="Spinn hjulet"
              className="absolute top-1/2 left-1/2 z-20 flex size-[21%] -translate-1/2 cursor-pointer items-center justify-center rounded-full border-[0.4cqh] border-white bg-primary font-heading text-[min(4.4cqw,4.4cqh)] font-bold text-primary-content shadow-hub transition-[background-color,scale] duration-150 hover:bg-primary-hover active:scale-95 disabled:cursor-default disabled:bg-neutral disabled:text-neutral-content disabled:active:scale-100"
            >
              {spinning ? "…" : "Spinn"}
            </button>
          </div>
        </div>
        {presenting && !canSpin && (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <p className="font-heading text-2xl font-bold">{status}</p>
            {removedCount > 0 && resetButton}
          </div>
        )}
      </div>

      {showEditor && !presenting && (
        <aside className="flex max-h-[45%] min-h-0 w-full shrink-0 flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay @min-[56rem]:max-h-none @min-[56rem]:w-88 @min-[120rem]:w-[44rem]">
          <p
            aria-live="polite"
            className="line-clamp-3 shrink-0 font-heading text-2xl font-bold break-words text-primary"
          >
            {status}
          </p>
          <div className="grid shrink-0 grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={spinning || removedIds.length === 0}
              className="btn btn-lg"
            >
              <Undo2 className="size-5" aria-hidden="true" />
              Angre
            </button>
            {resetButton}
          </div>
          <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-3 text-lg">
            <input
              type="checkbox"
              checked={wheel.removeAfterSpin}
              onChange={(e) => setWheelRemoveAfterSpin(wheelId, e.target.checked)}
              disabled={spinning}
              className="toggle toggle-primary"
            />
            Fjern vinner etter spinn
          </label>
          <div className="flex shrink-0 items-baseline justify-between gap-3 border-t border-base-300 pt-4">
            <h2 className="font-heading text-xl font-bold">Sektorer</h2>
            <span className="text-ink-muted">
              {removedCount > 0
                ? `${activeSectors.length} av ${labelledSectors.length} igjen`
                : labelledSectors.length}
            </span>
          </div>
          <SectorEditor
            sectors={wheel.sectors}
            onChange={(sectors) => setWheelSectors(wheelId, sectors)}
            disabled={spinning}
          />
        </aside>
      )}

      {landedSectors && winner && (
        <Modal
          title="Hjulet stoppet på"
          icon={Trophy}
          size="xl"
          onClose={() => setLandedSectors(null)}
          actions={
            <>
              {winnerStillOnWheel && (
                <button
                  type="button"
                  onClick={() => handleRespin(true)}
                  disabled={activeSectors.length < 3}
                  className="btn btn-xl"
                >
                  Fjern og spinn på nytt
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRespin(false)}
                disabled={!canSpin}
                className="btn btn-xl btn-primary"
              >
                Spinn på nytt
              </button>
            </>
          }
        >
          <div className="h-[45vh] rounded-box bg-primary p-6 text-primary-content">
            <FitText maxRatio={0.7}>{winner.label}</FitText>
          </div>
        </Modal>
      )}

      {showExportModal && (
        <WheelExportModal
          wheel={wheel}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </ModulePage>
  );
}

export default WheelSpinner;
