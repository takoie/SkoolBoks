import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { imageSrc } from "../../lib/tofakta";
import { ACCENT_FILL } from "../../lib/accents";
import ModulePage from "../../components/ui/ModulePage";

function OptionPanel({ option, fallback, direction }) {
  const isLeft = direction === "left";
  const Arrow = isLeft ? ArrowLeft : ArrowRight;

  return (
    <section
      className={`flex min-h-0 min-w-0 rounded-box p-5 ${ACCENT_FILL[isLeft ? "sky" : "peach"]}`}
    >
      {/* Own size container, so text and images fill exactly this half. */}
      <div className="flex min-w-0 flex-1 flex-col items-center justify-between gap-[3cqh] text-center [container-type:size]">
        <p
          className={`flex shrink-0 items-center gap-[0.4em] font-heading text-[min(6cqw,8cqh)] leading-tight font-bold ${
            isLeft ? "" : "flex-row-reverse"
          }`}
        >
          <Arrow className="size-[1.2em]" strokeWidth={3} aria-hidden="true" />
          Gå til {isLeft ? "venstre" : "høyre"}
        </p>
        <div className="flex min-h-0 max-w-full flex-1 flex-col items-center justify-center gap-[3cqh]">
          {option.imagePath ? (
            <img
              src={imageSrc(option.imagePath)}
              alt=""
              className="min-h-0 max-w-full flex-1 rounded-field object-contain"
            />
          ) : (
            option.icon && (
              <span className="shrink-0 text-[min(24cqw,28cqh)] leading-none" aria-hidden="true">
                {option.icon}
              </span>
            )
          )}
          <h3
            className={`max-w-full shrink-0 leading-[1.1] font-extrabold text-balance wrap-break-word ${
              option.imagePath || option.text?.length > 60
                ? "text-[min(8cqw,9cqh)]"
                : "text-[min(11cqw,14cqh)]"
            }`}
          >
            {option.imagePath && option.icon} {option.text || fallback}
          </h3>
        </div>
      </div>
    </section>
  );
}

function PresentationView({ sessionId, onBack }) {
  const session = useAppStore((s) => s.dilemmaSessions[sessionId]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const dilemmas = session?.dilemmas || [];
  const currentDilemma = dilemmas[currentIndex];

  useEffect(() => {
    function step(delta) {
      setCurrentIndex((prev) => Math.max(0, Math.min(dilemmas.length - 1, prev + delta)));
    }
    function handleKeyDown(e) {
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === "ArrowLeft") {
        step(-1);
      } else if (e.key === "ArrowRight") {
        step(1);
      } else if (e.key === " " && !e.target.closest?.("button")) {
        e.preventDefault();
        step(1);
      } else if (e.key === "Escape" && !useAppStore.getState().isPresenting) {
        onBack();
      }
    }
    // Capture phase: runs before the shell's Escape handler, so the press that
    // leaves fullscreen does not also close this view.
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [dilemmas.length, onBack]);

  if (!currentDilemma) {
    return (
      <ModulePage title={session?.title || "Dilemma"} onBack={onBack}>
        <p className="m-auto text-xl text-ink-muted">Ingen dilemmaer i denne økten.</p>
      </ModulePage>
    );
  }

  return (
    <ModulePage
      title={session.title}
      onBack={onBack}
      width="full"
      fill
      actions={
        <span className="text-2xl text-ink-muted">
          {currentIndex + 1} av {dilemmas.length}
        </span>
      }
      className="gap-4"
    >
      <h2 className="shrink-0 text-center font-heading text-[min(5cqw,7cqh)] leading-tight font-extrabold text-balance">
        {currentDilemma.title}
      </h2>

      {/* Always side by side: the class walks to the left or the right wall. */}
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-4">
        <OptionPanel option={currentDilemma.leftOption} fallback="Alternativ A" direction="left" />
        <OptionPanel option={currentDilemma.rightOption} fallback="Alternativ B" direction="right" />
      </div>

      <div className="flex shrink-0 items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setCurrentIndex(currentIndex - 1)}
          disabled={currentIndex === 0}
          className="btn btn-lg"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
          Forrige
        </button>
        <button
          type="button"
          onClick={() => setCurrentIndex(currentIndex + 1)}
          disabled={currentIndex === dilemmas.length - 1}
          className="btn btn-lg btn-primary"
        >
          Neste dilemma
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </ModulePage>
  );
}

export default PresentationView;
