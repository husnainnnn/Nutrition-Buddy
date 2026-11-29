// Nutrition engine — BMR/TDEE + daily targets from the user's profile.
// Pure functions, no I/O, so the same maths can be reused by the meal
// buddy, the daily log and the end-of-day report. Targets are derived,
// never stored: change the profile in Settings and they update at once.

import type { ActivityLevel, Goal, Profile } from "./types";

export type BmiCategory = "underweight" | "healthy" | "overweight" | "obese";

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  calories: number;
  proteinG: number;
  proteinPerKg: number;
  carbsG: number;
  fatG: number;
  waterGlasses: number;
  bmi: number;
  bmiCategory: BmiCategory;
  goalAdjustment: number;
  goalNote: string;
  activityFactor: number;
  activityLabel: string;
  mealSplit: { label: string; share: number; calories: number }[];
}

/** TDEE activity multipliers (standard Mifflin-St Jeor factors). */
export const ACTIVITY_FACTORS: Record<ActivityLevel, { factor: number; label: string }> = {
  sedentary: { factor: 1.2, label: "Mostly sitting" },
  light: { factor: 1.375, label: "Lightly active" },
  moderate: { factor: 1.55, label: "Moderately active" },
  active: { factor: 1.725, label: "Very active" },
  "very-active": { factor: 1.9, label: "Extremely active" },
};

/** Daily calorie shift per goal — a steady, healthy pace, not a crash. */
export const GOAL_ADJUSTMENTS: Record<Goal, { kcal: number; note: string }> = {
  lose: { kcal: -500, note: "A steady 500 kcal deficit — about half a kilo a week." },
  maintain: { kcal: 0, note: "No change — your target matches what you burn in a day." },
  gain: { kcal: 300, note: "A gentle 300 kcal surplus, so you gain slowly and steadily." },
  muscle: { kcal: 250, note: "A small 250 kcal surplus, so the extra goes to muscle, not fat." },
};

/** Protein grams per kilo of body weight, by goal. A high-protein diet
 *  adds a little more on top. */
export const PROTEIN_PER_KG: Record<Goal, number> = {
  lose: 1.8, // extra protein protects muscle while in a deficit
  maintain: 1.4,
  gain: 1.6,
  muscle: 2.0,
};

const HIGH_PROTEIN_BONUS = 0.2;

/** How a day's calories split across meals (shares of the daily target). */
export const MEAL_SPLIT: { label: string; share: number }[] = [
  { label: "Breakfast", share: 0.25 },
  { label: "Lunch", share: 0.35 },
  { label: "Dinner", share: 0.3 },
  { label: "Snack", share: 0.1 },
];

export const BMI_CATEGORY_LABELS: Record<BmiCategory, { label: string; note: string }> = {
  underweight: {
    label: "Underweight",
    note: "Below the healthy range — a gentle surplus helps.",
  },
  healthy: { label: "Healthy range", note: "Right where you want to be." },
  overweight: {
    label: "Overweight",
    note: "A little above the healthy range — a steady deficit helps.",
  },
  obese: {
    label: "Obese",
    note: "Well above the healthy range — take it steady, small steps.",
  },
};

export function bmiCategoryFor(bmi: number): BmiCategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "healthy";
  if (bmi < 30) return "overweight";
  return "obese";
}

/**
 * Mifflin-St Jeor BMR: 10 × weight + 6.25 × height − 5 × age, then +5 for
 * men and −161 for women. "Prefer not to say" uses the average of the two.
 */
export function calculateBMR(p: Profile): number | null {
  if (!p.age || !p.weightKg || !p.heightCm) return null;
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  if (p.gender === "male") return base + 5;
  if (p.gender === "female") return base - 161;
  return base - 78; // average of +5 and −161
}

/** Full daily targets for a profile, or null when age/weight/height are missing. */
export function calculateTargets(p: Profile): NutritionTargets | null {
  const bmr = calculateBMR(p);
  if (bmr === null || !p.weightKg || !p.heightCm) return null;

  const { factor, label: activityLabel } = ACTIVITY_FACTORS[p.activity];
  const tdee = bmr * factor;
  const goal = GOAL_ADJUSTMENTS[p.goal];
  // Round the calorie target to the nearest 5 — easier to remember.
  const calories = Math.round((tdee + goal.kcal) / 5) * 5;

  const proteinPerKg = PROTEIN_PER_KG[p.goal] + (p.diet === "high-protein" ? HIGH_PROTEIN_BONUS : 0);
  const proteinG = Math.round(p.weightKg * proteinPerKg);
  // Fat takes 25% of calories; carbs take whatever is left.
  const fatG = Math.round((calories * 0.25) / 9);
  const carbsG = Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4));

  const bmi = p.weightKg / Math.pow(p.heightCm / 100, 2);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories,
    proteinG,
    proteinPerKg,
    carbsG,
    fatG,
    waterGlasses: p.waterGlasses,
    bmi,
    bmiCategory: bmiCategoryFor(bmi),
    goalAdjustment: goal.kcal,
    goalNote: goal.note,
    activityFactor: factor,
    activityLabel,
    mealSplit: MEAL_SPLIT.map((m) => ({
      ...m,
      calories: Math.round((calories * m.share) / 5) * 5,
    })),
  };
}
