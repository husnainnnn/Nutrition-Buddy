// Daily log + end-of-day report — pure functions, no I/O.
//
// The log is built from the saved photo analyses: every plate the user
// checks lands in a day, and the report totals that day against the
// nutrition targets. Wins and fixes are plain rules, not a black box —
// each one names the number behind it, so the user can see why it shows.

import type { NutritionTargets } from "./nutrition";
import type { PhotoAnalysis } from "./types";

export type MealSlot = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export const MEAL_SLOTS: MealSlot[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

/** Local day key, "YYYY-MM-DD". Local time, so a plate logged at 11pm
 *  still counts for today. */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dayKey(new Date());
}

/** All analyses logged on one local day, newest first. */
export function analysesForDay(analyses: PhotoAnalysis[], day: string): PhotoAnalysis[] {
  return analyses.filter((a) => dayKey(new Date(a.createdAt)) === day);
}

/** Days that have at least one logged plate, newest day first. */
export function loggedDays(analyses: PhotoAnalysis[]): { day: string; analyses: PhotoAnalysis[] }[] {
  const byDay = new Map<string, PhotoAnalysis[]>();
  for (const a of analyses) {
    const key = dayKey(new Date(a.createdAt));
    const list = byDay.get(key);
    if (list) list.push(a);
    else byDay.set(key, [a]);
  }
  return [...byDay.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([day, list]) => ({ day, analyses: list }));
}

/** Food ids logged in the last `days` days, most recent first, no
 *  repeats — the "recent foods" shortcut in the food picker. A food
 *  becomes recent the moment a plate containing it is saved. */
export function recentFoodIds(
  analyses: PhotoAnalysis[],
  days = 7,
  now = new Date()
): string[] {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const a of analyses) {
    if (new Date(a.createdAt) < cutoff) continue;
    for (const it of a.items) {
      if (!seen.has(it.foodId)) {
        seen.add(it.foodId);
        ids.push(it.foodId);
      }
    }
  }
  return ids;
}

