/** True when a key press belongs to a form field, a menu or an open dialog,
    so a game's global keyboard shortcuts must leave it alone. */
export function isKeyTaken(e) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return true;
  if (e.target.closest?.('input, textarea, select, [contenteditable="true"], [role="listbox"]')) {
    return true;
  }
  return document.querySelector('[role="dialog"]') !== null;
}
