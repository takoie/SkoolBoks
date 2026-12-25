import { useEffect, useRef, useState } from "react";
import { useOrdskyStore } from "../store/useOrdskyStore";
import { getBoard } from "../utils/nodeStyles";
import SvgConnections from "./SvgConnections";
import NodeComponent from "./NodeComponent";
import NodePanel from "./NodePanel";
import { useDismiss } from "./useDismiss";

export const MIN_ZOOM = 0.3;
export const MAX_ZOOM = 4;
const DRAG_THRESHOLD = 4;
const PANEL = { width: 270, height: 480 };

export default function CanvasViewport({ session, viewportRef }) {
  const selectedNodeIds = useOrdskyStore((s) => s.selectedNodeIds);
  const setSelectedNodeIds = useOrdskyStore((s) => s.setSelectedNodeIds);
  const setSelectedConnectionId = useOrdskyStore((s) => s.setSelectedConnectionId);
  const clearSelection = useOrdskyStore((s) => s.clearSelection);
  const setViewState = useOrdskyStore((s) => s.setViewState);
  const pushHistory = useOrdskyStore((s) => s.pushHistory);
  const moveNodes = useOrdskyStore((s) => s.moveNodes);
  const addNode = useOrdskyStore((s) => s.addNode);
  const addConnection = useOrdskyStore((s) => s.addConnection);
  const connectingFromId = useOrdskyStore((s) => s.connectingFromId);
  const setConnectingFromId = useOrdskyStore((s) => s.setConnectingFromId);
  const editingNodeId = useOrdskyStore((s) => s.editingNodeId);
  const setEditingNodeId = useOrdskyStore((s) => s.setEditingNodeId);
  const deleteSelected = useOrdskyStore((s) => s.deleteSelected);
  const addChildNode = useOrdskyStore((s) => s.addChildNode);
  const undo = useOrdskyStore((s) => s.undo);
  const redo = useOrdskyStore((s) => s.redo);

  const dragRef = useRef(null); // { type: "pan" | "nodes" | "marquee", ... }
  const [marquee, setMarquee] = useState(null);
  const [connectPosition, setConnectPosition] = useState(null);
  const [panel, setPanel] = useState(null); // { x, y, nodeId }
  const panelRef = useRef(null);
  useDismiss(panelRef, Boolean(panel), () => setPanel(null));

  const { nodes, viewState } = session;
  const board = getBoard(session.canvasTheme);
  const panelNode = nodes.find((n) => n.id === panel?.nodeId);

  function screenToCanvas(e) {
    const rect = viewportRef.current.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left - rect.width / 2 - viewState.panX) / viewState.zoom),
      y: Math.round((e.clientY - rect.top - rect.height / 2 - viewState.panY) / viewState.zoom),
    };
  }

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.closest?.("input, textarea, select, [role=dialog]")) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (e.key === "Escape" && connectingFromId) {
        e.preventDefault();
        setConnectingFromId(null);
      } else if (e.target.closest?.("button")) {
        // Tab and Enter keep their normal use on buttons.
      } else if (selectedNodeIds.length > 0 && e.key === "Tab") {
        e.preventDefault();
        addChildNode(selectedNodeIds[0]);
      } else if (selectedNodeIds.length > 0 && e.key === "Enter") {
        e.preventDefault();
        setEditingNodeId(selectedNodeIds[0]);
      }
    }
    // Capture, so Escape is handled here before it ends fullscreen.
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [
    selectedNodeIds,
    connectingFromId,
    deleteSelected,
    addChildNode,
    setConnectingFromId,
    setEditingNodeId,
    undo,
    redo,
  ]);

  // React registers wheel listeners as passive, which cannot stop the page from scrolling.
  useEffect(() => {
    const viewport = viewportRef.current;
    function handleWheel(e) {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      setViewState((view) => {
        const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
        const ratio = zoom / view.zoom;
        // The point under the pointer stays where it is.
        return { zoom, panX: x - (x - view.panX) * ratio, panY: y - (y - view.panY) * ratio };
      });
    }
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, [setViewState, viewportRef]);

  function handlePointerDown(e) {
    if (e.target.closest("button, input, [data-panel]")) return;
    const nodeId = e.target.closest("[data-node-id]")?.dataset.nodeId;
    const connectionId = e.target.closest("[data-connection-id]")?.dataset.connectionId;

    // Moves focus out of a text field, which also saves it.
    e.preventDefault();
    document.activeElement?.blur?.();

    if (connectingFromId) {
      if (nodeId) addConnection(connectingFromId, nodeId);
      setConnectingFromId(null);
      setConnectPosition(null);
      return;
    }

    const start = { startX: e.clientX, startY: e.clientY };
    if (nodeId) {
      const ids = selectedNodeIds.includes(nodeId) ? selectedNodeIds : [nodeId];
      if (ids !== selectedNodeIds) setSelectedNodeIds(ids);
      if (e.button !== 0) return;
      const origins = nodes.filter((n) => ids.includes(n.id)).map(({ id, x, y }) => ({ id, x, y }));
      dragRef.current = { type: "nodes", origins, ...start };
    } else if (connectionId) {
      setSelectedConnectionId(connectionId);
    } else {
      clearSelection();
      if (e.button === 2 || e.shiftKey) {
        dragRef.current = { type: "marquee", origin: screenToCanvas(e), ...start };
      } else {
        dragRef.current = {
          type: "pan",
          panX: viewState.panX,
          panY: viewState.panY,
          ...start,
        };
      }
    }
  }

  function handlePointerMove(e) {
    if (connectingFromId) {
      setConnectPosition(screenToCanvas(e));
      return;
    }
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.hasMoved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.hasMoved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      if (drag.type === "nodes") pushHistory();
    }

    if (drag.type === "pan") {
      setViewState((view) => ({ ...view, panX: drag.panX + dx, panY: drag.panY + dy }));
    } else if (drag.type === "nodes") {
      moveNodes(
        Object.fromEntries(
          drag.origins.map(({ id, x, y }) => [
            id,
            { x: Math.round(x + dx / viewState.zoom), y: Math.round(y + dy / viewState.zoom) },
          ])
        )
      );
    } else {
      const position = screenToCanvas(e);
      const box = {
        x: Math.min(drag.origin.x, position.x),
        y: Math.min(drag.origin.y, position.y),
        width: Math.abs(drag.origin.x - position.x),
        height: Math.abs(drag.origin.y - position.y),
      };
      setMarquee(box);
      setSelectedNodeIds(
        nodes
          .filter(
            (n) =>
              n.x >= box.x && n.x <= box.x + box.width && n.y >= box.y && n.y <= box.y + box.height
          )
          .map((n) => n.id)
      );
    }
  }

  function handlePointerEnd() {
    dragRef.current = null;
    setMarquee(null);
  }

  function handleDoubleClick(e) {
    if (e.target.closest("button, input, [data-panel], [data-connection-id]")) return;
    const nodeId = e.target.closest("[data-node-id]")?.dataset.nodeId;
    if (nodeId) setEditingNodeId(nodeId);
    else addNode({ text: "Nytt begrep", ...screenToCanvas(e) });
  }

  function handleContextMenu(e) {
    e.preventDefault();
    const nodeId = e.target.closest("[data-node-id]")?.dataset.nodeId;
    if (!nodeId) return;
    const rect = viewportRef.current.getBoundingClientRect();
    setPanel({
      nodeId,
      x: Math.max(8, Math.min(e.clientX - rect.left, rect.width - PANEL.width)),
      y: Math.max(8, Math.min(e.clientY - rect.top, rect.height - PANEL.height)),
    });
  }

  return (
    <div
      ref={viewportRef}
      data-theme={board.theme}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      style={{
        backgroundColor: board.background,
        backgroundImage:
          "radial-gradient(color-mix(in srgb, var(--color-base-content) 18%, transparent) 1.5px, transparent 1.5px)",
        backgroundSize: `${28 * viewState.zoom}px ${28 * viewState.zoom}px`,
        backgroundPosition: `calc(50% + ${viewState.panX}px) calc(50% + ${viewState.panY}px)`,
      }}
      className={`relative min-h-0 flex-1 touch-none overflow-hidden rounded-box border border-base-300 bg-base-100 text-base-content select-none ${
        connectingFromId ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <div
        className="absolute top-1/2 left-1/2 size-0"
        style={{
          transform: `translate(${viewState.panX}px, ${viewState.panY}px) scale(${viewState.zoom})`,
        }}
      >
        <SvgConnections session={session} connectPosition={connectPosition} />
        {marquee && (
          <div
            style={{
              transform: `translate(${marquee.x}px, ${marquee.y}px)`,
              width: marquee.width,
              height: marquee.height,
            }}
            className="pointer-events-none absolute border-2 border-primary bg-primary/10"
          />
        )}
        {nodes.map((node) => (
          <NodeComponent
            key={node.id}
            node={node}
            tagColor={session.tagColors?.[node.tag] || "amber"}
            isSelected={selectedNodeIds.includes(node.id)}
            isEditing={editingNodeId === node.id}
          />
        ))}
      </div>

      {nodes.length === 0 && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl">
          Dobbeltklikk på tavlen for å legge til et ord.
        </p>
      )}

      {panelNode && (
        <div
          ref={panelRef}
          data-panel
          style={{ left: panel.x, top: panel.y }}
          className="absolute z-20 max-h-[calc(100%-1rem)] cursor-default overflow-y-auto rounded-box border border-base-300 bg-base-100 shadow-xl"
        >
          <NodePanel node={panelNode} onClose={() => setPanel(null)} />
        </div>
      )}
    </div>
  );
}
