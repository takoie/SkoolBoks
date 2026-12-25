import { useState, useRef, useEffect } from "react";
import { Plus, Trash2, Download, Printer, RotateCw, Expand, GripVertical } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { BOARD_THEMES } from "../../lib/notaterTypes";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import NewBoardModal from "./components/NewBoardModal";
import FocusNoteModal from "./components/FocusNoteModal";
import { NoteColorPicker, NoteFormatTools } from "./components/NoteTools";
import { renderBoardToPng } from "./exportBoard";
import { getBoardStyle, getNoteStyle, getTextStyleClass } from "./noteStyles";
import { printHtml } from "./printHtml";

const NOTE_WIDTH = 250;
const NOTE_HEIGHT = 210;
// Note positions and sizes are saved in px, so text on the board is too. The
// whole board is then scaled to the screen.
const FONT_SIZES = { sm: 14, base: 17, lg: 22, xl: 30 };
const MIN_BOARD = { width: 900, height: 520 };

/** Scale that makes the notes fill the board area, on any screen size. */
function getFitScale(area, notes, maxScale) {
  const width = Math.max(
    MIN_BOARD.width,
    ...notes.map((n) => (n.positionX || 0) + (n.width || NOTE_WIDTH) + 20)
  );
  const height = Math.max(
    MIN_BOARD.height,
    ...notes.map((n) => (n.positionY || 0) + (n.height || NOTE_HEIGHT) + 20)
  );
  return Math.max(0.6, Math.min(maxScale, area.clientWidth / width, area.clientHeight / height));
}

