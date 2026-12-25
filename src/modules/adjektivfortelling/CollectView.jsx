import { useState } from "react";
import { ChevronRight } from "lucide-react";
import ModulePage from "../../components/ui/ModulePage";
import { parseSlots, WORD_TYPES } from "../../lib/adjectiveStory";

const LABEL_BY_TYPE = Object.fromEntries(WORD_TYPES.map((w) => [w.type, w.label]));

function CollectView({ story, onBack, onComplete }) {
  const slots = parseSlots(story.text);
  const [slotIndex, setSlotIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [value, setValue] = useState("");

  const slot = slots[slotIndex];
  const isLast = slotIndex >= slots.length - 1;

  function handleConfirm(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    const nextAnswers = { ...answers, [slot.raw]: trimmed };
    if (isLast) {
      onComplete(nextAnswers);
      return;
    }
    setAnswers(nextAnswers);
    setValue("");
    setSlotIndex((i) => i + 1);
  }

  return (
    <ModulePage
      title={story.title}
      onBack={onBack}
      backLabel="Tilbake til redigering"
      width="full"
      fill
      actions={
        <span className="text-2xl text-ink-muted">
          {slotIndex + 1} av {slots.length}
        </span>
      }
      className="items-center justify-center gap-[5cqh] text-center"
    >
      <h2 className="text-[min(14cqw,28cqh)] leading-none font-extrabold text-primary">
        {LABEL_BY_TYPE[slot.type]}
      </h2>
      <form
        onSubmit={handleConfirm}
        className="flex w-full max-w-[min(90cqw,130cqh)] flex-wrap items-center justify-center gap-4"
      >
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label={LABEL_BY_TYPE[slot.type]}
          autoComplete="off"
          className="input h-[min(16cqw,16cqh)] min-w-60 flex-1 text-center text-[min(7cqw,8cqh)] font-semibold"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="btn h-[min(16cqw,16cqh)] btn-xl btn-primary"
        >
          {isLast ? "Les historien" : "Neste"}
          <ChevronRight className="size-7" aria-hidden="true" />
        </button>
      </form>
    </ModulePage>
  );
}

export default CollectView;
