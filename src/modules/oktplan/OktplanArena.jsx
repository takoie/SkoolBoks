import { useState } from "react";
import OktOverview from "./OktOverview";
import OktBuilder from "./OktBuilder";
import OktRunner from "./OktRunner";
import OktPresetsModal from "./OktPresetsModal";
import { PRESET_SESSIONS } from "./oktConstants";

export default function OktplanArena() {
  const [viewMode, setViewMode] = useState("overview"); // 'overview' | 'builder' | 'runner'
  const [runnerOrigin, setRunnerOrigin] = useState("overview");
  const [sessionId, setSessionId] = useState(null);
  const [title, setTitle] = useState(PRESET_SESSIONS[0].title);
  const [intervals, setIntervals] = useState(PRESET_SESSIONS[0].intervals);
  const [presetsTab, setPresetsTab] = useState(null); // null | 'load' | 'save'

  function handleCreateNewSession() {
    setSessionId(null);
    setTitle("Ny økt");
    setIntervals([
      {
        id: crypto.randomUUID(),
        activityId: "lese",
        customTitle: "Lese",
        minutes: 10,
        seconds: 0,
      },
    ]);
    setViewMode("builder");
  }

  function loadSession(session) {
    setSessionId(session.id);
    setTitle(session.title || "Ny økt");
    setIntervals(JSON.parse(JSON.stringify(session.intervals || [])));
  }

  function openRunner(origin) {
    setRunnerOrigin(origin);
    setViewMode("runner");
  }

  return (
    <>
      {viewMode === "overview" && (
        <OktOverview
          onCreateNewSession={handleCreateNewSession}
          onSelectSessionToEdit={(session) => {
            loadSession(session);
            setViewMode("builder");
          }}
          onSelectSessionToRun={(session) => {
            loadSession(session);
            openRunner("overview");
          }}
        />
      )}

      {viewMode === "builder" && (
        <OktBuilder
          sessionId={sessionId}
          title={title}
          setTitle={setTitle}
          intervals={intervals}
          setIntervals={setIntervals}
          onStartRun={() => openRunner("builder")}
          onOpenPresets={() => setPresetsTab("load")}
          onSaveAsNew={() => setPresetsTab("save")}
          onBackToOverview={() => setViewMode("overview")}
        />
      )}

      {viewMode === "runner" && (
        <OktRunner
          title={title}
          intervals={intervals}
          onBack={() => setViewMode(runnerOrigin)}
          onEdit={() => setViewMode("builder")}
        />
      )}

      {presetsTab && (
        <OktPresetsModal
          initialTab={presetsTab}
          onClose={() => setPresetsTab(null)}
          currentIntervals={intervals}
          currentTitle={title}
          onLoadSession={loadSession}
        />
      )}
    </>
  );
}
