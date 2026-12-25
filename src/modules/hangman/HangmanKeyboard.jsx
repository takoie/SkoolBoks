import { alphabetForLanguage, isLetterGuessed } from "../../lib/hangman";

function HangmanKeyboard({ language, word, guessedLetters, onGuess, disabled }) {
  const alphabet = alphabetForLanguage(language);
  const upperWord = word?.toUpperCase() ?? "";

  return (
    <div
      className="grid w-full grid-cols-[repeat(auto-fit,minmax(max(2.75rem,min(5.4cqw,9cqh)),1fr))] gap-[min(0.5rem,1cqh)]"
      role="group"
      aria-label="Bokstaver"
    >
      {alphabet.map((letter) => {
        const guessed = isLetterGuessed(letter, guessedLetters);
        const correct = guessed && upperWord.includes(letter);

        const stateClasses = correct
          ? "bg-guess-correct text-white dark:text-accent-ink"
          : guessed
            ? "bg-guess-absent text-white opacity-60"
            : "cursor-pointer border border-base-300 bg-base-100 text-ink shadow-clay hover:border-primary";

        return (
          <button
            key={letter}
            type="button"
            disabled={disabled || guessed}
            onClick={() => onGuess(letter)}
            aria-pressed={guessed}
            className={`grid h-[max(2.75rem,min(5.4cqw,9cqh))] place-items-center rounded-field font-heading text-[max(1.25rem,min(2.8cqw,5cqh))] font-bold uppercase ${stateClasses}`}
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
}

export default HangmanKeyboard;
