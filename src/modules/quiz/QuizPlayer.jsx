import { useState } from "react";
import {
  Eye,
  EyeOff,
  Grid3x3,
  Minus,
  Plus,
  RotateCcw,
  UserPlus,
  X,
} from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { playSound } from "../../lib/sound";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import FitText from "../../components/ui/FitText";

function makeInitialBoard(quiz) {
  const board = {};
  if (!quiz) return board;
  quiz.categories.forEach((cat) => {
    quiz.points.forEach((point) => {
      board[`${cat.id}-${point.id}`] = { used: false };
    });
  });
  return board;
}

const TEAM_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function nextTeamName(existingCount) {
  const label =
    existingCount < TEAM_LETTERS.length
      ? TEAM_LETTERS[existingCount]
      : existingCount + 1;
  return `Lag ${label}`;
}

function makeInitialTeams() {
  return [
    { id: "a", name: "Lag A", score: 0 },
    { id: "b", name: "Lag B", score: 0 },
  ];
}

function QuizPlayer({ quizId, onDone }) {
  const quiz = useAppStore((s) => s.quizzes[quizId]);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const presenting = usePresenting();
  const [board, setBoard] = useState(() => makeInitialBoard(quiz));
  const [teams, setTeams] = useState(makeInitialTeams);
  const [activeCell, setActiveCell] = useState(null);
  const [answerVisible, setAnswerVisible] = useState(false);

  if (!quiz) {
    return (
      <ModulePage title="Jeopardy" onBack={onDone} backLabel="Tilbake til quizlisten">
        <p className="text-lg text-ink-muted">Fant ikke quizen.</p>
      </ModulePage>
    );
  }

  function openCell(catId, pointId) {
    const key = `${catId}-${pointId}`;
    if (board[key].used) return;
    setActiveCell({ catId, pointId });
    setAnswerVisible(false);
    playSound("ding", soundEnabled);
  }

  function closeCell() {
    if (activeCell) {
      const key = `${activeCell.catId}-${activeCell.pointId}`;
      setBoard((b) => ({ ...b, [key]: { ...b[key], used: true } }));
    }
    setActiveCell(null);
  }

  function adjustScore(teamId, delta) {
    setTeams((ts) =>
      ts.map((t) => (t.id === teamId ? { ...t, score: t.score + delta } : t))
    );
    playSound("tick", soundEnabled);
  }

  function addTeam() {
    setTeams((ts) => [
      ...ts,
      { id: `team-${Date.now()}`, name: nextTeamName(ts.length), score: 0 },
    ]);
  }

  function removeTeam(teamId) {
    setTeams((ts) => (ts.length > 1 ? ts.filter((t) => t.id !== teamId) : ts));
  }

  function renameTeam(teamId, name) {
    setTeams((ts) =>
      ts.map((t) => (t.id === teamId ? { ...t, name } : t))
    );
  }

  function resetBoard() {
    setBoard(makeInitialBoard(quiz));
    setTeams((ts) => ts.map((t) => ({ ...t, score: 0 })));
    setActiveCell(null);
  }

  const activePoint = activeCell
    ? quiz.points.find((p) => p.id === activeCell.pointId)
    : null;
  const activeCategory = activeCell
    ? quiz.categories.find((c) => c.id === activeCell.catId)
    : null;
  const activeCellData = activeCell
    ? quiz.cells[`${activeCell.catId}-${activeCell.pointId}`] ?? {
        question: "",
        answer: "",
      }
    : null;

  // Sizes follow whichever runs out first: column width or row height.
  const rowCount = quiz.points.length + 1;
  const cellFont = `max(1.25rem, min(${32 / quiz.categories.length}cqw, ${48 / rowCount}cqh))`;
  const headFont = `max(1rem, min(${11 / quiz.categories.length}cqw, ${17 / rowCount}cqh))`;

  return (
    <ModulePage
      title={quiz.name}
      onBack={activeCell ? closeCell : onDone}
      backLabel={activeCell ? "Tilbake til brettet" : "Tilbake til quizlisten"}
      width="full"
      fill
      hideHeader={presenting}
      className="gap-3"
      actions={
        !activeCell && (
          <>
            <button type="button" onClick={addTeam} className="btn">
              <UserPlus className="size-5" aria-hidden="true" />
              Legg til lag
            </button>
            <button type="button" onClick={resetBoard} className="btn">
              <RotateCcw className="size-5" aria-hidden="true" />
              Nullstill brettet
            </button>
          </>
        )
      }
    >
      {activeCell ? (
        <section className="flex min-h-0 flex-1 animate-fade-in flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-[min(2cqw,3cqh)] shadow-clay">
          <h2 className="shrink-0 text-center text-[max(1.25rem,min(2.4cqw,4cqh))] leading-tight font-bold text-primary">
            {activeCategory.name}, {activePoint.value} poeng
          </h2>
          <FitText max={12} className="text-ink">
            {activeCellData.question || "Ingen spørsmål skrevet inn."}
          </FitText>
          {answerVisible && (
            <FitText
              max={8}
              boxClassName="animate-pop-in rounded-box bg-success p-3"
              className="text-success-content"
            >
              {activeCellData.answer || "Ingen fasit skrevet inn."}
            </FitText>
          )}
          <div className="flex shrink-0 flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setAnswerVisible((v) => !v)}
              className={`btn btn-lg ${answerVisible ? "" : "btn-primary"}`}
            >
              {answerVisible ? (
                <EyeOff className="size-6" aria-hidden="true" />
              ) : (
                <Eye className="size-6" aria-hidden="true" />
              )}
              {answerVisible ? "Skjul svar" : "Vis svar"}
            </button>
            <button
              type="button"
              onClick={closeCell}
              className={`btn btn-lg ${answerVisible ? "btn-primary" : ""}`}
            >
              <Grid3x3 className="size-6" aria-hidden="true" />
              Til brettet
            </button>
          </div>
        </section>
      ) : (
        <div
          className="grid min-h-0 flex-1 gap-[min(0.75rem,1.4cqh)] overflow-y-auto"
          style={{
            gridTemplateColumns: `repeat(${quiz.categories.length}, minmax(0, 1fr))`,
            gridTemplateRows: `minmax(2.75rem, 0.8fr) repeat(${quiz.points.length}, minmax(2.75rem, 1fr))`,
          }}
        >
          {quiz.categories.map((cat) => (
            <div
              key={cat.id}
              className="grid min-h-0 place-items-center overflow-hidden rounded-box bg-neutral px-2 text-center font-heading leading-tight font-bold text-neutral-content"
              style={{ fontSize: headFont }}
              title={cat.name}
            >
              <span className="line-clamp-2 max-w-full break-words">{cat.name}</span>
            </div>
          ))}

          {quiz.points.map((point) =>
            quiz.categories.map((cat) => {
              const key = `${cat.id}-${point.id}`;
              const used = board[key]?.used;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={used}
                  onClick={() => openCell(cat.id, point.id)}
                  aria-label={`${cat.name}, ${point.value} poeng${used ? ", brukt" : ""}`}
                  className={`min-h-0 rounded-box font-heading leading-none font-extrabold transition-[background-color,transform] duration-150 ${
                    used
                      ? "cursor-default border border-dashed border-base-300"
                      : "cursor-pointer bg-primary text-primary-content shadow-clay hover:bg-primary-hover active:scale-[0.97]"
                  }`}
                  style={{ fontSize: cellFont }}
                >
                  {used ? "" : point.value}
                </button>
              );
            })
          )}
        </div>
      )}

      <ul className="flex shrink-0 flex-wrap justify-center gap-3" aria-label="Lag og poeng">
        {teams.map((t) => (
          <li
            key={t.id}
            className="flex min-w-60 flex-1 items-center gap-2 rounded-box border border-base-300 bg-base-100 px-3 py-1.5 shadow-clay"
          >
            {activeCell && (
              <button
                type="button"
                onClick={() => adjustScore(t.id, -activePoint.value)}
                aria-label={`Trekk ${activePoint.value} poeng fra ${t.name}`}
                className="btn btn-square btn-soft btn-error"
              >
                <Minus className="size-6" aria-hidden="true" />
              </button>
            )}
            {activeCell || presenting ? (
              <span className="min-w-0 flex-1 truncate font-heading text-xl font-bold text-ink">
                {t.name}
              </span>
            ) : (
              <input
                type="text"
                value={t.name}
                onChange={(e) => renameTeam(t.id, e.target.value)}
                aria-label="Lagnavn"
                className="input min-w-0 flex-1 input-ghost px-1 font-heading text-xl font-bold"
              />
            )}
            <span className="font-heading text-3xl font-extrabold text-ink tabular-nums">
              {t.score}
            </span>
            {activeCell ? (
              <button
                type="button"
                onClick={() => adjustScore(t.id, activePoint.value)}
                aria-label={`Gi ${activePoint.value} poeng til ${t.name}`}
                className="btn btn-square btn-success"
              >
                <Plus className="size-6" aria-hidden="true" />
              </button>
            ) : (
              teams.length > 1 &&
              !presenting && (
                <button
                  type="button"
                  onClick={() => removeTeam(t.id)}
                  aria-label={`Fjern ${t.name}`}
                  className="btn btn-square btn-ghost"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              )
            )}
          </li>
        ))}
      </ul>
    </ModulePage>
  );
}

export default QuizPlayer;
