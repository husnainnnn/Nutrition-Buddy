// Nutrition Buddy — shared types.
// Per-user data. Supabase Auth is wired in when env vars are set (later
// milestone); until then everything lives in localStorage demo mode.

export type Gender = "female" | "male" | "other";

export type ActivityLevel =
  | "sedentary" // desk, little exercise
  | "light" // light exercise 1-3 days/week
  | "moderate" // moderate exercise 3-5 days/week
  | "active" // hard exercise 6-7 days/week
  | "very-active"; // physical job + training

export type Goal = "lose" | "maintain" | "gain" | "muscle";

export type Diet = "veg" | "non-veg" | "desi" | "high-protein";

export interface Profile {
  name: string;
  age: number | null;
  gender: Gender;
  weightKg: number | null;
  heightCm: number | null;
  activity: ActivityLevel;
  goal: Goal;
  diet: Diet;
  /** Water goal in glasses per day (8 = the usual default). */
  waterGlasses: number;
  onboardingDone: boolean;
}

export interface Settings {
  /** Optional third-party photo-analysis API key, stored only in the
   *  user's own browser. Never committed, never synced. */
  photoApiKey: string;
}

/** One weigh-in: the date (local "YYYY-MM-DD") and the weight that day. */
export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
}

/** Reminder preferences. Reminders are in-app nudges: when the app is
 *  open it points out a missed meal or a weigh-in day. Nothing is sent
 *  anywhere and no notification permission is needed. */
export interface Reminders {
  /** Nudge when a main meal's usual time has passed and it isn't logged. */
  mealLog: boolean;
  /** Nudge to weigh in on one chosen day each week. */
  weighIn: boolean;
  /** Day of the week for the weigh-in nudge (0 = Sunday … 6 = Saturday). */
  weighInDay: number;
}

export const WEEKDAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type Verdict = "Great choice" | "Good meal" | "Okay — room to improve" | "Treat meal";

export interface PhotoAnalysisItem {
  foodId: string;
  name: string;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/** One analysed plate: the photo (downscaled data URL, browser-only),
 *  the foods matched on it, the estimate, the verdict and the swap. */
export interface PhotoAnalysis {
  id: string;
  createdAt: string; // ISO timestamp
  slot: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  photoDataUrl: string | null;
  description: string;
  items: PhotoAnalysisItem[];
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  score: number; // 0..100
  verdict: Verdict;
  verdictNote: string;
  /** Optional check-in saved with the plate: how hungry you were before
   *  the meal (1–5) and how you were feeling. Older plates have neither. */
  hunger?: number;
  mood?: string;
  swap: {
    kind: "swap" | "add";
    fromName: string | null;
    toName: string;
    proteinDelta: number;
    calorieDelta: number;
    note: string;
  } | null;
}

export interface AppState {
  profile: Profile;
  settings: Settings;
  /** Saved photo analyses, newest first. Kept small (see store cap). */
  analyses: PhotoAnalysis[];
  /** Weigh-ins, newest first. The latest one is the current weight. */
  weights: WeightEntry[];
  reminders: Reminders;
  /** Glasses of water drunk per local day ("YYYY-MM-DD" → count). */
  water: Record<string, number>;
  /** Food ids the user starred — shown first when picking foods. */
  favouriteFoods: string[];
}

export const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string; hint: string }[] = [
  { value: "sedentary", label: "Mostly sitting", hint: "Desk work, little exercise" },
  { value: "light", label: "Lightly active", hint: "Light exercise 1–3 days a week" },
  { value: "moderate", label: "Moderately active", hint: "Exercise 3–5 days a week" },
  { value: "active", label: "Very active", hint: "Hard exercise 6–7 days a week" },
  { value: "very-active", label: "Extremely active", hint: "Physical job plus daily training" },
];

export const GOAL_OPTIONS: { value: Goal; label: string; hint: string }[] = [
  { value: "lose", label: "Lose weight", hint: "A steady, healthy deficit" },
  { value: "maintain", label: "Stay the same", hint: "Keep your current weight" },
  { value: "gain", label: "Gain weight", hint: "A gentle surplus" },
  { value: "muscle", label: "Build muscle", hint: "More protein, slow bulk" },
];

export const DIET_OPTIONS: { value: Diet; label: string; hint: string }[] = [
  { value: "veg", label: "Vegetarian", hint: "No meat, fish or eggs" },
  { value: "non-veg", label: "Non-veg", hint: "Everything, including meat" },
  { value: "desi", label: "Desi", hint: "Pakistani home food — daal, roti, salan" },
  { value: "high-protein", label: "High protein", hint: "Protein first, whatever the source" },
];

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Prefer not to say" },
];

export function defaultProfile(): Profile {
  return {
    name: "",
    age: null,
    gender: "female",
    weightKg: null,
    heightCm: null,
    activity: "moderate",
    goal: "maintain",
    diet: "desi",
    waterGlasses: 8,
    onboardingDone: false,
  };
}

export function emptyState(): AppState {
  return {
    profile: defaultProfile(),
    settings: { photoApiKey: "" },
    analyses: [],
    weights: [],
    reminders: { mealLog: true, weighIn: true, weighInDay: 1 },
    water: {},
    favouriteFoods: [],
  };
}

export function profileComplete(p: Profile): boolean {
  return (
    p.name.trim().length > 0 &&
    p.age !== null &&
    p.age > 0 &&
    p.weightKg !== null &&
    p.weightKg > 0 &&
    p.heightCm !== null &&
    p.heightCm > 0
  );
}
