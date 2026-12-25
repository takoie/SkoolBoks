import { useEffect, useState } from "react";
import { House, Shrink } from "lucide-react";
import { setPresenting } from "../lib/appWindow";
import { useAppStore } from "../store/useAppStore";

const VISIBLE_MS = 2500;

/** The only app menu while presenting. Appears on mouse move or touch, then
    gets out of the way again. */
export default function PresentationControls() {
  const activeModule = useAppStore((s) => s.activeModule);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let timer = setTimeout(() => setVisible(false), VISIBLE_MS);
    function wake() {
      setVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(false), VISIBLE_MS);
    }
    const events = ["pointermove", "pointerdown", "focusin"];
    events.forEach((name) => window.addEventListener(name, wake));
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, wake));
    };
  }, []);

  return (
    <div
      className={`fixed top-2 right-2 z-[150] flex gap-1 rounded-box bg-neutral/95 p-1 text-white shadow-xl transition-opacity duration-300 focus-within:pointer-events-auto focus-within:opacity-100 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {activeModule !== "dashboard" && (
        <button
          type="button"
          onClick={() => setActiveModule("dashboard")}
          className="btn btn-sm border-0 bg-transparent text-white shadow-none hover:bg-white/15"
        >
          <House className="size-4" aria-hidden="true" />
          Dashbord
        </button>
      )}
      <button
        type="button"
        onClick={() => setPresenting(false)}
        className="btn btn-sm border-0 bg-transparent text-white shadow-none hover:bg-white/15"
      >
        <Shrink className="size-4" aria-hidden="true" />
        Avslutt fullskjerm
        <kbd className="opacity-70">Esc</kbd>
      </button>
    </div>
  );
}
