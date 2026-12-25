import { useState, useEffect, useRef } from "react";
import {
  Bike,
  Calendar,
  History,
  Palette,
  Plus,
  RotateCcw,
  Settings,
  Shuffle,
  Smile,
  Trash2,
  Type,
  Users,
} from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { fireConfetti } from "../../lib/confetti";
import { usePresenting } from "../../lib/appWindow";
import { remainingNames } from "../../lib/drawNames";
import { ACCENT_FILL } from "../../lib/accents";
import Modal from "../../components/ui/Modal";
import ModulePage from "../../components/ui/ModulePage";
import FitText from "../../components/ui/FitText";

const NO_CLASS = { name: "Min klasse", students: [] };

const COLORS = [
  { name: "Rødt", hex: "#ef4444" },
  { name: "Blått", hex: "#3b82f6" },
  { name: "Grønt", hex: "#10b981" },
  { name: "Gult", hex: "#eab308" },
  { name: "Svart", hex: "#1f2937" },
  { name: "Hvitt", hex: "#f3f4f6" },
  { name: "Rosa", hex: "#ec4899" },
  { name: "Lilla", hex: "#a855f7" },
  { name: "Oransje", hex: "#f97316" },
  { name: "Grått", hex: "#6b7280" },
];

const MONTHS = [
  "januar",
  "februar",
  "mars",
  "april",
  "mai",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "desember",
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ".split("");

const TRAVEL_MODES = [
  "går hjem",
  "sykler eller sparker hjem",
  "tar buss hjem",
  "blir hentet med bil",
];

const CATEGORY_OPTIONS = [
  { id: "all", label: "Alt tilfeldig!", icon: Shuffle, accent: "primary" },
  { id: "color", label: "Klesfarger", icon: Palette, accent: "fuchsia", total: COLORS.length },
  { id: "birthday", label: "Bursdagsmåned", icon: Calendar, accent: "violet", total: MONTHS.length },
  { id: "letter", label: "Navnebokstav", icon: Type, accent: "sky", total: ALPHABET.length },
  { id: "travel", label: "Reisemåte", icon: Bike, accent: "green", total: TRAVEL_MODES.length },
  { id: "students", label: "Elevnavn", icon: Users, accent: "teal" },
  { id: "custom", label: "Egne regler", icon: Smile, accent: "peach" },
];

export default function ByebyeArena() {
  const activeClassId = useAppStore((s) => s.activeClassId);
  const activeClass = useAppStore((s) => s.classes[s.activeClassId] ?? NO_CLASS);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const customRules = useAppStore((s) => s.byebyeCustomRules);
  const addCustomRule = useAppStore((s) => s.addByebyeCustomRule);
  const removeCustomRule = useAppStore((s) => s.removeByebyeCustomRule);
  const resetCustomRules = useAppStore((s) => s.resetByebyeCustomRules);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [studentBatchSize, setStudentBatchSize] = useState(1);
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayText, setDisplayText] = useState("Hvem får gå først?");
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [drawnStudents, setDrawnStudents] = useState([]);
  const [drawnItems, setDrawnItems] = useState({
    colors: [],
    months: [],
    letters: [],
    travels: [],
    custom: [],
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [newRuleInput, setNewRuleInput] = useState("");
  const [showHistory, setShowHistory] = useState(true);
  const animationRef = useRef(null);
  const presenting = usePresenting();

  // Available students in active class that have not been drawn yet
  const remainingStudents = remainingNames(activeClass.students, drawnStudents);

  function generateRandomOption(cat, isFinal = false, currentDrawn = drawnItems) {
    let effectiveCat = cat;

    if (cat === "all") {
      const candidateSubCats = [];
      if (COLORS.some((c) => !currentDrawn.colors.includes(c.name))) candidateSubCats.push("color");
      if (MONTHS.some((m) => !currentDrawn.months.includes(m))) candidateSubCats.push("birthday");
      if (ALPHABET.some((l) => !currentDrawn.letters.includes(l))) candidateSubCats.push("letter");
      if (TRAVEL_MODES.some((t) => !currentDrawn.travels.includes(t))) candidateSubCats.push("travel");
      if (customRules.some((r) => !currentDrawn.custom.includes(r))) candidateSubCats.push("custom");
      if (remainingStudents.length > 0) candidateSubCats.push("students");

      if (candidateSubCats.length > 0) {
        effectiveCat = candidateSubCats[Math.floor(Math.random() * candidateSubCats.length)];
      } else {
        const subCats = ["color", "birthday", "letter", "travel", "custom"];
        if (remainingStudents.length > 0) subCats.push("students");
        effectiveCat = subCats[Math.floor(Math.random() * subCats.length)];
      }
    }

    if (effectiveCat === "color") {
      let available = COLORS.filter((c) => !currentDrawn.colors.includes(c.name));
      if (available.length === 0) available = COLORS;
      const col = isFinal
        ? available[Math.floor(Math.random() * available.length)]
        : COLORS[Math.floor(Math.random() * COLORS.length)];

      return {
        category: "Klesfarge",
        catKey: "colors",
        value: col.name,
        text: `De som har på seg noe ${col.name.toLowerCase()}!`,
        highlight: col.name,
        colorHex: col.hex,
      };
    } else if (effectiveCat === "birthday") {
      let available = MONTHS.filter((m) => !currentDrawn.months.includes(m));
      if (available.length === 0) available = MONTHS;
      const month = isFinal
        ? available[Math.floor(Math.random() * available.length)]
        : MONTHS[Math.floor(Math.random() * MONTHS.length)];

      return {
        category: "Bursdagsmåned",
        catKey: "months",
        value: month,
        text: `De som har bursdag i ${month}!`,
        highlight: month,
      };
    } else if (effectiveCat === "letter") {
      let available = ALPHABET.filter((l) => !currentDrawn.letters.includes(l));
      if (available.length === 0) available = ALPHABET;
      const letter = isFinal
        ? available[Math.floor(Math.random() * available.length)]
        : ALPHABET[Math.floor(Math.random() * ALPHABET.length)];

      return {
        category: "Første bokstav",
        catKey: "letters",
        value: letter,
        text: `De som har et fornavn som starter på bokstaven ${letter}!`,
        highlight: letter,
      };
    } else if (effectiveCat === "travel") {
      let available = TRAVEL_MODES.filter((t) => !currentDrawn.travels.includes(t));
      if (available.length === 0) available = TRAVEL_MODES;
      const travel = isFinal
        ? available[Math.floor(Math.random() * available.length)]
        : TRAVEL_MODES[Math.floor(Math.random() * TRAVEL_MODES.length)];

      return {
        category: "Reisemåte",
        catKey: "travels",
        value: travel,
        text: `De som ${travel}!`,
        highlight: travel,
      };
    } else if (effectiveCat === "students") {
      if (remainingStudents.length === 0) {
        return {
          category: "Elevnavn",
          text: "Alle elever i klasselisten har fått gå hjem!",
          isDone: true,
        };
      }
      const count = Math.min(studentBatchSize, remainingStudents.length);
      const shuffled = [...remainingStudents].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, count);

      const namesText =
        picked.length === 1
          ? picked[0]
          : picked.slice(0, -1).join(", ") + " og " + picked[picked.length - 1];

      return {
        category: "Elevnavn",
        text: `${namesText} kan gå hjem!`,
        highlight: namesText,
        pickedStudents: picked,
      };
    } else if (effectiveCat === "custom") {
      const rules =
        customRules.length > 0
          ? customRules
          : ["De som sitter helt stille med strake rygger!"];
      let available = rules.filter((r) => !currentDrawn.custom.includes(r));
      if (available.length === 0) available = rules;
      const rule = isFinal
        ? available[Math.floor(Math.random() * available.length)]
        : rules[Math.floor(Math.random() * rules.length)];

      return {
        category: "Egenskapt regel",
        catKey: "custom",
        value: rule,
        text: rule,
        highlight: rule,
      };
    }

    return {
      category: "Kriterium",
      text: "De som sitter helt stille med strake rygger!",
    };
  }

  function startSpin() {
    if (isSpinning) return;

    if (selectedCategory === "students" && remainingStudents.length === 0) {
      setDisplayText("Alle elever i klassen har fått gå hjem!");
      return;
    }

    setIsSpinning(true);
    let counter = 0;
    const maxCycles = 22;
    const intervalTime = 80;

    const runCycle = () => {
      const tempOption = generateRandomOption(selectedCategory, false, drawnItems);
      setDisplayText(tempOption.text);
      playSound("tick", soundEnabled);

      counter++;
      if (counter < maxCycles) {
        animationRef.current = setTimeout(runCycle, intervalTime + counter * 6);
      } else {
        // Final pick strictly guaranteed non-repeating
        const finalOption = generateRandomOption(selectedCategory, true, drawnItems);
        setDisplayText(finalOption.text);
        setCurrentResult(finalOption);
        setIsSpinning(false);

        // Sound & Confetti
        playSound("tada", soundEnabled);
        fireConfetti();

        // Update history
        setHistory((prev) => [
          {
            id: crypto.randomUUID(),
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            category: finalOption.category,
            text: finalOption.text,
          },
          ...prev,
        ]);

        // Mark drawn item/category value and reset list when full set is drawn
        if (finalOption.catKey && finalOption.value) {
          setDrawnItems((prev) => {
            const listKey = finalOption.catKey;
            const currentList = prev[listKey] || [];
            const nextList = [...currentList, finalOption.value];

            let totalItems = 0;
            if (listKey === "colors") totalItems = COLORS.length;
            else if (listKey === "months") totalItems = MONTHS.length;
            else if (listKey === "letters") totalItems = ALPHABET.length;
            else if (listKey === "travels") totalItems = TRAVEL_MODES.length;
            else if (listKey === "custom") totalItems = (customRules.length > 0 ? customRules.length : 1);

            if (nextList.length >= totalItems) {
              return {
                ...prev,
                [listKey]: [],
              };
            }

            return {
              ...prev,
              [listKey]: nextList,
            };
          });
        }

        // If student pick, mark them as drawn
        if (finalOption.pickedStudents) {
          setDrawnStudents((prev) => [...prev, ...finalOption.pickedStudents]);
        }
      }
    };

    runCycle();
  }

  // Drawn names belong to one class. Also stops a draw still running when the
  // class changes or the module closes.
  useEffect(() => {
    setDrawnStudents([]);
    setIsSpinning(false);
    return () => clearTimeout(animationRef.current);
  }, [activeClassId]);

  function handleResetSession() {
    setHistory([]);
    setDrawnStudents([]);
    setDrawnItems({
      colors: [],
      months: [],
      letters: [],
      travels: [],
      custom: [],
    });
    setCurrentResult(null);
    setDisplayText("Hvem får gå først?");
  }

  function handleAddRule(e) {
    e.preventDefault();
    if (!newRuleInput.trim()) return;
    addCustomRule(newRuleInput);
    setNewRuleInput("");
  }

  function getCategoryDrawnCount(catId) {
    if (catId === "color") return drawnItems.colors.length;
    if (catId === "birthday") return drawnItems.months.length;
    if (catId === "letter") return drawnItems.letters.length;
    if (catId === "travel") return drawnItems.travels.length;
    if (catId === "custom") return drawnItems.custom.length;
    if (catId === "students") return drawnStudents.length;
    return 0;
  }

  const landed = currentResult && !isSpinning && displayText === currentResult.text;

  return (
    <ModulePage
      title="Byebye!"
      width="full"
      fill
      hideHeader={presenting}
      actions={
        <>
          <button type="button" onClick={() => setShowSettingsModal(true)} className="btn">
            <Settings className="size-5" aria-hidden="true" />
            Egne regler ({customRules.length})
          </button>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-expanded={showHistory}
            className="btn"
          >
            <History className="size-5" aria-hidden="true" />
            {showHistory ? "Skjul historikk" : "Vis historikk"}
          </button>
        </>
      }
      className="gap-5 @min-[60rem]:flex-row"
    >
      {!presenting && (
        <div className="flex shrink-0 flex-wrap gap-2 overflow-y-auto @min-[60rem]:w-60 @min-[60rem]:flex-col @min-[60rem]:flex-nowrap">
          {CATEGORY_OPTIONS.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            const count = getCategoryDrawnCount(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                disabled={isSpinning}
                aria-pressed={isSelected}
                className={`flex cursor-pointer items-center gap-3 rounded-box border-2 bg-base-100 p-2 pr-4 text-left transition-colors disabled:cursor-default ${
                  isSelected ? "border-primary" : "border-base-300 hover:border-primary"
                }`}
              >
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-field ${ACCENT_FILL[cat.accent]}`}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg leading-tight font-bold">
                    {cat.label}
                  </span>
                  {count > 0 && (
                    <span className="block text-ink-muted">
                      {count}
                      {cat.total ? ` av ${cat.total}` : ""} trukket
                    </span>
                  )}
                </span>
              </button>
            );
          })}

          {selectedCategory === "students" && (
            <div className="flex flex-col gap-2 p-2">
              <span className="text-lg">
                {remainingStudents.length} av {activeClass.students.length} igjen. Antall om gangen:
              </span>
              <div className="join">
                {[1, 2, 3].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setStudentBatchSize(num)}
                    disabled={isSpinning}
                    aria-pressed={studentBatchSize === num}
                    className={`btn join-item flex-1 ${studentBatchSize === num ? "btn-secondary" : ""}`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5">
        <div
          aria-live={isSpinning ? "off" : "polite"}
          className={`flex min-h-0 flex-1 flex-col gap-4 rounded-box border p-[min(3cqw,4cqh)] shadow-clay ${
            landed
              ? "border-primary bg-primary text-primary-content"
              : "border-base-300 bg-base-100 text-primary"
          }`}
        >
          <p className="flex h-10 shrink-0 items-center justify-center gap-3 text-2xl font-semibold">
            {landed && currentResult.colorHex && (
              <span
                className="size-9 rounded-full border-2 border-primary-content"
                style={{ backgroundColor: currentResult.colorHex }}
                aria-hidden="true"
              />
            )}
            {landed && currentResult.category}
          </p>
          <div className="min-h-0 flex-1">
            <FitText
              hold={isSpinning}
              maxRatio={landed || isSpinning ? 0.6 : 0.3}
              className={landed ? "animate-pop-in" : ""}
            >
              {displayText}
            </FitText>
          </div>
        </div>

        <button
          type="button"
          disabled={isSpinning}
          onClick={startSpin}
          className="btn mx-auto min-w-72 shrink-0 text-2xl btn-xl btn-primary"
        >
          <Shuffle className="size-7" aria-hidden="true" />
          {isSpinning ? "Trekker…" : "Trekk hvem som får gå"}
        </button>
      </div>

      {showHistory && !presenting && (
        <aside className="flex max-h-[35%] min-h-0 w-full shrink-0 flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay @min-[60rem]:max-h-none @min-[60rem]:w-80 @min-[120rem]:w-[32rem]">
          <div className="flex min-h-11 shrink-0 items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-bold">Trukket i dag</h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleResetSession}
                disabled={isSpinning}
                className="btn btn-ghost"
              >
                <RotateCcw className="size-5" aria-hidden="true" />
                Nullstill
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-lg text-ink-muted">Ingen har fått gå hjem ennå.</p>
          ) : (
            <ol className="min-h-0 flex-1 divide-y divide-base-300 overflow-y-auto">
              {history.map((item) => (
                <li key={item.id} className="flex items-baseline justify-between gap-3 py-2 text-lg">
                  <span className="min-w-0 break-words">{item.text}</span>
                  <span className="shrink-0 text-base text-ink-muted">{item.time}</span>
                </li>
              ))}
            </ol>
          )}
          {selectedCategory === "students" && remainingStudents.length > 0 && (
            <p className="max-h-[40%] shrink-0 overflow-y-auto border-t border-base-300 pt-3">
              <strong>Ikke trukket:</strong> {remainingStudents.join(", ")}
            </p>
          )}
        </aside>
      )}

      {showSettingsModal && (
        <Modal
          title="Egne regler"
          icon={Settings}
          size="lg"
          onClose={() => setShowSettingsModal(false)}
          actions={
            <>
              <button type="button" onClick={resetCustomRules} className="btn mr-auto btn-ghost">
                Tilbakestill til standardregler
              </button>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="btn btn-primary"
              >
                Ferdig
              </button>
            </>
          }
        >
          <form onSubmit={handleAddRule} className="mb-4 flex gap-2">
            <input
              type="text"
              value={newRuleInput}
              onChange={(e) => setNewRuleInput(e.target.value)}
              placeholder="De som har ryddet opp etter seg!"
              aria-label="Ny regel"
              className="input min-w-0 flex-1 text-base"
            />
            <button type="submit" disabled={!newRuleInput.trim()} className="btn">
              <Plus className="size-5" aria-hidden="true" />
              Legg til
            </button>
          </form>
          {customRules.length === 0 ? (
            <p className="text-lg text-ink-muted">Ingen egne regler ennå.</p>
          ) : (
            <ul className="divide-y divide-base-300">
              {customRules.map((rule, idx) => (
                <li key={rule} className="flex items-center justify-between gap-3 py-1 text-lg">
                  <span className="min-w-0 break-words">{rule}</span>
                  <button
                    type="button"
                    onClick={() => removeCustomRule(idx)}
                    aria-label={`Fjern regelen ${rule}`}
                    className="btn btn-square btn-ghost hover:text-error"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </ModulePage>
  );
}
