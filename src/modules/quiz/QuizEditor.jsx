import { Play, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";

function makeId() {
  return crypto.randomUUID();
}

function QuizEditor({ quizId, onDone, onPlay }) {
  const quiz = useAppStore((s) => s.quizzes[quizId]);
  const updateQuiz = useAppStore((s) => s.updateQuiz);

  if (!quiz) {
    return (
      <ModulePage title="Jeopardy" onBack={onDone} backLabel="Tilbake til quizlisten">
        <p className="text-lg text-ink-muted">Fant ikke quizen.</p>
      </ModulePage>
    );
  }

  function setCell(catId, pointId, partial) {
    const key = `${catId}-${pointId}`;
    updateQuiz(quizId, {
      cells: {
        ...quiz.cells,
        [key]: { ...quiz.cells[key], ...partial },
      },
    });
  }

  function addCategory() {
    updateQuiz(quizId, {
      categories: [
        ...quiz.categories,
        { id: makeId(), name: `Kategori ${quiz.categories.length + 1}` },
      ],
    });
  }

  function removeCategory(catId) {
    const cells = { ...quiz.cells };
    Object.keys(cells)
      .filter((k) => k.startsWith(`${catId}-`))
      .forEach((k) => delete cells[k]);
    updateQuiz(quizId, {
      categories: quiz.categories.filter((c) => c.id !== catId),
      cells,
    });
  }

  function renameCategory(catId, name) {
    updateQuiz(quizId, {
      categories: quiz.categories.map((c) =>
        c.id === catId ? { ...c, name } : c
      ),
    });
  }

  function addPointLevel() {
    const maxValue = quiz.points.reduce((m, p) => Math.max(m, p.value), 0);
    updateQuiz(quizId, {
      points: [...quiz.points, { id: makeId(), value: maxValue + 100 }],
    });
  }

  function removePointLevel(pointId) {
    const cells = { ...quiz.cells };
    Object.keys(cells)
      .filter((k) => k.endsWith(`-${pointId}`))
      .forEach((k) => delete cells[k]);
    updateQuiz(quizId, {
      points: quiz.points.filter((p) => p.id !== pointId),
      cells,
    });
  }

  function renamePointValue(pointId, value) {
    updateQuiz(quizId, {
      points: quiz.points.map((p) =>
        p.id === pointId ? { ...p, value } : p
      ),
    });
  }

  return (
    <ModulePage
      title="Rediger quiz"
      onBack={onDone}
      backLabel="Tilbake til quizlisten"
      width="full"
      actions={
        <>
          <button type="button" onClick={addCategory} className="btn">
            <Plus className="size-5" aria-hidden="true" />
            Kategori
          </button>
          <button type="button" onClick={addPointLevel} className="btn">
            <Plus className="size-5" aria-hidden="true" />
            Poengnivå
          </button>
          <button type="button" onClick={onPlay} className="btn btn-primary">
            <Play className="size-5" aria-hidden="true" />
            Spill
          </button>
        </>
      }
    >
      <label className="mb-4 flex max-w-2xl flex-col gap-1 font-semibold text-ink">
        Navn på quizen
        <input
          value={quiz.name}
          onChange={(e) => updateQuiz(quizId, { name: e.target.value })}
          className="input input-lg w-full font-heading font-bold"
        />
      </label>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100 p-3 shadow-clay">
        <table className="w-full border-separate border-spacing-2">
          <thead>
            <tr>
              <th scope="col" className="w-0 text-left font-heading text-ink-muted">
                Poeng
              </th>
              {quiz.categories.map((cat) => (
                <th key={cat.id} scope="col" className="min-w-60">
                  <div className="flex items-center gap-1">
                    <input
                      value={cat.name}
                      onChange={(e) => renameCategory(cat.id, e.target.value)}
                      aria-label="Kategorinavn"
                      className="input min-w-0 flex-1 text-center font-heading text-lg font-bold"
                    />
                    {quiz.categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCategory(cat.id)}
                        aria-label={`Fjern ${cat.name}`}
                        title="Fjern kategorien"
                        className="btn btn-square btn-ghost btn-error"
                      >
                        <Trash2 className="size-5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quiz.points.map((point) => (
              <tr key={point.id}>
                <td className="align-top">
                  <div className="flex flex-col items-center gap-1">
                    <input
                      type="number"
                      value={point.value}
                      onChange={(e) => {
                        const parsed = Number(e.target.value);
                        if (Number.isFinite(parsed)) {
                          renamePointValue(point.id, parsed);
                        }
                      }}
                      aria-label="Poeng"
                      className="input w-24 text-center font-heading text-lg font-bold"
                    />
                    {quiz.points.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePointLevel(point.id)}
                        aria-label={`Fjern poengnivå ${point.value}`}
                        title="Fjern poengnivået"
                        className="btn btn-square btn-ghost btn-error"
                      >
                        <Trash2 className="size-5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </td>
                {quiz.categories.map((cat) => {
                  const key = `${cat.id}-${point.id}`;
                  const cell = quiz.cells[key] ?? { question: "", answer: "" };
                  const cellLabel = `${cat.name} ${point.value}`;
                  return (
                    <td key={key} className="align-top">
                      <textarea
                        value={cell.question}
                        onChange={(e) =>
                          setCell(cat.id, point.id, {
                            question: e.target.value,
                          })
                        }
                        placeholder="Spørsmål"
                        aria-label={`Spørsmål, ${cellLabel}`}
                        rows={2}
                        className="textarea mb-2 w-full text-base"
                      />
                      <textarea
                        value={cell.answer}
                        onChange={(e) =>
                          setCell(cat.id, point.id, { answer: e.target.value })
                        }
                        placeholder="Svar"
                        aria-label={`Svar, ${cellLabel}`}
                        rows={2}
                        className="textarea w-full textarea-success text-base"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ModulePage>
  );
}

export default QuizEditor;
