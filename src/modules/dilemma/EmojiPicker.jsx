import { useState } from "react";
import { Smile } from "lucide-react";
import Modal from "../../components/ui/Modal";

const EMOJI_CATEGORIES = [
  {
    name: "Piler og hender",
    emojis: ["👈", "👉", "👍", "👎", "🤝", "🙌", "👋", "✌️", "🤞", "👊", "🧠", "💡", "❓", "❗", "⚖️"],
  },
  {
    name: "Aktivitet og ting",
    emojis: ["🚀", "🏰", "⚽", "🎮", "📚", "✏️", "🎨", "🎵", "🏆", "🚗", "🚆", "🤖", "🛡️", "♻️", "🛍️", "🎯", "🎲", "🧩"],
  },
  {
    name: "Mat og drikke",
    emojis: ["🍕", "🌮", "🍔", "🍟", "🍦", "🍎", "🍣", "🍫", "🍩", "🥤", "🍿", "🍉", "🍓", "🥨"],
  },
  {
    name: "Dyr og natur",
    emojis: ["🦅", "🐶", "🐱", "🦁", "🦊", "🐻", "🦄", "🌲", "☀️", "❄️", "🌊", "🔥", "🌈", "⭐", "🍀"],
  },
  {
    name: "Ansikter og humør",
    emojis: ["😊", "😎", "🤔", "🥷", "🥳", "😴", "😍", "😱", "🤩", "😇", "🤠", "🧐", "😈"],
  },
];

export function EmojiPickerModal({ currentEmoji, onSelect, onClose }) {
  const [customEmoji, setCustomEmoji] = useState("");

  function choose(emoji) {
    onSelect(emoji);
    onClose();
  }

  return (
    <Modal
      title="Velg emoji"
      icon={Smile}
      onClose={onClose}
      actions={
        currentEmoji && (
          <button type="button" onClick={() => choose("")} className="btn btn-soft btn-error">
            Fjern emoji
          </button>
        )
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (customEmoji.trim()) choose(customEmoji.trim());
        }}
        className="join mb-5"
      >
        <input
          type="text"
          value={customEmoji}
          onChange={(e) => setCustomEmoji(e.target.value)}
          placeholder="Lim inn en annen"
          aria-label="Egen emoji"
          className="input join-item w-52"
        />
        <button type="submit" className="btn join-item">
          Bruk
        </button>
      </form>
      <div className="space-y-4">
        {EMOJI_CATEGORIES.map((category) => (
          <section key={category.name}>
            <h3 className="mb-1 font-semibold text-ink-muted">{category.name}</h3>
            <div className="flex flex-wrap gap-1">
              {category.emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => choose(emoji)}
                  aria-pressed={currentEmoji === emoji}
                  className={`btn btn-square text-2xl ${
                    currentEmoji === emoji ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
}
