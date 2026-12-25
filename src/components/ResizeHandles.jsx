import { appWindow } from "../lib/appWindow";

const EDGES = [
  { direction: "North", className: "top-0 left-2 right-2 h-1 cursor-ns-resize" },
  { direction: "South", className: "bottom-0 left-2 right-2 h-1 cursor-ns-resize" },
  { direction: "West", className: "left-0 top-2 bottom-2 w-1 cursor-ew-resize" },
  { direction: "East", className: "right-0 top-2 bottom-2 w-1 cursor-ew-resize" },
  { direction: "NorthWest", className: "top-0 left-0 h-2 w-2 cursor-nwse-resize" },
  { direction: "SouthEast", className: "bottom-0 right-0 h-2 w-2 cursor-nwse-resize" },
  { direction: "NorthEast", className: "top-0 right-0 h-2 w-2 cursor-nesw-resize" },
  { direction: "SouthWest", className: "bottom-0 left-0 h-2 w-2 cursor-nesw-resize" },
];

/** Drag edges for the borderless window. Not rendered while maximized or
    presenting, where they would only cover the close button and scrollbar. */
function ResizeHandles() {
  return EDGES.map(({ direction, className }) => (
    <div
      key={direction}
      className={`fixed z-[300] ${className}`}
      onMouseDown={() => appWindow?.startResizeDragging(direction)}
    />
  ));
}

export default ResizeHandles;
