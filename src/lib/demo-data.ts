// DEMO SEED — clearly marked as demo.
// Generic sample values only, so a new user sees a realistic app out of
// the box. Nobody's real data lives here: every user replaces it with
// their own answers during onboarding or from Settings.

import type { AppState, WeightEntry } from "./types";
import { dayKey } from "./daily-report";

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
    analyses: [],
    weights: DEMO_WEIGHTS.map((w) => ({ ...w })),
    reminders: { mealLog: true, weighIn: true, weighInDay: 1 },
    // 5 of 8 glasses drunk today, so the water tracker shows a real state.
    water: { [dayKey(new Date())]: 5 },
    favouriteFoods: ["chicken-breast", "daal-masoor", "eggs"],
  };
}
