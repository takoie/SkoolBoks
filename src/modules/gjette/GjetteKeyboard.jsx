import { Delete, CornerDownLeft } from "lucide-react";
import { TILE_STATUS } from "../../lib/gjette";

const NORWEGIAN_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ø", "æ"],
  ["enter", "z", "x", "c", "v", "b", "n", "m", "backspace"],
];

const ENGLISH_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["enter", "z", "x", "c", "v", "b", "n", "m", "backspace"],
];

const STATUS_CLASSES = {
  [TILE_STATUS.CORRECT]: "bg-guess-correct text-white dark:text-accent-ink",
  [TILE_STATUS.PRESENT]: "bg-guess-present text-white dark:text-accent-ink",
  [TILE_STATUS.ABSENT]: "bg-guess-absent text-white",
};

function GjetteKeyboard({ language, letterStatuses, onKey, disabled }) {
  const rows = language === "english" ? ENGLISH_ROWS : NORWEGIAN_ROWS;

  return (
    <div className="flex w-full max-w-[120cqh] shrink-0 flex-col gap-[min(0.5rem,1cqh)] @min-[130rem]:w-[45cqw] @min-[130rem]:max-w-none">
      {rows.map((row, r) => (
        <div key={r} className="flex justify-center gap-[min(0.5rem,0.8cqw)]">
          {row.map((key) => {
            const isAction = key === "enter" || key === "backspace";
            const status = letterStatuses[key];
            const stateClasses = status
              ? STATUS_CLASSES[status]
              : "border border-base-300 bg-base-100 text-ink shadow-clay hover:border-primary";

            return (
              <button
                key={key}
                type="button"
                data-game-key
                disabled={disabled}
                // Keep focus off the key, so Enter on a real keyboard sends the word.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onKey(key)}
                aria-label={
                  key === "enter" ? "Send inn" : key === "backspace" ? "Slett" : undefined
                }
                className={`grid h-[max(2.75rem,min(8.5cqh,11cqw))] min-w-0 @min-[130rem]:h-[14cqh] cursor-pointer place-items-center rounded-field font-heading text-[max(1.2rem,min(4.6cqh,5cqw))] font-bold uppercase disabled:cursor-default disabled:opacity-60 ${
                  isAction ? "flex-[1.6]" : "flex-1"
                } ${stateClasses}`}
              >
                {key === "enter" ? (
                  <CornerDownLeft className="size-[1.2em]" aria-hidden="true" />
                ) : key === "backspace" ? (
                  <Delete className="size-[1.2em]" aria-hidden="true" />
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default GjetteKeyboard;
