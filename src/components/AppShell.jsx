import { useEffect, useState } from "react";
import { appWindow, setPresenting, togglePresenting } from "../lib/appWindow";
import { useAppStore } from "../store/useAppStore";
import AboutModal from "./AboutModal";
import ErrorBoundary from "./ErrorBoundary";
import OnboardingWizard from "./OnboardingWizard";
import PinUnlockModal from "./PinUnlockModal";
import PresentationControls from "./PresentationControls";
import ResizeHandles from "./ResizeHandles";
import TitleBar from "./TitleBar";

function AppShell({ children }) {
  const [showInfo, setShowInfo] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isHydrated, setIsHydrated] = useState(() => useAppStore.persist?.hasHydrated?.() ?? false);

  const isAppUnlocked = useAppStore((s) => s.isAppUnlocked);
  const hasSeenOnboarding = useAppStore((s) => s.hasSeenOnboarding);
  const activeModule = useAppStore((s) => s.activeModule);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const isPresenting = useAppStore((s) => s.isPresenting);

  useEffect(() => {
    if (useAppStore.persist?.hasHydrated?.()) setIsHydrated(true);
    return useAppStore.persist?.onFinishHydration?.(() => setIsHydrated(true));
  }, []);

  useEffect(() => {
    if (isHydrated) setShowOnboarding(!hasSeenOnboarding);
  }, [isHydrated, hasSeenOnboarding]);

  // Keep the maximize icon and resize edges in step with the real window,
  // however it was changed (button, double-click, Win+arrow, snapping).
  useEffect(() => {
    if (!appWindow) return undefined;
    let cancelled = false;
    let unlisten;
    const sync = async () => {
      const value = await appWindow.isMaximized();
      if (!cancelled) setIsMaximized(value);
    };
    sync();
    appWindow.onResized(sync).then((fn) => {
      if (cancelled) fn();
      else unlisten = fn;
    });
    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("presenting", isPresenting);
  }, [isPresenting]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "F11") {
        e.preventDefault();
        if (!e.repeat) togglePresenting();
      } else if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        useAppStore.getState().isPresenting &&
        !document.querySelector('[role="dialog"]')
      ) {
        setPresenting(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-canvas">
      {!isPresenting && (
        <>
          {!isMaximized && <ResizeHandles />}
          <TitleBar
            isLocked={!isAppUnlocked}
            isMaximized={isMaximized}
            onShowInfo={() => setShowInfo(true)}
            onShowHelp={() => setShowOnboarding(true)}
          />
        </>
      )}
      {isPresenting && isAppUnlocked && <PresentationControls />}

      {isAppUnlocked && showInfo && <AboutModal onClose={() => setShowInfo(false)} />}
      {isAppUnlocked && showOnboarding && (
        <OnboardingWizard onClose={() => setShowOnboarding(false)} />
      )}
      {!isAppUnlocked && <PinUnlockModal />}

      <main inert={!isAppUnlocked} className="app-stage isolate min-h-0 flex-1 overflow-y-auto p-6">
        <div key={activeModule} className="flex min-h-full animate-fade-slide-up flex-col">
          <ErrorBoundary onHome={() => setActiveModule("dashboard")}>{children}</ErrorBoundary>
        </div>
      </main>
    </div>
  );
}

export default AppShell;
