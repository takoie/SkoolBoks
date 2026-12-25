import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus, Search, Trash2, X } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import ModulePage from "../../components/ui/ModulePage";
import Modal from "../../components/ui/Modal";
import PasswordModal from "./components/PasswordModal";
import PersonalNoteCard from "./components/PersonalNoteCard";
import FocusNoteModal from "./components/FocusNoteModal";

export default function MineNotaterView({ tabs }) {
  const personalNotes = useAppStore((s) => s.personalNotes);
  const noteCategories = useAppStore((s) => s.noteCategories);
  const addNoteCategory = useAppStore((s) => s.addNoteCategory);
  const deleteNoteCategory = useAppStore((s) => s.deleteNoteCategory);

  const addPersonalNote = useAppStore((s) => s.addPersonalNote);
  const updatePersonalNote = useAppStore((s) => s.updatePersonalNote);
  const deletePersonalNote = useAppStore((s) => s.deletePersonalNote);
  const reorderPersonalNotes = useAppStore((s) => s.reorderPersonalNotes);
  const setNotePassword = useAppStore((s) => s.setNotePassword);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTagFilter, setSelectedTagFilter] = useState("alle");
  const [focusedNoteId, setFocusedNoteId] = useState(null);

  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const handleAddCategorySubmit = (e) => {
    e.preventDefault();
    if (newCategoryInput.trim()) {
      addNoteCategory(newCategoryInput.trim());
      setSelectedTagFilter(newCategoryInput.trim());
      setNewCategoryInput("");
      setIsAddingCategory(false);
    }
  };
  
  // Password modal states
  const [passwordModal, setPasswordModal] = useState(null); // { mode: 'set'|'unlock', noteId: string }
  const [unlockedNotes, setUnlockedNotes] = useState({}); // map noteId -> true if unlocked

  // Delete confirmation modal state
  const [deleteConfirmNote, setDeleteConfirmNote] = useState(null);

  // DnD Sensors - distance 3px threshold for fast crisp pickup
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    })
  );

  const handleCreateNote = () => {
    setSearchQuery("");
    addPersonalNote({
      title: "Nytt notat",
      content: "",
      color: "yellow",
      category: selectedTagFilter !== "alle" ? selectedTagFilter : "Viktig",
    });
  };

  const handleDeleteRequest = (note) => {
    if (note.content && note.content.trim().length > 0) {
      setDeleteConfirmNote(note);
    } else {
      deletePersonalNote(note.id);
    }
  };

  const confirmDeleteNote = () => {
    if (deleteConfirmNote) {
      deletePersonalNote(deleteConfirmNote.id);
      setDeleteConfirmNote(null);
    }
  };

  const handleToggleLock = (note) => {
    if (note.isLocked) {
      if (unlockedNotes[note.id]) {
        setUnlockedNotes((prev) => ({ ...prev, [note.id]: false }));
      } else {
        setPasswordModal({ mode: "unlock", noteId: note.id });
      }
    } else {
      setPasswordModal({ mode: "set", noteId: note.id });
    }
  };

  const handleRemovePassword = (note) => {
    setNotePassword(note.id, "");
    setUnlockedNotes((prev) => ({ ...prev, [note.id]: false }));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = personalNotes.findIndex((n) => n.id === active.id);
    const newIndex = personalNotes.findIndex((n) => n.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      const reordered = arrayMove(personalNotes, oldIndex, newIndex);
      reorderPersonalNotes(reordered);
    }
  };

  const filteredNotes = personalNotes.filter((note) => {
    const isReadable = !note.isLocked || unlockedNotes[note.id];
    const matchesSearch =
      (note.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (isReadable && (note.content || "").toLowerCase().includes(searchQuery.toLowerCase())) ||
      (note.category || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTag =
      selectedTagFilter === "alle" ||
      (note.category || "").toLowerCase() === selectedTagFilter.toLowerCase();

    return matchesSearch && matchesTag;
  });

  // Swaps with the neighbour on screen, which may not be the neighbour in the
  // full list when a filter is on.
  const handleMoveNote = (visibleIndex, direction) => {
    const from = personalNotes.indexOf(filteredNotes[visibleIndex]);
    const to = personalNotes.indexOf(filteredNotes[visibleIndex + direction]);
    if (from !== -1 && to !== -1) reorderPersonalNotes(arrayMove(personalNotes, from, to));
  };

  const filters = [
    { id: "alle", label: "Alle", count: personalNotes.length },
    ...noteCategories.map((tag) => ({
      id: tag,
      label: tag,
      count: personalNotes.filter((n) => (n.category || "").toLowerCase() === tag.toLowerCase())
        .length,
    })),
  ];

  return (
    <ModulePage
      title="Notater"
      actions={
        <>
          {tabs}
          <button type="button" onClick={handleCreateNote} className="btn btn-primary">
            <Plus className="size-5" aria-hidden="true" />
            Nytt notat
          </button>
          {/* Room for the fullscreen controls, which appear in this corner. */}
        </>
      }
      width="full"
      className="gap-5"
    >
      <div className="flex flex-wrap items-center gap-2 stage:hidden">
        <label className="input mr-2 w-72">
          <Search className="size-5 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Søk i notatene"
            aria-label="Søk i notatene"
          />
        </label>

        {filters.map((filter) => {
          const isSelected = selectedTagFilter.toLowerCase() === filter.id.toLowerCase();
          return (
            <div key={filter.id} className="join">
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedTagFilter(filter.id)}
                className={`btn join-item px-3 ${isSelected ? "btn-primary" : ""}`}
              >
                {filter.label}
                {filter.count > 0 && <span className="font-normal">{filter.count}</span>}
              </button>
              {/* Only the chosen category can be removed, so it is not hit by accident. */}
              {isSelected && filter.id !== "alle" && (
                <button
                  type="button"
                  onClick={() => {
                    deleteNoteCategory(filter.id);
                    setSelectedTagFilter("alle");
                  }}
                  aria-label={`Fjern kategorien ${filter.label}`}
                  title="Fjern kategorien"
                  className="btn join-item px-2 btn-primary"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}

        {isAddingCategory ? (
          <form onSubmit={handleAddCategorySubmit} className="join">
            <input
              type="text"
              spellCheck={false}
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              placeholder="Navn på kategori"
              aria-label="Navn på kategori"
              autoFocus
              onBlur={() => {
                if (!newCategoryInput.trim()) setIsAddingCategory(false);
              }}
              className="input join-item w-44"
            />
            <button type="submit" className="btn join-item">
              Lagre
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingCategory(true)}
            className="btn px-3 btn-ghost"
          >
            <Plus className="size-5" aria-hidden="true" />
            Kategori
          </button>
        )}
      </div>

      {filteredNotes.length === 0 ? (
        <p className="rounded-box border-2 border-dashed border-base-300 p-12 text-center text-lg text-ink-muted">
          {searchQuery || selectedTagFilter !== "alle"
            ? "Ingen notater passer til søket eller kategorien."
            : "Ingen notater ennå."}
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={filteredNotes.map((n) => n.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(26rem,100%),1fr))] gap-4">
              {filteredNotes.map((note, index) => (
                <PersonalNoteCard
                  key={note.id}
                  note={note}
                  categories={noteCategories}
                  isUnlocked={!note.isLocked || Boolean(unlockedNotes[note.id])}
                  onUpdate={(updates) => updatePersonalNote(note.id, updates)}
                  onDeleteRequest={handleDeleteRequest}
                  onToggleLock={handleToggleLock}
                  onRemovePassword={handleRemovePassword}
                  onMoveLeft={() => handleMoveNote(index, -1)}
                  onMoveRight={() => handleMoveNote(index, 1)}
                  canMoveLeft={index > 0}
                  canMoveRight={index < filteredNotes.length - 1}
                  onFocusNote={setFocusedNoteId}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {passwordModal && (
        <PasswordModal
          mode={passwordModal.mode}
          onClose={() => setPasswordModal(null)}
          onConfirm={(password) => {
            const { mode, noteId } = passwordModal;
            const targetNote = personalNotes.find((n) => n.id === noteId);
            if (mode === "unlock" && targetNote?.passwordHash !== password) return false;
            if (mode === "set") setNotePassword(noteId, password);
            setUnlockedNotes((prev) => ({ ...prev, [noteId]: true }));
            setPasswordModal(null);
            return true;
          }}
        />
      )}

      {deleteConfirmNote && (
        <Modal
          title="Slette notatet?"
          icon={Trash2}
          size="sm"
          onClose={() => setDeleteConfirmNote(null)}
          actions={
            <>
              <button type="button" onClick={() => setDeleteConfirmNote(null)} className="btn">
                Avbryt
              </button>
              <button type="button" onClick={confirmDeleteNote} className="btn btn-error">
                Slett
              </button>
            </>
          }
        >
          <p className="text-lg">
            «{deleteConfirmNote.title || "Uten tittel"}» inneholder tekst og kan ikke hentes
            tilbake.
          </p>
        </Modal>
      )}

      {focusedNoteId && (
        <FocusNoteModal
          notes={filteredNotes}
          initialNoteId={focusedNoteId}
          isUnlockedMap={unlockedNotes}
          onClose={() => setFocusedNoteId(null)}
          onUpdateNote={updatePersonalNote}
        />
      )}
    </ModulePage>
  );
}
