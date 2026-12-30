/**
 * Runs slow work once the browser has painted, so a click or key press shows
 * its feedback first. Opening a dialog restyles the whole page.
 */
export function afterPaint(callback: () => void): void {
  requestAnimationFrame(() => setTimeout(callback));
}
