import { ArrowLeft } from "lucide-react";

const WIDTHS = {
  // For forms and text, where long lines are hard to read.
  narrow: "max-w-4xl",
  // For lists and card grids.
  wide: "max-w-[110rem]",
  // For games and displays that should use the whole screen.
  full: "",
};

/**
 * Standard frame for a module view: title row on top, content below.
 *
 * `fill` locks the view to the visible height (nothing scrolls, children use
 * flex-1/min-h-0). Use it for games, timers and displays. Without it the page
 * grows and scrolls as normal, which suits lists and forms.
 *
 * While presenting, the title row leaves room for PresentationControls.
 *
 * `hideHeader` drops the title row, for instance while presenting.
 */
export default function ModulePage({
  title,
  onBack,
  backLabel = "Tilbake",
  actions,
  width = "wide",
  fill = false,
  hideHeader = false,
  className = "",
  children,
}) {
  return (
    <div
      className={`mx-auto flex w-full flex-col gap-5 ${WIDTHS[width]} ${
        fill ? "h-[100cqh] min-h-0" : "flex-1"
      }`}
    >
      {!hideHeader && (
        <div className="flex shrink-0 flex-wrap items-center gap-3 stage:pr-88">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn btn-circle btn-ghost"
              aria-label={backLabel}
              title={backLabel}
            >
              <ArrowLeft className="size-6" aria-hidden="true" />
            </button>
          )}
          <h1 className="min-w-0 flex-1 truncate font-heading text-3xl font-bold text-ink">
            {title}
          </h1>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={`flex min-h-0 flex-1 flex-col ${className}`}>{children}</div>
    </div>
  );
}
