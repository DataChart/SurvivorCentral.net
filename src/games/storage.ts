// Best times and moves kept in the browser's local storage. No accounts.

export interface Best { seconds: number; moves: number; date: string }

const KEY = 'sc:best:';

export function getBest(id: string): Best | null {
  try {
    const raw = localStorage.getItem(KEY + id);
    return raw ? (JSON.parse(raw) as Best) : null;
  } catch {
    return null;
  }
}

/** Saves the result if it beats the stored one. Returns true when it is a new best. */
export function saveIfBest(id: string, seconds: number, moves: number): boolean {
  const prev = getBest(id);
  if (prev && prev.seconds <= seconds) return false;
  try {
    localStorage.setItem(KEY + id, JSON.stringify({ seconds, moves, date: new Date().toISOString() }));
  } catch {
    /* storage may be unavailable (private mode) */
  }
  return true;
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
