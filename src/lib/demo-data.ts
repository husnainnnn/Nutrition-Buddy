// DEMO SEED — clearly marked as demo.
// Generic sample values only, so a new user sees a realistic app out of
// the box. Nobody's real data lives here: every user replaces it with
// their own answers during onboarding or from Settings.

import type { AppState } from "./types";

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

export function buildDemoState(): AppState {
  return {
    profile: { ...DEMO_PROFILE },
    settings: { photoApiKey: "" },
    analyses: [],
  };
}
