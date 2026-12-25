import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useAppStore } from "../store/useAppStore";

/** The native window, or null when the UI runs in a plain browser. */
export const appWindow = isTauri() ? getCurrentWindow() : null;

/**
 * Presentation mode: real fullscreen with the app's own menus hidden.
 * Every module shares this; do not call requestFullscreen() directly.
 */
export async function setPresenting(next) {
  if (useAppStore.getState().isPresenting === next) return;
  useAppStore.setState({ isPresenting: next });
  if (!appWindow) return;
  try {
    await invoke("set_presenting", { on: next });
  } catch (err) {
    console.error("Could not change fullscreen:", err);
  }
}

export function togglePresenting() {
  return setPresenting(!useAppStore.getState().isPresenting);
}

export function usePresenting() {
  return useAppStore((s) => s.isPresenting);
}
