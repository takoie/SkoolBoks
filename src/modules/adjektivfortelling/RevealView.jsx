import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ModulePage from "../../components/ui/ModulePage";
import { splitIntoLines, renderSegments, TYPE_COLORS } from "../../lib/adjectiveStory";

const MODES = [
  { id: "lines", label: "Linje for linje" },
  { id: "all", label: "Hele historien" },
];

function Segments({ segments }) {
  return segments.map((seg, i) =>
    seg.isAnswer ? (
      <span
        key={i}
        className={`rounded-[0.2em] px-[0.12em] font-bold ${TYPE_COLORS[seg.type].bg} ${TYPE_COLORS[seg.type].text}`}
      >
        {seg.text}
      </span>
    ) : (
      <span key={i}>{seg.text}</span>
    )
  );
}

function getLineSize(length) {
  if (length <= 70) return "text-[min(7.5cqw,16cqh)]";
  if (length <= 160) return "text-[min(5.5cqw,11cqh)]";
  if (length <= 350) return "text-[min(4cqw,7.5cqh)]";
  return "text-[min(3cqw,5cqh)]";
}

function getStorySize(length) {
  if (length <= 300) return "text-[min(4.5cqw,7cqh)]";
  if (length <= 800) return "text-[min(3.5cqw,4.5cqh)]";
  return "text-[min(3.5cqw,3.5cqh)]";
}

function RevealView({ story, answers, onBack }) {
  const [mode, setMode] = useState("lines");
  const [lineIndex, setLineIndex] = useState(0);

  const lines = splitIntoLines(story.text);
  const line = lines[lineIndex] ?? "";
  const isLastLine = lineIndex >= lines.length - 1;

  return (
    <ModulePage
      title={story.title}
      onBack={onBack}
      backLabel="Tilbake til redigering"
      width="full"
      fill
      actions={
        <div role="tablist" className="tabs-box tabs bg-base-300">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`tab h-11 text-base font-semibold ${mode === m.id ? "tab-active" : ""}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      }
      className="gap-4"
    >
      <div className="flex min-h-0 flex-1 overflow-y-auto rounded-box border border-base-300 bg-base-100 p-6 shadow-clay">
        {mode === "lines" ? (
          <p
            className={`m-auto text-center leading-snug font-semibold text-balance ${getLineSize(line.length)}`}
          >
            <Segments segments={renderSegments(line, answers)} />
          </p>
        ) : (
          <p
            className={`m-auto max-w-[45em] leading-relaxed whitespace-pre-line ${getStorySize(story.text.length)}`}
          >
            <Segments segments={renderSegments(story.text, answers)} />
          </p>
        )}
      </div>

      {mode === "lines" && (
        <div className="flex shrink-0 items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setLineIndex((i) => i - 1)}
            disabled={lineIndex === 0}
            className="btn btn-lg"
          >
            <ChevronLeft className="size-6" aria-hidden="true" />
            Forrige
          </button>
          <span className="min-w-20 text-center text-lg text-ink-muted">
            {lineIndex + 1} av {lines.length}
          </span>
          <button
            type="button"
            onClick={() => setLineIndex((i) => i + 1)}
            disabled={isLastLine}
            className="btn btn-lg btn-primary"
          >
            Neste linje
            <ChevronRight className="size-6" aria-hidden="true" />
          </button>
        </div>
      )}
    </ModulePage>
  );
}

export default RevealView;
