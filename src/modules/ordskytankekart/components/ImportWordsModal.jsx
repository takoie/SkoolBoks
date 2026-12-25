import { useState } from "react";
import { FileText } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import { useOrdskyStore } from "../store/useOrdskyStore";
import {
  parseWordList,
  layoutCloud,
  layoutCircle,
  layoutGrid,
  layoutTree,
} from "../utils/layoutAlgorithms";
import { getFitView } from "../utils/geometry";

const LAYOUTS = [
  { id: "cloud", label: "Sentral klynge", apply: layoutCloud },
  { id: "tree", label: "Trestruktur", apply: layoutTree },
  { id: "circle", label: "Sirkel", apply: layoutCircle },
  { id: "grid", label: "Rutenett", apply: layoutGrid },
];

/** Without `session` the words go into a new mind map. */
export default function ImportWordsModal({ session, onClose }) {
  const [inputText, setInputText] = useState("");
  const [layoutId, setLayoutId] = useState("cloud");
  const [replaceExisting, setReplaceExisting] = useState(false);
  const importNodes = useOrdskyStore((s) => s.importNodes);
  const createSession = useOrdskyStore((s) => s.createSession);
  const setViewState = useOrdskyStore((s) => s.setViewState);

  const parsedNodes = parseWordList(inputText);
  const hasExisting = Boolean(session?.nodes.length);

  function handleImport() {
    const placed = LAYOUTS.find((l) => l.id === layoutId).apply(parsedNodes);
    if (!session) {
      createSession("Ordliste", "Generelt", placed);
    } else if (replaceExisting || !hasExisting) {
      importNodes(placed, layoutId, true);
    } else {
      const lowest = Math.max(...session.nodes.map((n) => n.y));
      const highest = Math.min(...placed.map((n) => n.y));
      const offset = lowest - highest + 120;
      importNodes(
        placed.map((n) => ({ ...n, y: n.y + offset })),
        layoutId,
        false
      );
    }
    // Roughly the size of the canvas, which may not be on screen yet.
    const { nodes } = useOrdskyStore.getState().getActiveSession();
    setViewState(getFitView(nodes, window.innerWidth - 60, window.innerHeight - 240));
    onClose();
  }

  return (
    <Modal
      title="Importer ordliste"
      icon={FileText}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="button"
            disabled={parsedNodes.length === 0}
            onClick={handleImport}
            className="btn btn-primary"
          >
            {parsedNodes.length > 0 ? `Legg inn ${parsedNodes.length} ord` : "Legg inn"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <label className="block">
          <span className="mb-1 block font-semibold">Ord, delt med komma eller linjeskift</span>
          <textarea
            rows={5}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={"Fotosyntese\nKlorofyll, sollys, vann, oksygen"}
            autoFocus
            className="textarea w-full"
          />
          <span className="mt-1 block text-ink-muted">Ord som går igjen, blir større.</span>
        </label>

        <fieldset>
          <legend className="mb-1 font-semibold">Oppstilling</legend>
          <div className="grid grid-cols-2 gap-2">
            {LAYOUTS.map((layout) => (
              <button
                key={layout.id}
                type="button"
                aria-pressed={layoutId === layout.id}
                onClick={() => setLayoutId(layout.id)}
                className={`btn ${layoutId === layout.id ? "btn-primary" : ""}`}
              >
                {layout.label}
              </button>
            ))}
          </div>
        </fieldset>

        {hasExisting && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
              className="checkbox"
            />
            Erstatt ordene som er på tavlen
          </label>
        )}
      </div>
    </Modal>
  );
}