export default function KlassetavleView({ tabs }) {
  const classBoards = useAppStore((s) => s.classBoards);
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const setActiveBoardId = useAppStore((s) => s.setActiveBoardId);
  const createClassBoard = useAppStore((s) => s.createClassBoard);
  const updateClassBoard = useAppStore((s) => s.updateClassBoard);
  const deleteClassBoard = useAppStore((s) => s.deleteClassBoard);
  const addBoardNote = useAppStore((s) => s.addBoardNote);
  const updateBoardNote = useAppStore((s) => s.updateBoardNote);
  const deleteBoardNote = useAppStore((s) => s.deleteBoardNote);
  const isPresenting = usePresenting();

  const [showNewBoardModal, setShowNewBoardModal] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [focusedNoteId, setFocusedNoteId] = useState(null);
  const [scale, setScale] = useState(1);

  const boardRef = useRef(null);
  const dragRef = useRef(null);

  const activeBoard = classBoards[activeBoardId] || Object.values(classBoards)[0];
  const boardId = activeBoard?.id;
  const notes = activeBoard?.notesArray || [];
  const activeNote = notes.find((n) => n.id === activeNoteId);

  // Not recalculated when a note is moved, so the board stays still under the hand.
  const notesRef = useRef(notes);
  notesRef.current = notes;
  useEffect(() => {
    const area = boardRef.current;
    if (!area) return undefined;
    const observer = new ResizeObserver(() =>
      setScale(getFitScale(area, notesRef.current, isPresenting ? 3 : 1.5))
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, [boardId, notes.length, isPresenting]);

  function selectNote(noteId) {
    setActiveNoteId(noteId);
    const note = notes.find((n) => n.id === noteId);
    if (!note || notes[notes.length - 1] === note) return;
    // Last in the list is drawn on top.
    updateClassBoard(boardId, { notesArray: [...notes.filter((n) => n !== note), note] });
  }

  function handlePointerDown(e, note) {
    if (e.target.closest("input, textarea")) {
      setActiveNoteId(note.id);
      return;
    }
    e.preventDefault();
    document.activeElement?.blur?.();
    selectNote(note.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      noteId: note.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: note.positionX || 0,
      origY: note.positionY || 0,
    };
  }

  // Moves the element directly while dragging and saves once at the end.
  function handlePointerMove(e, note) {
    const drag = dragRef.current;
    if (drag?.noteId !== note.id) return;
    const area = boardRef.current;
    const maxX = area.scrollWidth / scale - 60;
    const maxY = area.scrollHeight / scale - 60;
    drag.x = Math.max(0, Math.min(maxX, drag.origX + (e.clientX - drag.startX) / scale));
    drag.y = Math.max(0, Math.min(maxY, drag.origY + (e.clientY - drag.startY) / scale));
    e.currentTarget.style.transform = `translate(${drag.x}px, ${drag.y}px) rotate(${note.rotation || 0}deg)`;
  }

  function handlePointerEnd() {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.x === undefined) return;
    updateBoardNote(boardId, drag.noteId, { positionX: drag.x, positionY: drag.y });
  }

  function handleAddNote() {
    const count = notes.length;
    const id = addBoardNote(boardId, {
      title: "Ny lapp",
      color: "yellow",
      positionX: 60 + (count % 4) * 40,
      positionY: 60 + (Math.floor(count / 4) % 6) * 40,
      width: NOTE_WIDTH,
      height: NOTE_HEIGHT,
      rotation: Math.floor(Math.random() * 7) - 3,
    });
    setActiveNoteId(id);
  }

  function handleDeleteNote(note) {
    if (note.content?.trim() && !window.confirm(`Vil du slette lappen «${note.title}»?`)) return;
    deleteBoardNote(boardId, note.id);
    setActiveNoteId(null);
  }

  function handleExportPng() {
    const link = document.createElement("a");
    link.download = `${activeBoard.title || "Klassetavle"}.png`;
    link.href = renderBoardToPng(activeBoard);
    link.click();
  }

  const boardStyle = getBoardStyle(activeBoard?.theme);
  const updateActiveNote = (updates) => updateBoardNote(boardId, activeNote.id, updates);

  return (
    <ModulePage
      title={isPresenting && activeBoard ? activeBoard.title : "Notater"}
      actions={
        <>
          {tabs}
          <button
            type="button"
            onClick={handleAddNote}
            disabled={!activeBoard}
            className="btn btn-primary"
          >
            <Plus className="size-5" aria-hidden="true" />
            Ny lapp
          </button>
          {/* Room for the fullscreen controls, which appear in this corner. */}
        </>
      }
      width="full"
      fill
      className="gap-3"
    >
      <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-2 stage:hidden">
        <select
          value={boardId || ""}
          onChange={(e) => {
            setActiveBoardId(e.target.value);
            setActiveNoteId(null);
          }}
          aria-label="Velg tavle"
          className="select w-64 font-semibold"
        >
          {Object.values(classBoards).map((board) => (
            <option key={board.id} value={board.id}>
              {board.title}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => setShowNewBoardModal(true)} className="btn">
          <Plus className="size-5" aria-hidden="true" />
          Ny tavle
        </button>

        {/* The tools belong to the chosen note, or to the board when none is chosen. */}
        <div className="ml-auto flex flex-wrap items-center gap-1">
          {activeNote ? (
            <>
              <NoteFormatTools note={activeNote} onUpdate={updateActiveNote} />
              <NoteColorPicker note={activeNote} onUpdate={updateActiveNote} />
              <button
                type="button"
                onClick={() =>
                  updateActiveNote({ rotation: (((activeNote.rotation || 0) + 20) % 30) - 15 })
                }
                aria-label="Roter lappen"
                title="Roter lappen"
                className="btn btn-square btn-ghost"
              >
                <RotateCw className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setFocusedNoteId(activeNote.id)}
                aria-label="Vis lappen stort"
                title="Vis lappen stort"
                className="btn btn-square btn-ghost"
              >
                <Expand className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteNote(activeNote)}
                aria-label="Slett lappen"
                title="Slett lappen"
                className="btn btn-square btn-ghost text-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </>
          ) : (
            activeBoard && (
              <>
                <select
                  value={activeBoard.theme}
                  onChange={(e) => updateClassBoard(boardId, { theme: e.target.value })}
                  aria-label="Bakgrunn"
                  className="select w-48"
                >
                  {BOARD_THEMES.map((theme) => (
                    <option key={theme.id} value={theme.id}>
                      {theme.name}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={handleExportPng} className="btn">
                  <Download className="size-5" aria-hidden="true" />
                  Lagre bilde
                </button>
                <button
                  type="button"
                  onClick={() => printHtml(`<img src="${renderBoardToPng(activeBoard)}">`)}
                  className="btn"
                >
                  <Printer className="size-5" aria-hidden="true" />
                  Skriv ut
                </button>
                {Object.keys(classBoards).length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Vil du slette tavlen «${activeBoard.title}»?`)) {
                        deleteClassBoard(boardId);
                      }
                    }}
                    aria-label="Slett tavlen"
                    title="Slett tavlen"
                    className="btn btn-square btn-ghost text-error"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                )}
              </>
            )
          )}
        </div>
      </div>

      {activeBoard ? (
        <div
          ref={boardRef}
          onPointerDown={(e) => e.target === e.currentTarget && setActiveNoteId(null)}
          className={`relative min-h-0 flex-1 overflow-auto rounded-box border border-base-300 ${boardStyle.className}`}
          style={{ backgroundImage: boardStyle.image, backgroundSize: "24px 24px" }}
        >
          {notes.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl">
              Legg til en lapp for å starte.
            </p>
          )}
          <div
            className="pointer-events-none absolute top-0 left-0 origin-top-left"
            style={{ transform: `scale(${scale})` }}
          >
            {notes.map((note) => {
              const isSelected = activeNoteId === note.id;
              return (
                <div
                  key={note.id}
                  onPointerDown={(e) => handlePointerDown(e, note)}
                  onPointerMove={(e) => handlePointerMove(e, note)}
                  onPointerUp={handlePointerEnd}
                  onPointerCancel={handlePointerEnd}
                  onFocus={() => setActiveNoteId(note.id)}
                  onDoubleClick={(e) =>
                    !e.target.closest("input, textarea") && setFocusedNoteId(note.id)
                  }
                  style={{
                    transform: `translate(${note.positionX || 0}px, ${
                      note.positionY || 0
                    }px) rotate(${note.rotation || 0}deg)`,
                    width: note.width || NOTE_WIDTH,
                    height: note.height || NOTE_HEIGHT,
                    fontSize: FONT_SIZES[note.fontSize] ?? FONT_SIZES.base,
                    padding: "8px 12px 12px",
                  }}
                  className={`pointer-events-auto absolute top-0 left-0 flex cursor-move touch-none flex-col rounded-[14px] shadow-xl ${
                    getNoteStyle(note.color).fill
                  } ${isSelected ? "outline-4 outline-offset-2 outline-primary" : ""}`}
                >
                  <div className="flex shrink-0 items-center" style={{ height: 36, fontSize: 20 }}>
                    <input
                      type="text"
                      spellCheck={false}
                      value={note.title || ""}
                      onChange={(e) => updateBoardNote(boardId, note.id, { title: e.target.value })}
                      placeholder="Tittel"
                      aria-label="Tittel på lappen"
                      className={`min-w-0 flex-1 bg-transparent font-heading font-bold outline-none placeholder:text-current/70 ${
                        note.isItalic ? "italic" : ""
                      }`}
                    />
                    <GripVertical size={20} aria-hidden="true" />
                  </div>
                  <textarea
                    spellCheck={false}
                    value={note.content || ""}
                    onChange={(e) =>
                      updateBoardNote(boardId, note.id, { content: e.target.value })
                    }
                    placeholder="Skriv her"
                    aria-label="Tekst på lappen"
                    className={`min-h-0 w-full flex-1 resize-none bg-transparent leading-snug outline-none placeholder:text-current/70 ${getTextStyleClass(note)}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="m-auto text-center">
          <p className="mb-4 text-xl text-ink-muted">Ingen tavler ennå.</p>
          <button
            type="button"
            onClick={() => setShowNewBoardModal(true)}
            className="btn btn-lg btn-primary"
          >
            Lag en klassetavle
          </button>
        </div>
      )}

      {showNewBoardModal && (
        <NewBoardModal
          onClose={() => setShowNewBoardModal(false)}
          onConfirm={(title, theme) => {
            createClassBoard(title, theme);
            setActiveNoteId(null);
            setShowNewBoardModal(false);
          }}
        />
      )}

      {focusedNoteId && activeBoard && (
        <FocusNoteModal
          notes={notes}
          initialNoteId={focusedNoteId}
          onClose={() => setFocusedNoteId(null)}
          onUpdateNote={(noteId, updates) => updateBoardNote(boardId, noteId, updates)}
        />
      )}
    </ModulePage>
  );
}
