// Water tracking — pure functions, no I/O.
//
// Water is logged per local day ("YYYY-MM-DD" → glasses drunk), against
// the goal in the profile (Settings → Daily water goal, default 8).
// A glass is a tap, not a form: the tracker fills one droplet at a time.

export const MAX_GLASSES_PER_DAY = 30;

/** Glasses drunk on one day (0 when nothing logged yet). */
export function waterForDay(water: Record<string, number>, day: string): number {
  const n = water[day];
  return typeof n === "number" && n > 0 ? Math.min(MAX_GLASSES_PER_DAY, Math.floor(n)) : 0;
}

export interface WaterStatus {
  drunk: number;
  goal: number;
  /** 0..1 of the goal reached (over 1 when the goal is beaten). */
  pct: number;
  remaining: number;
  done: boolean;
  message: string;
}

/** Plain-English status for the tracker: how far along, what is left. */
export function waterStatus(drunk: number, goal: number): WaterStatus {
  const g = Math.max(1, Math.floor(goal) || 8);
  const remaining = Math.max(0, g - drunk);
  const done = drunk >= g;
  const pct = drunk / g;
  const message = done
    ? drunk > g
      ? `Goal beaten — ${drunk} of ${g} glasses. Nicely done.`
      : "Water goal reached — nicely done."
    : remaining === 1
      ? "One more glass to hit your goal."
      : `${remaining} more ${remaining === 1 ? "glass" : "glasses"} to hit your goal.`;
  return { drunk, goal: g, pct, remaining, done, message };
}
