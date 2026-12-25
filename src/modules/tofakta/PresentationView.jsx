import { useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Check, X } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";
import { imageSrc } from "../../lib/tofakta";

// Sizes follow the card (its own size container), so text fills it without scrolling.
const TEXT_SIZES = [
  { max: 40, className: "text-[min(13cqw,20cqh)]" },
  { max: 90, className: "text-[min(10.5cqw,14cqh)]" },
  { max: 160, className: "text-[min(8.5cqw,11cqh)]" },
  { max: 280, className: "text-[min(6.5cqw,8cqh)]" },
  { max: Infinity, className: "text-[min(5cqw,6cqh)]" },
];

function getTextSize(statement) {
  const index = TEXT_SIZES.findIndex((size) => statement.text.length <= size.max);
  // An image takes about half the card, so step down one size.
  const step = statement.imagePath ? 1 : 0;
  return TEXT_SIZES[Math.min(index + step, TEXT_SIZES.length - 1)].className;
}

function PresentationView({ sessionId, onBack }) {
  const session = useAppStore((s) => s.tofaktaSessions[sessionId]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState("discussion");

  if (!session) return null;

  const round = session.rounds[roundIndex];
  const isLast = roundIndex >= session.rounds.length - 1;
  const isFirst = roundIndex === 0;

  function goTo(nextIndex) {
    setRoundIndex(nextIndex);
    setPhase("discussion");
  }

  const isRevealed = phase === "reveal";

  return (
    <ModulePage
      title={session.title}
      onBack={onBack}
      backLabel="Tilbake til redigering"
      width="full"
      fill
      actions={
        <span className="text-2xl text-ink-muted">
          Runde {roundIndex + 1} av {session.rounds.length}
        </span>
      }
      className="gap-4"
    >
      {round.heading && (
        <h2 className="shrink-0 text-center font-heading text-[min(4cqw,5cqh)] leading-tight font-bold">
          {round.heading}
        </h2>
      )}

      <div className="grid min-h-0 flex-1 auto-rows-fr gap-4 [@container(min-aspect-ratio:1/1)]:grid-cols-3">
        {round.statements.map((statement, i) => {
          const isLie = round.lieIndex === i;
          return (
            <article
              key={statement.id}
              className={`flex min-h-0 min-w-0 rounded-box border-4 p-4 shadow-clay transition-colors duration-500 ${
                !isRevealed
                  ? "border-base-300 bg-base-100"
                  : isLie
                    ? "border-error bg-error text-error-content"
                    : "border-success bg-success text-success-content"
              }`}
            >
              <div className="flex min-w-0 flex-1 flex-col items-center gap-[3cqh] text-center [container-type:size]">
                <p className="flex h-[1.5em] shrink-0 items-center gap-[0.3em] font-heading text-[min(9cqw,9cqh)] font-bold">
                  {isRevealed ? (
                    <>
                      {isLie ? (
                        <X className="size-[1em]" strokeWidth={3} aria-hidden="true" />
                      ) : (
                        <Check className="size-[1em]" strokeWidth={3} aria-hidden="true" />
                      )}
                      {isLie ? "Løgn" : "Sant"}
                    </>
                  ) : (
                    i + 1
                  )}
                </p>
                {statement.imagePath && (
                  <img
                    src={imageSrc(statement.imagePath)}
                    alt=""
                    className="max-h-[45cqh] min-h-0 max-w-full rounded-field object-contain"
                  />
                )}
                <p
                  className={`my-auto max-h-full max-w-full overflow-y-auto leading-tight font-semibold wrap-break-word ${getTextSize(statement)}`}
                >
                  {statement.text}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => goTo(roundIndex - 1)}
          disabled={isFirst}
          className="btn btn-lg"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
          Forrige
        </button>
        <button
          type="button"
          onClick={() => setPhase("reveal")}
          disabled={isRevealed}
          className="btn min-w-48 btn-lg btn-primary"
        >
          <Eye className="size-6" aria-hidden="true" />
          {isRevealed ? "Avslørt" : "Avslør"}
        </button>
        <button
          type="button"
          onClick={() => goTo(roundIndex + 1)}
          disabled={isLast}
          className="btn btn-lg"
        >
          Neste
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </ModulePage>
  );
}

export default PresentationView;
