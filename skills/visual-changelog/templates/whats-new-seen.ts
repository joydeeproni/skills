import latestSceneDate from 'virtual:whats-new-latest';

const SEEN_KEY = 'whats-new-seen';

/** The date of the newest note with a scene, `YYYY-MM-DD`, or null when no note has one. */
export const LATEST_SCENE_DATE: string | null = latestSceneDate;

export function readSeenDate(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

export function markSeen(date: string | null = LATEST_SCENE_DATE): void {
  if (!date) return;
  try {
    localStorage.setItem(SEEN_KEY, date);
  } catch {
    // Storage refused (private mode, quota): the announcement simply shows again next time.
  }
}
