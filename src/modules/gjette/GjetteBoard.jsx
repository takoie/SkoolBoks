import { WORD_LENGTH, MAX_ATTEMPTS, TILE_STATUS } from "../../lib/gjette";

const STATUS_CLASSES = {
  [TILE_STATUS.CORRECT]: "border-guess-correct bg-guess-correct text-white dark:text-accent-ink",
  [TILE_STATUS.PRESENT]: "border-guess-present bg-guess-present text-white dark:text-accent-ink",
  [TILE_STATUS.ABSENT]: "border-guess-absent bg-guess-absent text-white",
};

function Tile({ letter, status, isShaking, isRevealing, delay }) {
  const stateClasses = status
    ? STATUS_CLASSES[status]
    : letter
      ? "border-ink-subtle bg-base-100 text-ink"
      : "border-base-300 bg-base-100 text-ink";

  return (
    <span
      className={`grid size-[min(15cqh,18cqw)] place-items-center rounded-[14%] border-2 font-heading text-[min(9cqh,11cqw)] leading-none font-extrabold uppercase ${stateClasses} ${
        isShaking ? "animate-guess-shake" : ""
      } ${isRevealing ? "animate-tile-flip" : ""}`}
      style={isRevealing ? { animationDelay: `${delay}ms` } : undefined}
    >
      {letter}
    </span>
  );
}

function GjetteBoard({ guesses, currentGuess, isShaking, revealingRow }) {
  const rows = [];

  for (let r = 0; r < MAX_ATTEMPTS; r++) {
    const submitted = guesses[r];
    const isCurrentRow = r === guesses.length;
    const letters = submitted
      ? submitted.word.split("")
      : isCurrentRow
        ? currentGuess.padEnd(WORD_LENGTH, " ").split("")
        : new Array(WORD_LENGTH).fill(" ");

    rows.push(
      <div key={r} className="flex gap-[min(1.4cqh,1.6cqw)]">
        {letters.map((letter, c) => (
          <Tile
            key={c}
            letter={letter.trim()}
            status={submitted?.result[c]}
            isShaking={isCurrentRow && isShaking}
            isRevealing={submitted && r === revealingRow}
            delay={c * 180}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid min-h-0 w-full flex-1 place-content-center gap-[min(1.4cqh,1.6cqw)] [container-type:size]">
      {rows}
    </div>
  );
}

export default GjetteBoard;
