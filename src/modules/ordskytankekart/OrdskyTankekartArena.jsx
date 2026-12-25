import { useState } from "react";
import { useOrdskyStore } from "./store/useOrdskyStore";
import OverviewView from "./components/OverviewView";
import CanvasView from "./components/CanvasView";
import ImportWordsModal from "./components/ImportWordsModal";

export default function OrdskyTankekartArena() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const activeTab = useOrdskyStore((s) => s.activeTab); // "overview" | "tavle"
  const session = useOrdskyStore((s) => s.sessions.find((x) => x.id === s.activeSessionId));
  const openSession = activeTab === "tavle" ? session : null;

  return (
    <>
      {openSession ? (
        <CanvasView
          key={openSession.id}
          session={openSession}
          onOpenImport={() => setIsImportOpen(true)}
        />
      ) : (
        <OverviewView onOpenImport={() => setIsImportOpen(true)} />
      )}
      {isImportOpen && (
        <ImportWordsModal session={openSession} onClose={() => setIsImportOpen(false)} />
      )}
    </>
  );
}
