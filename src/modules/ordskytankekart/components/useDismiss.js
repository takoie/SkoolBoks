import { useEffect, useRef } from "react";

/** Closes a menu on Escape or a press outside it. Escape does not reach the app. */
export function useDismiss(ref, isOpen, onClose) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;
    function handlePointerDown(e) {
      if (!ref.current?.contains(e.target)) onCloseRef.current();
    }
    function handleKeyDown(e) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onCloseRef.current();
    }
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [ref, isOpen]);
}
