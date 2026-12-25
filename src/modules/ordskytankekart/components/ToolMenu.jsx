import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useDismiss } from "./useDismiss";

/** Toolbar button with a panel below it. `children` gets a function that closes it. */
export default function ToolMenu({ label, icon: Icon, className = "", children }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const close = () => setIsOpen(false);
  useDismiss(ref, isOpen, close);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="btn px-3"
      >
        <Icon className="size-5" aria-hidden="true" />
        {label}
        <ChevronDown className="size-4" aria-hidden="true" />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 z-30 mt-2 rounded-box border border-base-300 bg-base-100 shadow-xl">
          {children(close)}
        </div>
      )}
    </div>
  );
}

export function ToolMenuItems({ items, onDone }) {
  return (
    <ul className="menu w-60 text-base">
      {items.map(({ label, icon: Icon, isActive, onSelect }) => (
        <li key={label}>
          <button
            type="button"
            onClick={() => {
              onSelect();
              onDone();
            }}
            className={`min-h-11 ${isActive ? "menu-active" : ""}`}
          >
            {Icon && <Icon className="size-5" aria-hidden="true" />}
            {label}
          </button>
        </li>
      ))}
    </ul>
  );
}
