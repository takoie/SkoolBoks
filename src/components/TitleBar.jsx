import {
  CircleHelp,
  Copy,
  Expand,
  House,
  Info,
  Minus,
  Moon,
  Square,
  Sun,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { appWindow, togglePresenting } from "../lib/appWindow";
import { useAppStore } from "../store/useAppStore";
import Logo from "./Logo";
import Select from "./Select";

const barButton =
  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-field text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-white";
const windowButton =
  "flex h-14 w-12 shrink-0 cursor-pointer items-center justify-center text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-white focus-visible:-outline-offset-4";

/**
 * The app's only top bar: navigation, class, settings and window controls.
 * Empty areas drag the window. Tauri's drag region already handles
 * double-click to maximize, so no handler of our own is needed. While the app
 * is PIN locked only the window controls work: settings can turn the PIN off.
 */
function TitleBar({ isLocked, isMaximized, onShowInfo, onShowHelp }) {
  const activeModule = useAppStore((s) => s.activeModule);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const classes = useAppStore((s) => s.classes);
  const activeClassId = useAppStore((s) => s.activeClassId);
  const setActiveClassId = useAppStore((s) => s.setActiveClassId);
  const classSwitchGuard = useAppStore((s) => s.classSwitchGuard);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const isDark = useAppStore((s) => s.settings.theme !== "light");
  const setSettings = useAppStore((s) => s.setSettings);

  function handleClassChange(id) {
    if (id === activeClassId) return;
    if (classSwitchGuard && !window.confirm(classSwitchGuard.message)) return;
    setActiveClassId(id);
  }

  const isHome = activeModule === "dashboard";

  return (
    <header
      data-tauri-drag-region
      className="relative z-[60] flex h-14 shrink-0 items-center gap-1 border-b border-white/10 bg-neutral pl-3 text-white select-none"
    >
      {!isLocked && (
        <>
          <button
            type="button"
            onClick={() => setActiveModule("dashboard")}
            aria-label="Til dashbordet"
            title="Til dashbordet"
            aria-current={isHome ? "page" : undefined}
            className={`${barButton} ${isHome ? "bg-white/15" : ""}`}
          >
            <House className="size-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setActiveModule("classlist")}
            aria-label="Navnelister"
            title="Navnelister"
            aria-current={activeModule === "classlist" ? "page" : undefined}
            className={`${barButton} w-auto gap-2 px-3 font-heading font-semibold ${
              activeModule === "classlist" ? "bg-white/15" : ""
            }`}
          >
            <Users className="size-5" aria-hidden="true" />
            <span className="hidden lg:inline">Navnelister</span>
          </button>
        </>
      )}

      <div
        data-tauri-drag-region
        className="flex h-full min-w-4 flex-1 items-center justify-center"
      >
        <Logo />
      </div>

      {!isLocked && (
        <>
          <Select
            value={activeClassId ?? ""}
            onChange={handleClassChange}
            ariaLabel="Bytt klasse"
            options={Object.entries(classes).map(([id, c]) => ({
              value: id,
              label: `${c.name} · ${c.students.length} navn`,
            }))}
            className="mr-1 h-10 max-w-60 rounded-field bg-white/15 px-3 font-semibold text-white hover:bg-white/25"
            panelClassName="left-auto right-0"
          />
          <button
            type="button"
            onClick={() => setSettings({ soundEnabled: !soundEnabled })}
            className={barButton}
            aria-label={soundEnabled ? "Skru av lyd" : "Skru på lyd"}
            title={soundEnabled ? "Skru av lyd" : "Skru på lyd"}
          >
            {soundEnabled ? (
              <Volume2 className="size-5" aria-hidden="true" />
            ) : (
              <VolumeX className="size-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettings({ theme: isDark ? "light" : "dark" })}
            className={barButton}
            aria-label={isDark ? "Bytt til lyst tema" : "Bytt til mørkt tema"}
            title={isDark ? "Bytt til lyst tema" : "Bytt til mørkt tema"}
          >
            {isDark ? (
              <Sun className="size-5" aria-hidden="true" />
            ) : (
              <Moon className="size-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onShowHelp}
            className={barButton}
            aria-label="Omvisning"
            title="Omvisning"
          >
            <CircleHelp className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onShowInfo}
            className={barButton}
            aria-label="Om SkoolBoks og innstillinger"
            title="Om SkoolBoks og innstillinger"
          >
            <Info className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={togglePresenting}
            className={barButton}
            aria-label="Fullskjerm uten menyer (F11)"
            title="Fullskjerm uten menyer (F11)"
          >
            <Expand className="size-5" aria-hidden="true" />
          </button>
        </>
      )}

      {appWindow && (
        <div className="ml-2 flex h-full border-l border-white/15">
          <button
            type="button"
            onClick={() => appWindow.minimize()}
            className={windowButton}
            aria-label="Minimer"
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => appWindow.toggleMaximize()}
            className={windowButton}
            aria-label={isMaximized ? "Gjenopprett vindu" : "Maksimer"}
          >
            {isMaximized ? (
              <Copy size={15} className="-scale-x-100" aria-hidden="true" />
            ) : (
              <Square size={15} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => appWindow.close()}
            className={`${windowButton} hover:bg-error`}
            aria-label="Lukk"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
      )}
    </header>
  );
}

export default TitleBar;
