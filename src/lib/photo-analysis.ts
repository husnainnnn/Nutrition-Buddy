// Meal photo check — offline estimation.
//
// How it works: the user snaps a photo of their plate, then tells the app
// what's on it (by typing a description or picking foods from the database).
// The estimate is built from the same food database as the meal buddy, so
// every number is traceable to a real food — no black box, no API call, no
// key leaves the browser. The photo itself is downscaled in the browser and
// stored only in localStorage, alongside the analysis.
//
// The verdict is a simple, explainable score: protein share of calories,
// fat share, and whether the plate has a legume/whole food or a lean
// protein hero. The "better alternative" is a same-diet swap that beats the
// weakest item on the plate on protein per calorie.

import { FOODS, foodsForDiet, type Food } from "./meal-buddy";
import type { Diet, PhotoAnalysis, PhotoAnalysisItem, Verdict } from "./types";

export interface PlateResult {
  items: PhotoAnalysisItem[];
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  score: number; // 0..100
  verdict: Verdict;
  verdictNote: string;
  swap: {
    /** "swap" replaces the weakest item; "add" puts a protein food
     *  alongside a plate that is mostly staple carbs. */
    kind: "swap" | "add";
    fromName: string | null;
    toName: string;
    proteinDelta: number; // grams gained per serving swapped / added
    calorieDelta: number; // calories changed per serving (negative = fewer)
    note: string;
  } | null;
}

/** Foods that lift a plate: legumes, whole grains and the desi staples. */
const WHOLE_FOOD_IDS = new Set([
  "daal-masoor",
  "moong-daal",
  "chickpeas",
  "rajma",
  "roasted-chana",
  "oats",
]);

