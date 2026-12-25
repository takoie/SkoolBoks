import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Shuffle, CalendarDays, RotateCcw } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { fireConfetti } from "../../lib/confetti";
import { isKeyTaken } from "../../lib/gameKeys";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import Modal from "../../components/ui/Modal";
import { isMatureWord } from "../../lib/wordDenylist";
import {
  WORD_LENGTH,
  MAX_ATTEMPTS,
  LANGUAGES,
  evaluateGuess,
  isWinningResult,
  mergeLetterStatuses,
  getDailyWord,
  getRandomWord,
  todayDateString,
} from "../../lib/gjette";
import GjetteBoard from "./GjetteBoard";
import GjetteKeyboard from "./GjetteKeyboard";
import bokmalWords from "./data/bokmal.json";
import nynorskWords from "./data/nynorsk.json";
import englishWords from "./data/english.json";

// Answer pools exclude denylisted words (same filter as "Send bomben"),
// so the daily/random word is never a swear word. Guess validation below
// still accepts the full dictionary — players can guess any real word.
const WORD_LISTS = {
  bokmal: bokmalWords.filter((w) => !isMatureWord(w)),
  nynorsk: nynorskWords.filter((w) => !isMatureWord(w)),
  english: englishWords.filter((w) => !isMatureWord(w)),
};

const WORD_SETS = {
  bokmal: new Set(bokmalWords),
  nynorsk: new Set(nynorskWords),
  english: new Set(englishWords),
};

const SHAKE_DURATION = 500;
const MESSAGE_DURATION = 2000;
const REVEAL_DURATION = WORD_LENGTH * 180 + 300;