/** "Today", "Yesterday", or "Mon 1 Dec" for a day key. */
export function dayLabel(day: string, now = new Date()): string {
  if (day === dayKey(now)) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (day === dayKey(yesterday)) return "Yesterday";
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export interface SlotTotals {
  slot: MealSlot;
  count: number;
  calories: number;
  proteinG: number;
}

export type DayGrade =
  | "Not logged yet"
  | "In progress"
  | "On target"
  | "Close"
  | "Under target"
  | "Over target"
  | "A mixed day";

export interface DayReport {
  day: string;
  isToday: boolean;
  count: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  /** Percent of each daily target actually eaten (null when no targets). */
  caloriesPct: number | null;
  proteinPct: number | null;
  carbsPct: number | null;
  fatPct: number | null;
  avgScore: number | null;
  bestPlate: string | null;
  slots: SlotTotals[];
  grade: DayGrade;
  headline: string;
  wins: string[];
  fixes: string[];
}

/** The hour after which a missed main meal counts against the day. */
const SLOT_CUTOFF_HOUR: Record<MealSlot, number> = {
  Breakfast: 11,
  Lunch: 16,
  Dinner: 21,
  Snack: 24,
};

/** Build the auto-generated report for one day. `now` exists so the
 *  "missed meal" rules can be tested without waiting for dinner time. */
export function buildDayReport(
  day: string,
  analyses: PhotoAnalysis[],
  targets: NutritionTargets | null,
  now = new Date()
): DayReport {
  const isToday = day === dayKey(now);
  const slots: SlotTotals[] = MEAL_SLOTS.map((slot) => {
    const items = analyses.filter((a) => a.slot === slot);
    return {
      slot,
      count: items.length,
      calories: items.reduce((s, a) => s + a.calories, 0),
      proteinG: Math.round(items.reduce((s, a) => s + a.proteinG, 0) * 10) / 10,
    };
  });

  const calories = analyses.reduce((s, a) => s + a.calories, 0);
  const proteinG = Math.round(analyses.reduce((s, a) => s + a.proteinG, 0) * 10) / 10;
  const carbsG = Math.round(analyses.reduce((s, a) => s + a.carbsG, 0) * 10) / 10;
  const fatG = Math.round(analyses.reduce((s, a) => s + a.fatG, 0) * 10) / 10;
  const avgScore =
    analyses.length > 0
      ? Math.round(analyses.reduce((s, a) => s + a.score, 0) / analyses.length)
      : null;
  const best = analyses.length > 0 ? [...analyses].sort((a, b) => b.score - a.score)[0] : null;
  const bestPlate = best ? best.items.map((it) => it.name).join(", ") || best.slot : null;

  const pct = (eaten: number, target: number | undefined): number | null =>
    target && target > 0 ? Math.round((eaten / target) * 100) : null;
  const caloriesPct = targets ? pct(calories, targets.calories) : null;
  const proteinPct = targets ? pct(proteinG, targets.proteinG) : null;
  const carbsPct = targets ? pct(carbsG, targets.carbsG) : null;
  const fatPct = targets ? pct(fatG, targets.fatG) : null;

  const wins: string[] = [];
  const fixes: string[] = [];

  if (analyses.length === 0) {
    return {
      day,
      isToday,
      count: 0,
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      caloriesPct,
      proteinPct,
      carbsPct,
      fatPct,
      avgScore,
      bestPlate,
      slots,
      grade: "Not logged yet",
      headline: isToday
        ? "No meals logged yet today — snap your first plate below and it will show up here."
        : "No meals were logged on this day.",
      wins,
      fixes,
    };
  }

  // --- What went well -------------------------------------------------
  if (proteinPct !== null && proteinPct >= 90) {
    wins.push(`Protein on target — ${proteinG}g is ${proteinPct}% of your ${targets!.proteinG}g goal.`);
  }
  if (caloriesPct !== null && caloriesPct >= 90 && caloriesPct <= 110) {
    wins.push(`Calories right on target — ${calories.toLocaleString()} of ${targets!.calories.toLocaleString()} kcal.`);
  }
  if (avgScore !== null && avgScore >= 70) {
    wins.push(`Strong plates all day — average health score ${avgScore}/100.`);
  }
  const mainSlots = slots.filter((s) => s.slot !== "Snack");
  if (mainSlots.every((s) => s.count > 0)) {
    wins.push("All three main meals logged — no gaps in the day.");
  }
  if (best && best.score >= 85) {
    wins.push(`Best plate of the day scored ${best.score}/100 — ${bestPlate}.`);
  }
  if (!analyses.some((a) => a.verdict === "Treat meal")) {
    wins.push("No treat plates today.");
  }

  // --- What to fix tomorrow -------------------------------------------
  // Shortfalls only count once the day is done: before dinner time a low
  // total just means the later meals haven't been eaten yet. Over-eating
  // is flagged as soon as it happens.
  const dayDone = !isToday || now.getHours() >= SLOT_CUTOFF_HOUR.Dinner;
  if (proteinPct !== null && proteinPct < 70 && dayDone) {
    fixes.push(
      `Protein is short — ${proteinG}g is only ${proteinPct}% of your ${targets!.proteinG}g target. Add a protein food tomorrow: an egg, daal, or chicken with a meal.`
    );
  } else if (proteinPct !== null && proteinPct < 90 && dayDone) {
    fixes.push(
      `Protein nearly there at ${proteinPct}% — one more protein food tomorrow (a bowl of daal or a boiled egg) closes the gap.`
    );
  }
  if (caloriesPct !== null && caloriesPct > 120) {
    fixes.push(
      `Over your calorie target by ${caloriesPct - 100}% — keep tomorrow's dinner lighter, or skip the second helping.`
    );
  } else if (caloriesPct !== null && caloriesPct < 70 && dayDone) {
    fixes.push(
      `Well under your calorie target at ${caloriesPct}% — add a snack or a bigger lunch tomorrow so you don't run on empty.`
    );
  }
  if (fatPct !== null && fatPct > 120 && dayDone) {
    fixes.push(`Fat ran high at ${fatPct}% of target — go easy on fried food tomorrow.`);
  }
  if (avgScore !== null && avgScore < 55) {
    fixes.push(
      `Plates averaged ${avgScore}/100 today — pick one protein hero tomorrow (chicken, eggs, daal) and build the plate around it.`
    );
  }
  // Missed main meals: past days count any miss; today counts a miss only
  // once that meal's usual time has passed.
  for (const s of mainSlots) {
    if (s.count === 0) {
      const missed = !isToday || now.getHours() >= SLOT_CUTOFF_HOUR[s.slot];
      if (missed) {
        fixes.push(
          `${s.slot} wasn't logged — ${isToday ? "log it when you eat" : "a gap in the day"} so tomorrow's report is complete.`
        );
      }
    }
  }
  const treatCount = analyses.filter((a) => a.verdict === "Treat meal").length;
  if (treatCount >= 2) {
    fixes.push(`${treatCount} treat plates today — enjoy them, but keep treats to one a day.`);
  }

  // --- Grade + headline ------------------------------------------------
  let grade: DayGrade;
  let headline: string;
  if (caloriesPct !== null && proteinPct !== null) {
    // Today before dinner time is still in progress — the totals are
    // partial, so don't grade the day yet (unless it's already over).
    if (isToday && !dayDone && caloriesPct <= 120) {
      grade = "In progress";
      headline = `So far today — ${calories.toLocaleString()} kcal and ${proteinG}g protein logged. Keep logging and the full report lands tonight.`;
    } else if (caloriesPct >= 90 && caloriesPct <= 110 && proteinPct >= 90) {
      grade = "On target";
      headline = `A day right on plan — ${calories.toLocaleString()} kcal and ${proteinG}g protein against your targets.`;
    } else if (caloriesPct < 80) {
      grade = "Under target";
      headline = `You ate ${caloriesPct}% of your calorie target — a light day.`;
    } else if (caloriesPct > 120) {
      grade = "Over target";
      headline = `You ate ${caloriesPct}% of your calorie target — a heavy day.`;
    } else if (caloriesPct >= 80 && caloriesPct <= 120 && proteinPct >= 70) {
      grade = "Close";
      headline = `Close to plan — ${caloriesPct}% of calories and ${proteinPct}% of protein.`;
    } else {
      grade = "A mixed day";
      headline = `${caloriesPct}% of calories, ${proteinPct}% of protein — some parts on plan, some not.`;
    }
  } else {
    grade = "A mixed day";
    headline = `${analyses.length} ${analyses.length === 1 ? "meal" : "meals"} logged — ${calories.toLocaleString()} kcal, ${proteinG}g protein. Complete your profile in Settings to see totals against your targets.`;
  }

  return {
    day,
    isToday,
    count: analyses.length,
    calories,
    proteinG,
    carbsG,
    fatG,
    caloriesPct,
    proteinPct,
    carbsPct,
    fatPct,
    avgScore,
    bestPlate,
    slots,
    grade,
    headline,
    wins,
    fixes,
  };
}
