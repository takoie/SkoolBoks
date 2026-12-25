import { Trash2, Plus } from "lucide-react";
import ModulePage from "../../components/ui/ModulePage";
import { useAppStore } from "../../store/useAppStore";
import { parseSlots } from "../../lib/adjectiveStory";

function StoryList({ onOpen }) {
  const stories = useAppStore((s) => s.adjectiveStories);
  const createAdjectiveStory = useAppStore((s) => s.createAdjectiveStory);
  const deleteAdjectiveStory = useAppStore((s) => s.deleteAdjectiveStory);

  const list = Object.values(stories).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  function handleNewStory() {
    const title = `Historie ${list.length + 1}`;
    const id = createAdjectiveStory(title);
    onOpen(id);
  }

  function handleDelete(story) {
    if (!window.confirm(`Er du sikker på at du vil slette «${story.title}»?`)) return;
    deleteAdjectiveStory(story.id);
  }

  return (
    <ModulePage
      title="Ordklassefortelling"
      actions={
        <button type="button" onClick={handleNewStory} className="btn btn-primary">
          <Plus className="size-5" aria-hidden="true" />
          Ny historie
        </button>
      }
    >
      {list.length === 0 ? (
        <p className="rounded-box border-2 border-dashed border-base-300 p-12 text-center text-lg text-ink-muted">
          Lag en historie med hull, la klassen fylle inn ord, og les resultatet sammen.
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(26rem,100%),1fr))] gap-4">
          {list.map((story) => (
            <li
              key={story.id}
              className="flex items-center gap-2 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
            >
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-heading text-xl font-bold">{story.title}</h2>
                <p className="text-ink-muted">
                  {parseSlots(story.text).length} ord å fylle inn
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(story)}
                aria-label={`Slett ${story.title}`}
                title="Slett"
                className="btn btn-square btn-ghost text-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onOpen(story.id)} className="btn btn-primary">
                Åpne
              </button>
            </li>
          ))}
        </ul>
      )}
    </ModulePage>
  );
}

export default StoryList;
