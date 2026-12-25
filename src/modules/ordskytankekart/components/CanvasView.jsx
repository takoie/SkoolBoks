import { useRef, useState } from "react";
import {
  Cable,
  Circle,
  Cloud,
  Download,
  GitFork,
  Grid3x3,
  Image,
  LayoutGrid,
  Maximize,
  Palette,
  Pencil,
  Plus,
  Printer,
  Redo2,
  Shapes,
  Tag,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import ModulePage from "../../../components/ui/ModulePage";
import { useOrdskyStore } from "../store/useOrdskyStore";
import { layoutCircle, layoutCloud, layoutGrid, layoutTree } from "../utils/layoutAlgorithms";
import { exportToPng, exportToSvg, printMindmap } from "../utils/exportUtils";
import { getFitView } from "../utils/geometry";
import { BOARDS, getBoard } from "../utils/nodeStyles";
import CanvasViewport, { MAX_ZOOM, MIN_ZOOM } from "./CanvasViewport";
import NodePanel from "./NodePanel";
import SessionDetailsModal from "./SessionDetailsModal";
import ThemeManagerModal from "./ThemeManagerModal";
import ToolMenu, { ToolMenuItems } from "./ToolMenu";

const LAYOUTS = [
  { id: "cloud", label: "Sentral klynge", icon: Cloud, apply: layoutCloud },
  { id: "tree", label: "Trestruktur", icon: GitFork, apply: layoutTree },
  { id: "circle", label: "Sirkel", icon: Circle, apply: layoutCircle },
  { id: "grid", label: "Rutenett", icon: Grid3x3, apply: layoutGrid },
];

export default function CanvasView({ session, onOpenImport }) {
  const viewportRef = useRef(null);
  const [modal, setModal] = useState(null); // "details" | "themes"

  const setActiveTab = useOrdskyStore((s) => s.setActiveTab);
  const setCanvasTheme = useOrdskyStore((s) => s.setCanvasTheme);
  const setViewState = useOrdskyStore((s) => s.setViewState);
  const addNode = useOrdskyStore((s) => s.addNode);
  const addChildNode = useOrdskyStore((s) => s.addChildNode);
  const applyLayout = useOrdskyStore((s) => s.applyLayout);
  const undo = useOrdskyStore((s) => s.undo);
  const redo = useOrdskyStore((s) => s.redo);
  const canUndo = useOrdskyStore((s) => s.historyStack.length > 0);
  const canRedo = useOrdskyStore((s) => s.redoStack.length > 0);
  const selectedNodeIds = useOrdskyStore((s) => s.selectedNodeIds);
  const deleteNodes = useOrdskyStore((s) => s.deleteNodes);
  const connectingFromId = useOrdskyStore((s) => s.connectingFromId);
  const setConnectingFromId = useOrdskyStore((s) => s.setConnectingFromId);

  const { nodes, viewState } = session;
  const selectedNode =
    selectedNodeIds.length === 1 ? nodes.find((n) => n.id === selectedNodeIds[0]) : null;

  function fitView(targetNodes) {
    const { clientWidth, clientHeight } = viewportRef.current;
    setViewState(getFitView(targetNodes, clientWidth, clientHeight));
  }

  function zoomBy(factor) {
    setViewState((view) => {
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom * factor));
      const ratio = zoom / view.zoom;
      return { zoom, panX: view.panX * ratio, panY: view.panY * ratio };
    });
  }

  // In the middle of what is on screen, below any box already there.
  function handleAddNode() {
    const x = Math.round(-viewState.panX / viewState.zoom);
    let y = Math.round(-viewState.panY / viewState.zoom);
    while (nodes.some((n) => Math.abs(n.x - x) < 120 && Math.abs(n.y - y) < 50)) y += 60;
    addNode({ text: "Nytt begrep", x, y });
  }

  function handleLayout(layout) {
    applyLayout(layout.apply, layout.id);
    fitView(useOrdskyStore.getState().getActiveSession().nodes);
  }

  const iconButton = "btn btn-square btn-ghost";

  return (
    <ModulePage
      title={session.title}
      onBack={() => setActiveTab("overview")}
      backLabel="Til mine tankekart"
      width="full"
      fill
      className="gap-3"
      actions={
        <>
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            aria-label="Angre"
            title="Angre (Ctrl+Z)"
            className={iconButton}
          >
            <Undo2 className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            aria-label="Gjør om"
            title="Gjør om (Ctrl+Y)"
            className={iconButton}
          >
            <Redo2 className="size-5" aria-hidden="true" />
          </button>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.2)}
              aria-label="Zoom ut"
              title="Zoom ut"
              className={iconButton}
            >
              <ZoomOut className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1 / viewState.zoom)}
              title="Tilbake til 100 %"
              className="btn w-16 px-1 btn-ghost"
            >
              {Math.round(viewState.zoom * 100)} %
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1.2)}
              aria-label="Zoom inn"
              title="Zoom inn"
              className={iconButton}
            >
              <ZoomIn className="size-5" aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={() => fitView(nodes)} className="btn px-3">
            <Maximize className="size-5" aria-hidden="true" />
            Vis alt
          </button>
          <button type="button" onClick={handleAddNode} className="btn btn-primary">
            <Plus className="size-5" aria-hidden="true" />
            Legg til ord
          </button>
          {/* Room for the fullscreen controls, which appear in this corner. */}
        </>
      }
    >
      {/* Always one row in the same place, so the canvas never moves. */}
      <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-2">
        {connectingFromId ? (
          <>
            <p className="text-lg font-semibold">Trykk på boksen du vil koble til.</p>
            <button type="button" onClick={() => setConnectingFromId(null)} className="btn">
              Avbryt
            </button>
          </>
        ) : selectedNodeIds.length > 0 ? (
          <>
            {selectedNode && (
              <>
                <button
                  type="button"
                  onClick={() => addChildNode(selectedNode.id)}
                  title="Legg til undernode (Tab)"
                  className="btn px-3"
                >
                  <GitFork className="size-5" aria-hidden="true" />
                  Undernode
                </button>
                <button
                  type="button"
                  onClick={() => setConnectingFromId(selectedNode.id)}
                  className="btn px-3"
                >
                  <Cable className="size-5" aria-hidden="true" />
                  Koble til
                </button>
                <button
                  type="button"
                  onClick={() => useOrdskyStore.getState().setEditingNodeId(selectedNode.id)}
                  title="Endre tekst (Enter)"
                  className="btn px-3"
                >
                  <Type className="size-5" aria-hidden="true" />
                  Endre tekst
                </button>
                <ToolMenu label="Utseende og tema" icon={Palette}>
                  {(close) => <NodePanel node={selectedNode} onClose={close} />}
                </ToolMenu>
              </>
            )}
            <button
              type="button"
              onClick={() => deleteNodes(selectedNodeIds)}
              className="btn px-3 btn-soft btn-error"
            >
              <Trash2 className="size-5" aria-hidden="true" />
              {selectedNodeIds.length > 1 ? `Slett ${selectedNodeIds.length} bokser` : "Slett"}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={onOpenImport} className="btn px-3 stage:hidden">
              <Download className="size-5" aria-hidden="true" />
              Importer ordliste
            </button>
            <button
              type="button"
              onClick={() => setModal("themes")}
              className="btn px-3 stage:hidden"
            >
              <Tag className="size-5" aria-hidden="true" />
              Temaer
            </button>
            <ToolMenu label="Ordne" icon={LayoutGrid}>
              {(close) => (
                <ToolMenuItems
                  onDone={close}
                  items={LAYOUTS.map((layout) => ({
                    ...layout,
                    onSelect: () => handleLayout(layout),
                  }))}
                />
              )}
            </ToolMenu>
            <ToolMenu label="Bakgrunn" icon={Shapes}>
              {(close) => (
                <ToolMenuItems
                  onDone={close}
                  items={BOARDS.map((board) => ({
                    label: board.label,
                    isActive: getBoard(session.canvasTheme) === board,
                    onSelect: () => setCanvasTheme(board.id),
                  }))}
                />
              )}
            </ToolMenu>
            {nodes.length > 0 && (
              <ToolMenu label="Lagre bilde" icon={Image} className="stage:hidden">
                {(close) => (
                  <ToolMenuItems
                    onDone={close}
                    items={[
                      {
                        label: "PNG-bilde",
                        icon: Image,
                        onSelect: () => exportToPng(session, viewportRef.current),
                      },
                      {
                        label: "SVG-tegning",
                        icon: Shapes,
                        onSelect: () => exportToSvg(session, viewportRef.current),
                      },
                      {
                        label: "Skriv ut",
                        icon: Printer,
                        onSelect: () => printMindmap(session, viewportRef.current),
                      },
                    ]}
                  />
                )}
              </ToolMenu>
            )}
            <button
              type="button"
              onClick={() => setModal("details")}
              className="btn px-3 btn-ghost stage:hidden"
            >
              <Pencil className="size-5" aria-hidden="true" />
              Navn og fag
            </button>
          </>
        )}
      </div>

      <CanvasViewport session={session} viewportRef={viewportRef} />

      {modal === "themes" && (
        <ThemeManagerModal session={session} onClose={() => setModal(null)} />
      )}
      {modal === "details" && (
        <SessionDetailsModal session={session} onClose={() => setModal(null)} />
      )}
    </ModulePage>
  );
}