function GjetteArena() {
  const language = useAppStore((s) => s.settings.gjetteLanguage);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const setSettings = useAppStore((s) => s.setSettings);

  const presenting = usePresenting();

  const [mode, setMode] = useState("daily");
  const [answer, setAnswer] = useState(() =>
    getDailyWord(WORD_LISTS[language], language)
  );
  const [guesses, setGuesses] = useState([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [status, setStatus] = useState("playing");
  const [isShaking, setIsShaking] = useState(false);
  const [message, setMessage] = useState("");
  const [revealingRow, setRevealingRow] = useState(-1);
  const [showResult, setShowResult] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const revealTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const messageTimerRef = useRef(null);

  function clearTimers() {
    clearTimeout(revealTimerRef.current);
    clearTimeout(shakeTimerRef.current);
    clearTimeout(messageTimerRef.current);
  }
  useEffect(() => clearTimers, []);

  const wordList = WORD_LISTS[language];
  const wordSet = WORD_SETS[language];

  function startNewGame(nextMode, nextLanguage) {
    clearTimers();
    setIsShaking(false);
    setIsRevealing(false);
    const list = WORD_LISTS[nextLanguage];
    const nextAnswer =
      nextMode === "daily"
        ? getDailyWord(list, nextLanguage, todayDateString())
        : getRandomWord(list, answer);
    setAnswer(nextAnswer);
    setGuesses([]);
    setCurrentGuess("");
    setStatus("playing");
    setMessage("");
    setShowResult(false);
    setRevealingRow(-1);
  }

  function handleLanguageChange(nextLanguage) {
    if (nextLanguage === language) return;
    setSettings({ gjetteLanguage: nextLanguage });
    startNewGame(mode, nextLanguage);
  }

  function handleModeChange(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    startNewGame(nextMode, language);
  }

  function triggerShake(msg) {
    setMessage(msg);
    setIsShaking(true);
    playSound("tick", soundEnabled);
    clearTimeout(shakeTimerRef.current);
    clearTimeout(messageTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setIsShaking(false), SHAKE_DURATION);
    messageTimerRef.current = setTimeout(() => setMessage(""), MESSAGE_DURATION);
  }

  const submitGuess = useCallback(() => {
    if (status !== "playing" || isRevealing) return;
    if (currentGuess.length !== WORD_LENGTH) {
      triggerShake(`Ordet må ha ${WORD_LENGTH} bokstaver`);
      return;
    }
    if (!wordSet.has(currentGuess)) {
      triggerShake("Ikke i ordlisten");
      return;
    }

    const result = evaluateGuess(currentGuess, answer);
    const nextGuesses = [...guesses, { word: currentGuess, result }];
    const rowIndex = nextGuesses.length - 1;

    setGuesses(nextGuesses);
    setCurrentGuess("");
    setRevealingRow(rowIndex);
    setIsRevealing(true);

    const won = isWinningResult(result);
    const lost = !won && nextGuesses.length === MAX_ATTEMPTS;

    revealTimerRef.current = setTimeout(() => {
      setIsRevealing(false);
      if (won) {
        setStatus("won");
        playSound("tada", soundEnabled);
        fireConfetti();
        setShowResult(true);
      } else if (lost) {
        setStatus("lost");
        playSound("ding", soundEnabled);
        setShowResult(true);
      } else {
        playSound("ding", soundEnabled);
      }
    }, REVEAL_DURATION);
  }, [status, isRevealing, currentGuess, wordSet, answer, guesses, soundEnabled]);

  const handleKey = useCallback(
    (key) => {
      if (status !== "playing" || isRevealing) return;
      if (key === "enter") {
        submitGuess();
      } else if (key === "backspace") {
        setCurrentGuess((g) => g.slice(0, -1));
      } else if (currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((g) => g + key);
      }
    },
    [status, isRevealing, currentGuess, submitGuess]
  );

  useEffect(() => {
    function onKeyDown(e) {
      if (isKeyTaken(e)) return;
      const key = e.key.toLocaleLowerCase("no");
      if (key === "enter") {
        // Enter on a focused button presses that button, unless a word is typed.
        if (!currentGuess || e.target.closest?.("[data-game-key]")) return;
        e.preventDefault();
        handleKey("enter");
      } else if (key === "backspace") {
        handleKey("backspace");
      } else if (/^[a-zæøå]$/.test(key)) {
        handleKey(key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey, currentGuess]);

  const letterStatuses = useMemo(() => {
    return guesses.reduce(
      (acc, g) => mergeLetterStatuses(acc, g.word, g.result),
      {}
    );
  }, [guesses]);

  const nextGameLabel = mode === "daily" ? "Spill dagens ord igjen" : "Nytt ord";

  return (
    <ModulePage
      title="GjettE"
      width="full"
      fill
      hideHeader={presenting}
      className="items-center gap-[1.5cqh] @min-[130rem]:flex-row"
      actions={
        <>
          <div className="tabs-box tabs flex-nowrap bg-base-300">
            {Object.entries(LANGUAGES).map(([code, { label }]) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLanguageChange(code)}
                aria-pressed={language === code}
                className={`tab h-11 text-base font-semibold ${language === code ? "tab-active" : "text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="tabs-box tabs flex-nowrap bg-base-300">
            {[
              { id: "daily", label: "Dagens ord", icon: CalendarDays },
              { id: "free", label: "Fri lek", icon: Shuffle },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleModeChange(id)}
                aria-pressed={mode === id}
                className={`tab h-11 gap-2 text-base font-semibold ${mode === id ? "tab-active" : "text-ink"}`}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          {mode === "free" && (
            <button
              type="button"
              onClick={() => startNewGame("free", language)}
              className="btn"
            >
              <RotateCcw className="size-5" aria-hidden="true" />
              Nytt ord
            </button>
          )}
        </>
      }
    >
      <div className="relative flex min-h-0 w-full flex-1 flex-col self-stretch">
        <GjetteBoard
          guesses={guesses}
          currentGuess={currentGuess}
          isShaking={isShaking}
          revealingRow={revealingRow}
        />
        <div
          role="status"
          className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center"
        >
          {message && (
            <p className="animate-pop-in rounded-box bg-neutral px-6 py-3 font-heading text-2xl font-bold text-neutral-content shadow-xl">
              {message}
            </p>
          )}
        </div>
      </div>

      {status === "playing" ? (
        <GjetteKeyboard
          language={language}
          letterStatuses={letterStatuses}
          onKey={handleKey}
          disabled={isRevealing}
        />
      ) : (
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-5 @min-[130rem]:w-[45cqw]">
          <p className="font-heading text-3xl font-bold text-ink">
            Ordet var <span className="text-primary uppercase">{answer}</span>
          </p>
          <button
            type="button"
            onClick={() => startNewGame(mode, language)}
            className="btn btn-lg btn-primary"
          >
            <RotateCcw className="size-6" aria-hidden="true" />
            {nextGameLabel}
          </button>
        </div>
      )}

      {showResult && (
        <Modal
          title={status === "won" ? "Riktig!" : "Ikke denne gangen"}
          size="sm"
          onClose={() => setShowResult(false)}
          actions={
            <>
              <button type="button" onClick={() => setShowResult(false)} className="btn">
                Lukk
              </button>
              <button
                type="button"
                onClick={() => startNewGame(mode, language)}
                className="btn btn-primary"
              >
                {nextGameLabel}
              </button>
            </>
          }
        >
          <p className="text-lg">
            {status === "won" ? `Klart på ${guesses.length} av ${MAX_ATTEMPTS} forsøk.` : "Ordet var"}
          </p>
          <p className="font-heading text-4xl font-extrabold break-words text-primary uppercase">
            {answer}
          </p>
        </Modal>
      )}
    </ModulePage>
  );
}

export default GjetteArena;