export function analysePlate(
  picked: { foodId: string; servings: number }[],
  diet: Diet
): PlateResult | null {
  const items: PhotoAnalysisItem[] = [];
  for (const p of picked) {
    const food = FOODS.find((f) => f.id === p.foodId);
    if (!food || p.servings <= 0) continue;
    items.push({
      foodId: food.id,
      name: food.name,
      servings: p.servings,
      calories: Math.round(food.calories * p.servings),
      proteinG: Math.round(food.proteinG * p.servings * 10) / 10,
      carbsG: Math.round(food.carbsG * p.servings * 10) / 10,
      fatG: Math.round(food.fatG * p.servings * 10) / 10,
    });
  }
  if (items.length === 0) return null;

  const totals = items.reduce(
    (acc, it) => ({
      calories: acc.calories + it.calories,
      proteinG: acc.proteinG + it.proteinG,
      carbsG: acc.carbsG + it.carbsG,
      fatG: acc.fatG + it.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  const proteinKcal = totals.proteinG * 4;
  const fatKcal = totals.fatG * 9;
  const proteinShare = totals.calories > 0 ? proteinKcal / totals.calories : 0;
  const fatShare = totals.calories > 0 ? fatKcal / totals.calories : 0;

  let score = 50;
  if (proteinShare >= 0.25) score += 25;
  else if (proteinShare >= 0.15) score += 12;
  else if (proteinShare >= 0.1) score += 4;
  else score -= 8;

  if (fatShare <= 0.25) score += 10;
  else if (fatShare <= 0.35) score += 2;
  else if (fatShare < 0.4) score -= 5;
  else score -= 12;

  const pickedFoods = items
    .map((it) => FOODS.find((f) => f.id === it.foodId))
    .filter((f): f is Food => Boolean(f));
  if (pickedFoods.some((f) => WHOLE_FOOD_IDS.has(f.id))) score += 5;
  if (pickedFoods.some((f) => f.proteinPer100g >= 20)) score += 5;
  score = Math.max(0, Math.min(100, Math.round(score)));

  const verdict: Verdict =
    score >= 75
      ? "Great choice"
      : score >= 55
        ? "Good meal"
        : score >= 35
          ? "Okay — room to improve"
          : "Treat meal";

  const verdictNote =
    verdict === "Great choice"
      ? "High in protein, sensible on fat — this plate pulls its weight."
      : verdict === "Good meal"
        ? "A solid plate. A little more protein would make it great."
        : verdict === "Okay — room to improve"
          ? "It fills you up, but protein is low for the calories — see the swap below."
          : "Heavy on calories, light on protein. Enjoy it as a treat, not an everyday plate.";

  return { ...totals, items, score, verdict, verdictNote, swap: findImprovement(pickedFoods, diet) };
}

/** Staple carbs — a plate of mostly these needs a protein food added,
 *  not a swap (nobody swaps their roti for a fish fillet). */
const STAPLE_IDS = new Set(["roti", "rice", "oats"]);

/** How to improve the plate: swap the weakest protein food for a better
 *  one, or — when the plate is mostly staple carbs — add a protein food
 *  alongside. Returns null when the plate is already strong. */
function findImprovement(pickedFoods: Food[], diet: Diet): PlateResult["swap"] {
  if (pickedFoods.length === 0) return null;
  const proteinPerCal = (f: Food) => (f.calories > 0 ? f.proteinG / f.calories : 0);
  const pickedIds = new Set(pickedFoods.map((f) => f.id));
  const candidates = foodsForDiet(diet)
    .filter((f) => !pickedIds.has(f.id))
    .sort((a, b) => proteinPerCal(b) - proteinPerCal(a));

  const weakest = [...pickedFoods].sort((a, b) => proteinPerCal(a) - proteinPerCal(b))[0];
  if (STAPLE_IDS.has(weakest.id)) {
    // Mostly carbs: suggest the best protein food to add to the plate.
    const best = candidates.find((f) => f.proteinG >= 10);
    if (!best) return null;
    return {
      kind: "add",
      fromName: null,
      toName: best.name,
      proteinDelta: best.proteinG,
      calorieDelta: best.calories,
      note: `The ${weakest.name.toLowerCase()} on this plate is mostly carbs — add ${best.name.toLowerCase()} alongside it for more protein.`,
    };
  }
  const best = candidates
    .filter((f) => proteinPerCal(f) > proteinPerCal(weakest) * 1.3)
    .filter((f) => f.proteinG >= weakest.proteinG * 0.8)[0];
  if (!best) return null;
  return {
    kind: "swap",
    fromName: weakest.name,
    toName: best.name,
    proteinDelta: Math.round((best.proteinG - weakest.proteinG) * 10) / 10,
    calorieDelta: best.calories - weakest.calories,
    note: `Same plate, better numbers — swap ${weakest.name.toLowerCase()} for ${best.name.toLowerCase()} next time.`,
  };
}

/** Word map for the "what's on the plate?" description box, including the
 *  Roman Urdu names people actually use. */
const SYNONYMS: Record<string, string[]> = {
  "daal-masoor": ["daal", "dal", "lentil", "masoor"],
  "moong-daal": ["moong", "daal", "dal"],
  chickpeas: ["chana", "chickpea", "chaat"],
  "roasted-chana": ["chana", "roasted"],
  eggs: ["egg", "anda", "ande"],
  "chicken-breast": ["chicken", "murghi", "salan", "tikka"],
  roti: ["roti", "chapati", "chapatti", "paratha"],
  rice: ["rice", "chawal", "biryani", "pulao"],
  fish: ["fish", "machli", "rohu", "tilapia"],
  paneer: ["paneer"],
  lassi: ["lassi"],
  milk: ["milk", "doodh"],
  oats: ["oats", "dalia", "porridge"],
  "greek-yogurt": ["yogurt", "dahi", "greek"],
  almonds: ["almond", "badam"],
  "peanut-butter": ["peanut"],
  "beef-lean": ["beef", "gosht", "mutton"],
  "soya-chunks": ["soya", "soy"],
  tofu: ["tofu"],
  "besan-chilla": ["chilla", "besan"],
  rajma: ["rajma", "kidney"],
};

/** Match a free-text description against the food database. Returns the
 *  foods mentioned, in database order, for the user's diet. */
export function matchFoods(query: string, diet: Diet): Food[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z]+/)
    .map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t)) // rotis → roti
    .filter((t) => t.length > 1);
  if (tokens.length === 0) return [];
  const hits: Food[] = [];
  for (const food of foodsForDiet(diet)) {
    const words = [
      ...food.name.toLowerCase().split(/[^a-z]+/),
      ...(SYNONYMS[food.id] ?? []),
    ];
    if (tokens.some((t) => words.includes(t))) hits.push(food);
  }
  return hits;
}

/** Build the stored record from a plate result. The photo stays in the
 *  browser — it is never uploaded anywhere. An optional check-in (hunger
 *  1–5, mood word) is stored with the plate when the user gave one. */
export function buildAnalysis(
  result: PlateResult,
  slot: PhotoAnalysis["slot"],
  photoDataUrl: string | null,
  description: string,
  checkin?: { hunger?: number | null; mood?: string | null }
): PhotoAnalysis {
  const hunger =
    typeof checkin?.hunger === "number" && checkin.hunger >= 1 && checkin.hunger <= 5
      ? checkin.hunger
      : undefined;
  const mood =
    typeof checkin?.mood === "string" && checkin.mood.trim().length > 0
      ? checkin.mood.trim()
      : undefined;
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    slot,
    photoDataUrl,
    description: description.trim(),
    items: result.items,
    calories: result.calories,
    proteinG: result.proteinG,
    carbsG: result.carbsG,
    fatG: result.fatG,
    score: result.score,
    verdict: result.verdict,
    verdictNote: result.verdictNote,
    ...(hunger !== undefined ? { hunger } : {}),
    ...(mood !== undefined ? { mood } : {}),
    swap: result.swap,
  };
}
