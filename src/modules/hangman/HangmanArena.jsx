import { useEffect, useState } from "react";
import {
  ExternalLink,
  Lock,
  Play,
  RotateCcw,
  Settings,
  Shuffle,
  UserCog,
} from "lucide-react";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { fireConfetti } from "../../lib/confetti";
import { isKeyTaken } from "../../lib/gameKeys";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import Modal from "../../components/ui/Modal";
import Select from "../../components/Select";
import HangmanFigure from "../../components/hangman/HangmanFigure";
import HangmanKeyboard from "./HangmanKeyboard";
import SecretWordModal from "./SecretWordModal";
import {
  LANGUAGES,
  alphabetForLanguage,
  isGuessableChar,
  isLetterGuessed,
  getGameStatus,
  getMaxWrongGuesses,
  getRandomHangmanWord,
} from "../../lib/hangman";

const LANGUAGE_OPTIONS = Object.entries(LANGUAGES).map(([value, { label }]) => ({
  value,
  label,
}));

function HangmanArena() {
  const hangman = useAppStore((s) => s.hangman);
  const setHangmanSettings = useAppStore((s) => s.setHangmanSettings);
  const theme = useAppStore((s) => s.settings.theme);
  const presenting = usePresenting();
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [source, setSource] = useState("random"); // "random" | "gamehost"
  const [word, setWord] = useState(null);
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [gamehostDraft, setGamehostDraft] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSecretModal, setShowSecretModal] = useState(false);

  const maxWrongGuesses = getMaxWrongGuesses(hangman);
  const status = word ? getGameStatus(word, guessedLetters, wrongCount, maxWrongGuesses) : "idle";

  // A typed word can contain æ, ø and å whatever language the random words use.
  const keyboardLanguage = source === "random" ? hangman.language : "bokmal";

  // Listen for message from external popup window or broadcast channel
  useEffect(() => {
    function applySecretWord(secretWord) {
      if (!secretWord) return;
      setSource("gamehost");
      setWord(secretWord.trim());
      setGuessedLetters([]);
      setWrongCount(0);
      setShowResult(false);
    }

    function handleMessage(e) {
      if (e.origin !== window.location.origin) return;
      if (e.data && e.data.type === "HANGMAN_SECRET_WORD" && e.data.word) {
        applySecretWord(e.data.word);
      }
    }

    window.addEventListener("message", handleMessage);

    let bc;
    try {
      bc = new BroadcastChannel("skoolboks-hangman");
      bc.onmessage = (e) => {
        if (e.data && e.data.type === "HANGMAN_SECRET_WORD" && e.data.word) {
          applySecretWord(e.data.word);
        }
      };
    } catch {}

    return () => {
      window.removeEventListener("message", handleMessage);
      if (bc) bc.close();
    };
  }, []);

  async function openExternalPopupWindow() {
    const url = `/secret-hangman.html?theme=${theme === "light" ? "light" : "dark"}`;
    try {
      const existing = await WebviewWindow.getByLabel("hangman-secret");
      if (existing) {
        await existing.setFocus();
        return;
      }
      const webview = new WebviewWindow("hangman-secret", {
        url,
        title: "Hemmelig ord",
        width: 540,
        height: 380,
        resizable: true,
        decorations: true,
        alwaysOnTop: true,
      });

      webview.once("tauri://error", (err) => {
        console.error("Tauri WebviewWindow error:", err);
        setShowSecretModal(true);
      });
    } catch (err) {
      console.warn("Could not create Tauri WebviewWindow, attempting window.open fallback", err);
      try {
        const popup = window.open(
          url,
          "HangmanSecretWordWindow",
          "width=540,height=380,resizable=yes,scrollbars=no,status=no,toolbar=no"
        );
        if (!popup) setShowSecretModal(true);
      } catch {
        setShowSecretModal(true);
      }
    }
  }

  function resetRound() {
    setWord(null);
    setGuessedLetters([]);
    setWrongCount(0);
    setLoadError(null);
    setShowResult(false);
  }

  function changeSource(nextSource) {
    if (nextSource === source) return;
    setSource(nextSource);
    resetRound();
  }

  async function startRandomRound() {
    setLoading(true);
    setLoadError(null);
    try {
      const nextWord = await getRandomHangmanWord(hangman.language, {
        minLength: hangman.wordMinLength,
        maxLength: hangman.wordMaxLength,
        allowMatureWords: hangman.allowMatureWords,
        exclude: word ? [word] : [],
      });
      if (!nextWord) {
        setLoadError(
          "Fant ingen ord som matcher filtrene. Prøv å justere ordlengden i innstillingene."
        );
        return;
      }
      setWord(nextWord);
      setGuessedLetters([]);
      setWrongCount(0);
      setShowResult(false);
    } finally {
      setLoading(false);
    }
  }

  function startGamehostRound(secretWord) {
    const trimmed = secretWord.trim();
    if (!trimmed) return;
    setWord(trimmed);
    setGuessedLetters([]);
    setWrongCount(0);
    setShowResult(false);
    setGamehostDraft("");
  }

  function startNextRound() {
    setShowResult(false);
    if (source === "random") startRandomRound();
    else resetRound();
  }

  function handleGuess(letter) {
    if (status !== "playing" || !word) return;
    const upper = letter.toUpperCase();
    if (isLetterGuessed(upper, guessedLetters)) return;

    const nextGuessed = [...guessedLetters, upper];
    const correct = word.toUpperCase().includes(upper);
    const nextWrong = correct ? wrongCount : wrongCount + 1;

    setGuessedLetters(nextGuessed);
    setWrongCount(nextWrong);
    playSound("tick", soundEnabled);

    const nextStatus = getGameStatus(word, nextGuessed, nextWrong, maxWrongGuesses);
    if (nextStatus === "won") {
      playSound("tada", soundEnabled);
      fireConfetti();
      setShowResult(true);
    } else if (nextStatus === "lost") {
      playSound("ding", soundEnabled);
      setShowResult(true);
    }
  }

  useEffect(() => {
    if (status !== "playing") return;
    const alphabet = alphabetForLanguage(keyboardLanguage);
    function onKeyDown(e) {
      if (isKeyTaken(e)) return;
      const key = e.key.toLocaleUpperCase("no");
      if (alphabet.includes(key)) handleGuess(key);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, guessedLetters, wrongCount, word, keyboardLanguage]);

  const remaining = maxWrongGuesses - wrongCount;

  const nextRoundLabel = source === "random" ? "Nytt ord" : "Skriv nytt ord";
  // Longest line of the word decides how wide each letter can be.
  const longestPart = word ? Math.max(6, ...word.split(" ").map((part) => part.length)) : 6;

  return (
    <ModulePage
      title="Hangman"
      width="full"
      fill={Boolean(word)}
      hideHeader={presenting}
      actions={
        <>
          {word && status === "playing" && (
            <button type="button" onClick={resetRound} className="btn">
              Avbryt runden
            </button>
          )}
          <button type="button" onClick={() => setShowSettings(true)} className="btn">
            <Settings className="size-5" aria-hidden="true" />
            Innstillinger
          </button>
        </>
      }
    >
      {!word && (
        <div className="m-auto flex w-full max-w-5xl flex-col items-center gap-6 text-center">
          <div className="size-[min(60cqw,34cqh)]">
            <HangmanFigure
              wrongCount={maxWrongGuesses}
              extraHandsFeet={hangman.extraHandsFeet}
              extraFace={hangman.extraFace}
            />
          </div>

          <div className="tabs-box tabs bg-base-300 stage:hidden">
            {[
              { id: "random", label: "Tilfeldig ord", icon: Shuffle },
              { id: "gamehost", label: "Skriv inn ordet selv", icon: UserCog },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => changeSource(id)}
                aria-pressed={source === id}
                className={`tab h-12 gap-2 text-lg font-semibold ${source === id ? "tab-active" : "text-ink"}`}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          {source === "random" ? (
            <>
              {loadError && <p className="text-lg text-ink">{loadError}</p>}
              <button
                type="button"
                onClick={startRandomRound}
                disabled={loading}
                className="btn text-2xl btn-xl btn-primary"
              >
                <Play className="size-7" aria-hidden="true" />
                {loading ? "Henter ord…" : "Start runde"}
              </button>
            </>
          ) : (
            <div className="flex w-full max-w-2xl flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 text-left shadow-clay">
              <p className="text-lg">
                Skriv ordet i et eget vindu på din egen skjerm, eller som prikker her.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={openExternalPopupWindow}
                  className="btn flex-1 whitespace-nowrap btn-lg btn-primary"
                >
                  <ExternalLink className="size-6" aria-hidden="true" />
                  Åpne eget vindu
                </button>
                <button
                  type="button"
                  onClick={() => setShowSecretModal(true)}
                  className="btn flex-1 whitespace-nowrap btn-lg"
                >
                  <Lock className="size-6" aria-hidden="true" />
                  Skriv skjult her
                </button>
              </div>
              <form
                className="flex flex-col gap-1 stage:hidden"
                onSubmit={(e) => {
                  e.preventDefault();
                  startGamehostRound(gamehostDraft);
                }}
              >
                <label htmlFor="hangman-word" className="font-semibold">
                  Eller skriv det synlig
                </label>
                <div className="flex gap-2">
                  <input
                    id="hangman-word"
                    type="text"
                    value={gamehostDraft}
                    onChange={(e) => setGamehostDraft(e.target.value)}
                    autoComplete="off"
                    spellCheck="false"
                    className="input min-w-0 flex-1 text-lg"
                  />
                  <button type="submit" disabled={!gamehostDraft.trim()} className="btn">
                    Start
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {word && (
        <div className="flex min-h-0 flex-1 flex-col gap-[2cqh] @min-[56rem]:flex-row @min-[56rem]:gap-6">
          <div className="flex min-h-0 flex-[2] flex-col items-center gap-2 rounded-box border border-base-300 bg-base-100 p-4 shadow-clay">
            <div className="min-h-0 w-full flex-1">
              <HangmanFigure
                wrongCount={wrongCount}
                extraHandsFeet={hangman.extraHandsFeet}
                extraFace={hangman.extraFace}
              />
            </div>
            <p
              role="status"
              className="shrink-0 font-heading text-[max(1.25rem,min(2.4cqw,4cqh))] font-bold text-ink"
            >
              {status === "playing"
                ? `${remaining} feil igjen`
                : status === "won"
                  ? "Riktig!"
                  : "Hengemannen vant"}
            </p>
          </div>

          <div className="flex min-h-0 flex-[3] flex-col justify-center gap-[3cqh]">
            <div
              className="flex min-h-0 flex-1 flex-wrap content-center items-center justify-center gap-x-[0.7em] gap-y-[0.2em] overflow-y-auto font-heading text-[max(1.5rem,min(calc(94cqw/var(--letters)),16cqh))] leading-none font-extrabold text-ink uppercase @min-[56rem]:text-[max(1.5rem,min(calc(60cqw/var(--letters)),24cqh))]"
              style={{ "--letters": longestPart }}
            >
              {word.split(" ").map((part, p) => (
                <span key={p} className="flex gap-[0.12em]">
                  {part.split("").map((char, i) => {
                    const revealed =
                      !isGuessableChar(char) ||
                      isLetterGuessed(char, guessedLetters) ||
                      status !== "playing";
                    return (
                      <span
                        key={i}
                        className="flex h-[1.15em] w-[0.8em] items-end justify-center border-b-[0.08em] border-ink pb-[0.05em]"
                      >
                        {revealed ? char.toUpperCase() : ""}
                      </span>
                    );
                  })}
                </span>
              ))}
            </div>

            {status === "playing" ? (
              <HangmanKeyboard
                language={keyboardLanguage}
                word={word}
                guessedLetters={guessedLetters}
                onGuess={handleGuess}
              />
            ) : (
              <button
                type="button"
                onClick={startNextRound}
                className="btn shrink-0 text-2xl btn-xl btn-primary"
              >
                <RotateCcw className="size-7" aria-hidden="true" />
                {nextRoundLabel}
              </button>
            )}
          </div>
        </div>
      )}

      {showSettings && (
        <Modal
          title="Innstillinger for Hangman"
          icon={Settings}
          onClose={() => setShowSettings(false)}
          actions={
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="btn btn-primary"
            >
              Ferdig
            </button>
          }
        >
          <h3 className="mb-2 text-lg font-bold">Tilfeldige ord</h3>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex w-44 flex-col gap-1">
              <span className="font-semibold">Språk</span>
              <Select
                value={hangman.language}
                onChange={(value) => setHangmanSettings({ language: value })}
                ariaLabel="Velg språk for tilfeldige ord"
                options={LANGUAGE_OPTIONS}
                className="min-h-11 w-full rounded-field border border-base-300 bg-base-100 px-4 py-2"
              />
            </div>
            <label className="flex flex-col gap-1 font-semibold">
              Minst bokstaver
              <input
                type="number"
                min={2}
                max={hangman.wordMaxLength}
                value={hangman.wordMinLength}
                onChange={(e) => setHangmanSettings({ wordMinLength: Number(e.target.value) })}
                className="input w-28 text-center"
              />
            </label>
            <label className="flex flex-col gap-1 font-semibold">
              Mest bokstaver
              <input
                type="number"
                min={hangman.wordMinLength}
                max={20}
                value={hangman.wordMaxLength}
                onChange={(e) => setHangmanSettings({ wordMaxLength: Number(e.target.value) })}
                className="input w-28 text-center"
              />
            </label>
          </div>
          <SettingToggle
            checked={hangman.allowMatureWords}
            onChange={(allowMatureWords) => setHangmanSettings({ allowMatureWords })}
            label="Tillat upassende ord"
          />

          <h3 className="mt-5 mb-1 text-lg font-bold">Flere forsøk</h3>
          {word && status === "playing" ? (
            <p className="text-ink-muted">Kan endres når runden er ferdig.</p>
          ) : (
            <>
              <SettingToggle
                checked={hangman.extraHandsFeet}
                onChange={(extraHandsFeet) => setHangmanSettings({ extraHandsFeet })}
                label="Tegn hender og føtter (4 ekstra forsøk)"
              />
              <SettingToggle
                checked={hangman.extraFace}
                onChange={(extraFace) => setHangmanSettings({ extraFace })}
                label="Tegn øyne, nese og munn (3 ekstra forsøk)"
              />
            </>
          )}
        </Modal>
      )}

      {showResult && (
        <Modal
          title={status === "won" ? "Riktig!" : "Hengemannen vant"}
          size="sm"
          onClose={() => setShowResult(false)}
          actions={
            <>
              <button type="button" onClick={() => setShowResult(false)} className="btn">
                Lukk
              </button>
              <button type="button" onClick={startNextRound} className="btn btn-primary">
                {nextRoundLabel}
              </button>
            </>
          }
        >
          <p className="text-lg">Ordet var</p>
          <p className="font-heading text-4xl font-extrabold break-words text-primary uppercase">
            {word}
          </p>
        </Modal>
      )}

      {showSecretModal && (
        <SecretWordModal
          onClose={() => setShowSecretModal(false)}
          onSubmitWord={startGamehostRound}
        />
      )}
    </ModulePage>
  );
}

function SettingToggle({ checked, onChange, label }) {
  return (
    <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="toggle toggle-primary"
      />
      {label}
    </label>
  );
}

export default HangmanArena;
