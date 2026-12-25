import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SIZES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

/**
 * Shared dialog: portalled to body, closes on Escape and backdrop click, keeps
 * focus inside. The body scrolls, the title and `actions` stay in view.
 * The top bar stays above it, so the window can still be moved and closed.
 * Omit onClose for a dialog that must be answered.
 */
export default function Modal({
  title,
  icon: Icon,
  onClose,
  actions,
  size = "md",
  className = "",
  children,
}) {
  const boxRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();

  useEffect(() => {
    const previous = document.activeElement;
    const box = boxRef.current;
    if (!box.contains(document.activeElement)) box.focus();

    function handleKeyDown(e) {
      // Only the topmost dialog reacts when several are open.
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs[dialogs.length - 1] !== box) return;

      if (e.key === "Escape" && onCloseRef.current) {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
      } else if (e.key === "Tab") {
        const items = [...box.querySelectorAll(FOCUSABLE)];
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      previous?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/60 p-4 pt-18 stage:pt-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={`flex max-h-full w-full animate-modal-in flex-col rounded-box border border-base-300 bg-base-100 text-base-content shadow-2xl outline-none ${SIZES[size]} ${className}`}
      >
        {title && (
          <div className="flex shrink-0 items-center gap-3 px-6 pt-5 pb-3">
            {Icon && <Icon className="size-6 shrink-0 text-primary" aria-hidden="true" />}
            <h2 id={titleId} className="min-w-0 flex-1 font-heading text-2xl font-bold">
              {title}
            </h2>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="btn btn-circle btn-ghost"
                aria-label="Lukk"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        <div className={`min-h-0 flex-1 overflow-y-auto px-6 pb-6 ${title ? "pt-1" : "pt-6"}`}>
          {children}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-base-300 px-6 py-4">
            {actions}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
