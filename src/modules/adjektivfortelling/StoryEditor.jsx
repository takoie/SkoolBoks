import { useRef } from "react";
import { Play, Plus } from "lucide-react";
import ModulePage from "../../components/ui/ModulePage";
import { useAppStore } from "../../store/useAppStore";
import {
  WORD_TYPES,
  TYPE_COLORS,
  parseSlots,
  insertMarker,
  splitMarkerSegments,
} from "../../lib/adjectiveStory";

const EDITOR_BOX_CLASSES =
  "h-[max(18rem,50cqh)] w-full overflow-y-scroll whitespace-pre-wrap p-4 font-body text-xl leading-relaxed wrap-break-word";

function StoryEditor({ storyId, onBack, onCollect }) {
  const story = useAppStore((s) => s.adjectiveStories[storyId]);
  const updateAdjectiveStory = useAppStore((s) => s.updateAdjectiveStory);
  const textareaRef = useRef(null);
  const backdropRef = useRef(null);

  if (!story) return null;

  const slots = parseSlots(story.text);
  const canCollect = slots.length > 0;
  const counts = WORD_TYPES.map(({ type, label }) => ({
    label,
    count: slots.filter((s) => s.type === type).length,
  })).filter((c) => c.count > 0);

  function handleInsert(type) {
    const el = textareaRef.current;
    const cursorPos = el ? el.selectionStart : story.text.length;
    const { text, cursorPos: newPos } = insertMarker(story.text, cursorPos, type);
    updateAdjectiveStory(storyId, { text });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(newPos, newPos);
    });
  }

  function handleScroll(e) {
    if (backdropRef.current) {
      backdropRef.current.scrollTop = e.target.scrollTop;
      backdropRef.current.scrollLeft = e.target.scrollLeft;
    }
  }

  return (
    <ModulePage
      title="Rediger historie"
      onBack={onBack}
      backLabel="Tilbake til historiene"
      width="narrow"
      actions={
        <button
          type="button"
          onClick={onCollect}
          disabled={!canCollect}
          className="btn btn-primary"
        >
          <Play className="size-5 fill-current" aria-hidden="true" />
          Samle ord
        </button>
      }
      className="gap-5"
    >
      <label>
        <span className="mb-1 block font-semibold">Tittel</span>
        <input
          value={story.title}
          onChange={(e) => updateAdjectiveStory(storyId, { title: e.target.value })}
          className="input input-lg w-full font-bold"
        />
      </label>

      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="mr-2 font-semibold">Sett inn hull:</span>
          {WORD_TYPES.map(({ type, label }) => (
            <button key={type} type="button" onClick={() => handleInsert(type)} className="btn">
              <Plus className="size-5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-box border-2 border-base-300 bg-base-100 focus-within:border-primary">
          {/* Must wrap exactly like the textarea above it, so only colours may differ. */}
          <div
            ref={backdropRef}
            aria-hidden="true"
            className={`${EDITOR_BOX_CLASSES} pointer-events-none`}
          >
            {splitMarkerSegments(story.text).map((seg, i) => (
              <span
                key={i}
                className={
                  seg.type
                    ? `rounded ${TYPE_COLORS[seg.type].bg} ${TYPE_COLORS[seg.type].text}`
                    : undefined
                }
              >
                {seg.text}
              </span>
            ))}
            {/* Trailing space so a newline at the very end still contributes height */}
            {story.text.endsWith("\n") && " "}
          </div>
          <textarea
            ref={textareaRef}
            value={story.text}
            onChange={(e) => updateAdjectiveStory(storyId, { text: e.target.value })}
            onScroll={handleScroll}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            aria-label="Historien"
            placeholder="Skriv eller lim inn historien. Sett inn hull der klassen skal finne ord."
            className={`${EDITOR_BOX_CLASSES} absolute inset-0 resize-none bg-transparent text-transparent caret-ink outline-none placeholder:text-ink-muted`}
          />
        </div>

        <p className="mt-2 text-ink-muted">
          {slots.length === 0
            ? "Ingen hull ennå."
            : `${slots.length} ord å fylle inn: ${counts
                .map((c) => `${c.count} ${c.label.toLowerCase()}`)
                .join(", ")}.`}
        </p>
      </div>
    </ModulePage>
  );
}

export default StoryEditor;
