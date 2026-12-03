// Progress — weight log, weekly charts, streaks, reminders.
// Pure functions, no I/O, so the maths can be unit-tested without a
// browser. Everything here is derived from the saved analyses and
// weigh-ins, never stored separately.

import { dayKey, loggedDays, MEAL_SLOTS, type MealSlot } from "./daily-report";
import type { NutritionTargets } from "./nutrition";
import type { PhotoAnalysis, Reminders, WeightEntry } from "./types";

/** Local day key, "YYYY-MM-DD". */
export function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

/** The last `n` local day keys, oldest first, ending today. */
export function lastNDayKeys(n: number, now = new Date()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) days.push(dayKey(addDays(now, -i)));
  return days;
}

// ---------------------------------------------------------------- streaks

export interface Streaks {
  /** Consecutive days with at least one logged plate, ending today or
   *  yesterday (a streak is still alive until the day ends). */
  current: number;
  /** Longest run of consecutive logged days ever. */
  best: number;
}

export function computeStreaks(analyses: PhotoAnalysis[], now = new Date()): Streaks {
  const days = new Set(loggedDays(analyses).map((d) => d.day));
  if (days.size === 0) return { current: 0, best: 0 };

  // Longest run anywhere in history.
  const sorted = [...days].sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T12:00:00`);
    const cur = new Date(`${sorted[i]}T12:00:00`);
    if (Math.round((cur.getTime() - prev.getTime()) / 86400000) === 1) {
      run++;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }

  // Current streak: walk backwards from today; yesterday still counts
  // because today isn't over yet.
  let current = 0;
  let cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  while (days.has(dayKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { current, best };
}

/** Logged-or-not for each of the last 7 days, oldest first. */
export function last7DaysLogged(analyses: PhotoAnalysis[], now = new Date()): { day: string; logged: boolean }[] {
  const days = new Set(loggedDays(analyses).map((d) => d.day));
  return lastNDayKeys(7, now).map((day) => ({ day, logged: days.has(day) }));
}

// ------------------------------------------------------------ weekly chart

export interface WeekDay {
  day: string;
  label: string; // "Mon", "Tue" …
  calories: number;
  proteinG: number;
  caloriesPct: number | null;
  logged: boolean;
}

/** One row per day for the last 7 days, oldest first. */
export function weeklySummary(
  analyses: PhotoAnalysis[],
  targets: NutritionTargets | null,
  now = new Date()
): WeekDay[] {
  const byDay = new Map(loggedDays(analyses).map((d) => [d.day, d.analyses]));
  return lastNDayKeys(7, now).map((day) => {
    const list = byDay.get(day) ?? [];
    const calories = list.reduce((s, a) => s + a.calories, 0);
    const proteinG = Math.round(list.reduce((s, a) => s + a.proteinG, 0) * 10) / 10;
    const d = new Date(`${day}T12:00:00`);
    return {
      day,
      label: d.toLocaleDateString("en-GB", { weekday: "short" }),
      calories,
      proteinG,
      caloriesPct:
        targets && targets.calories > 0 ? Math.round((calories / targets.calories) * 100) : null,
      logged: list.length > 0,
    };
  });
}

// ------------------------------------------------------------------ weight

/** Weigh-ins sorted oldest first. */
export function sortedWeights(weights: WeightEntry[]): WeightEntry[] {
  return [...weights].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export interface WeightStats {
  latest: WeightEntry | null;
  first: WeightEntry | null;
  /** Change since the first weigh-in, kg (negative = lost). Null with < 2 entries. */
  changeKg: number | null;
  /** Change over the last 7 days, kg. Null with < 2 entries in range. */
  weekChangeKg: number | null;
  /** Average kg per week over the whole log. Null with < 2 entries. */
  kgPerWeek: number | null;
  count: number;
}

export function weightStats(weights: WeightEntry[], now = new Date()): WeightStats {
  const sorted = sortedWeights(weights);
  if (sorted.length === 0) {
    return { latest: null, first: null, changeKg: null, weekChangeKg: null, kgPerWeek: null, count: 0 };
  }
  const latest = sorted[sorted.length - 1];
  const first = sorted[0];
  const round1 = (n: number) => Math.round(n * 10) / 10;

  let changeKg: number | null = null;
  let kgPerWeek: number | null = null;
  if (sorted.length >= 2) {
    changeKg = round1(latest.weightKg - first.weightKg);
    const days = Math.max(
      1,
      Math.round(
        (new Date(`${latest.date}T12:00:00`).getTime() - new Date(`${first.date}T12:00:00`).getTime()) /
          86400000
      )
    );
    kgPerWeek = round1(((latest.weightKg - first.weightKg) / days) * 7);
  }

  let weekChangeKg: number | null = null;
  const weekAgo = dayKey(addDays(now, -7));
  const recent = sorted.filter((w) => w.date >= weekAgo);
  if (recent.length >= 2) {
    weekChangeKg = round1(recent[recent.length - 1].weightKg - recent[0].weightKg);
  }

  return { latest, first, changeKg, weekChangeKg, kgPerWeek, count: sorted.length };
}

// --------------------------------------------------------------- reminders

export interface Nudge {
  kind: "meal" | "weigh-in";
  text: string;
}

/** The hour after which a missed main meal earns a nudge. */
const MEAL_NUDGE_HOUR: Record<MealSlot, number> = {
  Breakfast: 11,
  Lunch: 16,
  Dinner: 21,
  Snack: 24,
};

/** In-app nudges for right now. Meal nudges only fire once that meal's
 *  usual time has passed and nothing is logged for it; the weigh-in
 *  nudge fires on the chosen weekday when no weigh-in exists that week. */
export function todaysNudges(
  analyses: PhotoAnalysis[],
  weights: WeightEntry[],
  reminders: Reminders,
  now = new Date()
): Nudge[] {
  const nudges: Nudge[] = [];
  const today = dayKey(now);
  const loggedToday = analyses.filter((a) => dayKey(new Date(a.createdAt)) === today);

  if (reminders.mealLog) {
    for (const slot of MEAL_SLOTS) {
      if (slot === "Snack") continue;
      const missed = !loggedToday.some((a) => a.slot === slot);
      if (missed && now.getHours() >= MEAL_NUDGE_HOUR[slot]) {
        nudges.push({
          kind: "meal",
          text: `${slot} isn't logged yet today — snap your plate from the Daily Log when you eat.`,
        });
      }
    }
  }

  if (reminders.weighIn && now.getDay() === reminders.weighInDay) {
    // Start of this week (Sunday) — has the user weighed in since?
    const weekStart = dayKey(addDays(now, -now.getDay()));
    const weighedThisWeek = weights.some((w) => w.date >= weekStart && w.date <= today);
    if (!weighedThisWeek) {
      nudges.push({
        kind: "weigh-in",
        text: "Today is your weigh-in day — log your weight below and watch the line move.",
      });
    }
  }

  return nudges;
}
