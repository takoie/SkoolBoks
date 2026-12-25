import { useState } from "react";
import { Grid3x3, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";
import Modal from "../../components/ui/Modal";

function QuizList({ onEdit, onPlay }) {
  const quizzes = useAppStore((s) => s.quizzes);
  const createQuiz = useAppStore((s) => s.createQuiz);
  const deleteQuiz = useAppStore((s) => s.deleteQuiz);
  const [deleting, setDeleting] = useState(null);

  const list = Object.values(quizzes);

  function handleNewQuiz() {
    const name = `Quiz ${list.length + 1}`;
    const id = createQuiz(name);
    onEdit(id);
  }

  const newQuizButton = (
    <button type="button" onClick={handleNewQuiz} className="btn btn-primary">
      <Plus className="size-5" aria-hidden="true" />
      Ny quiz
    </button>
  );

  return (
    <ModulePage title="Jeopardy" actions={list.length > 0 && newQuizButton}>
      {list.length === 0 ? (
        <div className="m-auto flex flex-col items-center gap-4 text-center">
          <span className="grid size-20 place-items-center rounded-box bg-accent-sky text-accent-ink">
            <Grid3x3 className="size-10" aria-hidden="true" />
          </span>
          <p className="text-xl text-ink">Du har ingen quizer ennå.</p>
          {newQuizButton}
        </div>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-4">
          {list.map((quiz) => (
            <li
              key={quiz.id}
              className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-bold break-words text-ink">{quiz.name}</h2>
                <p className="text-ink-muted">
                  {quiz.categories.length}{" "}
                  {quiz.categories.length === 1 ? "kategori" : "kategorier"}, {quiz.points.length}{" "}
                  poengnivåer
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPlay(quiz.id)}
                  className="btn flex-1 btn-primary"
                >
                  <Play className="size-5" aria-hidden="true" />
                  Spill
                </button>
                <button type="button" onClick={() => onEdit(quiz.id)} className="btn">
                  <Pencil className="size-5" aria-hidden="true" />
                  Rediger
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(quiz)}
                  aria-label={`Slett ${quiz.name}`}
                  title="Slett"
                  className="btn btn-square btn-ghost btn-error"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleting && (
        <Modal
          title="Slette quizen?"
          size="sm"
          onClose={() => setDeleting(null)}
          actions={
            <>
              <button type="button" onClick={() => setDeleting(null)} className="btn">
                Avbryt
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteQuiz(deleting.id);
                  setDeleting(null);
                }}
                className="btn btn-error"
              >
                Slett
              </button>
            </>
          }
        >
          <p className="text-lg">
            «{deleting.name}» og alle spørsmålene i den blir borte for godt.
          </p>
        </Modal>
      )}
    </ModulePage>
  );
}

export default QuizList;
