// DEMO SEED — clearly marked as demo.
// Generic sample values only, so a new user sees a realistic app out of
// the box. Nobody's real data lives here: every user replaces it with
// their own answers during onboarding or from Settings.

import type { AppState, PhotoAnalysis, WeightEntry } from "./types";
import { dayKey } from "./daily-report";
import { analysePlate, buildAnalysis } from "./photo-analysis";

export const DEMO_PROFILE: AppState["profile"] = {
  name: "Demo User",
  age: 21,
  gender: "female",
  weightKg: 62,
  heightCm: 165,
  activity: "moderate",
  goal: "maintain",
  diet: "desi",
  waterGlasses: 8,
  onboardingDone: true,
};

/** A month of steady weigh-ins for the demo user, ending at the current
 *  62 kg — so the Progress page's chart and stats have something to show. */
export const DEMO_WEIGHTS: WeightEntry[] = [
  { id: "demo-w1", date: "2026-11-05", weightKg: 64.2 },
  { id: "demo-w2", date: "2026-11-12", weightKg: 63.8 },
  { id: "demo-w3", date: "2026-11-19", weightKg: 63.4 },
  { id: "demo-w4", date: "2026-11-26", weightKg: 62.8 },
  { id: "demo-w5", date: "2026-12-02", weightKg: 62.0 },
];

export function buildDemoState(): AppState {
  return {
    profile: { ...DEMO_PROFILE },
    settings: { photoApiKey: "" },
    // One plate from yesterday's lunch, with a hunger + mood check-in —
    // so "Recent" foods, "Past days" and the check-in display all have
    // something to show, while today's log stays a clean empty state.
    analyses: [demoPlate()].filter((a): a is PhotoAnalysis => a !== null),
    weights: DEMO_WEIGHTS.map((w) => ({ ...w })),
    reminders: { mealLog: true, weighIn: true, weighInDay: 1 },
    // 5 of 8 glasses drunk today, so the water tracker shows a real state.
    water: { [dayKey(new Date())]: 5 },
    favouriteFoods: ["chicken-breast", "daal-masoor", "eggs"],
  };
}

/** Yesterday's lunch: daal chawal and 2 rotis, logged very hungry and
 *  calm. Dated yesterday at 1:05 pm so it lands in "Past days". */
function demoPlate(): PhotoAnalysis | null {
  const result = analysePlate(
    [
      { foodId: "daal-masoor", servings: 1 },
      { foodId: "rice", servings: 1 },
      { foodId: "roti", servings: 2 },
    ],
    "desi"
  );
  if (!result) return null;
  const plate = buildAnalysis(result, "Lunch", null, "Daal chawal, 2 rotis", {
    hunger: 4,
    mood: "calm",
  });
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(13, 5, 0, 0);
  return { ...plate, createdAt: d.toISOString() };
}
