// Meal buddy — diet-based meal suggestions.
// A small food database (typical values, per 100g and per serving) plus a
// full day's plan for each diet. Values are estimates from standard
// nutrition references — brands and recipes vary a little, so the page
// says so. No API, no secrets, everything ships in the bundle.

import type { Diet } from "./types";

export type MealSlot = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface Food {
  id: string;
  name: string;
  /** A typical serving, e.g. "1 cup · 200g". */
  serving: string;
  /** Protein (g) in that serving. */
  proteinG: number;
  /** Calories in that serving. */
  calories: number;
  carbsG: number;
  fatG: number;
  /** Protein (g) per 100g — used to rank "which food gives which protein". */
  proteinPer100g: number;
  diets: Diet[];
  slots: MealSlot[];
  note?: string;
}

export interface PlanMeal {
  slot: MealSlot;
  title: string;
  detail: string;
  /** What's on the plate. */
  items: string[];
  calories: number;
  proteinG: number;
}

export interface DayPlan {
  label: string;
  intro: string;
  meals: PlanMeal[];
}

const VEG: Diet[] = ["veg", "non-veg", "desi", "high-protein"];
const VEG_ONLY: Diet[] = ["veg", "non-veg", "desi"];
const DESI: Diet[] = ["desi", "non-veg"];
const MEAT: Diet[] = ["non-veg", "high-protein"];

export const FOODS: Food[] = [
  {
    id: "chicken-breast",
    name: "Chicken breast, cooked",
    serving: "1 piece · 100g",
    proteinG: 31,
    calories: 165,
    carbsG: 0,
    fatG: 3.6,
    proteinPer100g: 31,
    diets: ["non-veg", "desi", "high-protein"],
    slots: ["Lunch", "Dinner"],
    note: "The leanest everyday protein — a palm-sized piece covers a third of most days.",
  },
  {
    id: "soya-chunks",
    name: "Soya chunks",
    serving: "½ cup dry · 50g",
    proteinG: 26,
    calories: 172,
    carbsG: 17,
    fatG: 0.5,
    proteinPer100g: 52,
    diets: ["veg", "high-protein"],
    slots: ["Lunch", "Dinner"],
    note: "The highest-protein vegetarian food here — soak, then cook like salan.",
  },
  {
    id: "eggs",
    name: "Eggs, boiled",
    serving: "2 eggs · 100g",
    proteinG: 13,
    calories: 155,
    carbsG: 1,
    fatG: 11,
    proteinPer100g: 13,
    diets: ["non-veg", "desi", "high-protein"], // desi plans serve anda paratha
    slots: ["Breakfast", "Snack"],
    note: "Cheap, complete protein — the white is almost pure protein.",
  },
  {
    id: "beef-lean",
    name: "Beef, lean, cooked",
    serving: "1 serving · 100g",
    proteinG: 26,
    calories: 250,
    carbsG: 0,
    fatG: 15,
    proteinPer100g: 26,
    diets: ["non-veg", "desi"],
    slots: ["Lunch", "Dinner"],
    note: "High protein, but also high in fat — keep it to once or twice a week.",
  },
  {
    id: "fish",
    name: "Fish (rohu / tilapia), grilled",
    serving: "1 fillet · 100g",
    proteinG: 22,
    calories: 120,
    carbsG: 0,
    fatG: 3,
    proteinPer100g: 22,
    diets: ["non-veg", "desi", "high-protein"],
    slots: ["Lunch", "Dinner"],
    note: "Lean protein with healthy fats — grill it, don't deep-fry it.",
  },
  {
    id: "roasted-chana",
    name: "Roasted chana",
    serving: "1 cup · 100g",
    proteinG: 19,
    calories: 360,
    carbsG: 57,
    fatG: 6,
    proteinPer100g: 19,
    diets: VEG,
    slots: ["Snack"],
    note: "The classic desi snack — a handful beats a packet of crisps every time.",
  },
  {
    id: "paneer",
    name: "Paneer",
    serving: "1 serving · 100g",
    proteinG: 18,
    calories: 265,
    carbsG: 3.6,
    fatG: 20,
    proteinPer100g: 18,
    diets: VEG_ONLY,
    slots: ["Lunch", "Dinner"],
    note: "The vegetarian answer to chicken — rich, but watch the fat if you fry it.",
  },
  {
    id: "almonds",
    name: "Almonds",
    serving: "A handful · 30g",
    proteinG: 6,
    calories: 175,
    carbsG: 6,
    fatG: 15,
    proteinPer100g: 21,
    diets: VEG,
    slots: ["Breakfast", "Snack"],
    note: "Protein plus healthy fats — a small handful, not the whole bag.",
  },
  {
    id: "greek-yogurt",
    name: "Greek yogurt",
    serving: "1 cup · 170g",
    proteinG: 17,
    calories: 100,
    carbsG: 6,
    fatG: 0.7,
    proteinPer100g: 10,
    diets: VEG,
    slots: ["Breakfast", "Snack"],
    note: "Double the protein of regular yogurt for the same spoonfuls.",
  },
  {
    id: "peanut-butter",
    name: "Peanut butter",
    serving: "2 tbsp · 32g",
    proteinG: 8,
    calories: 190,
    carbsG: 6,
    fatG: 16,
    proteinPer100g: 25,
    diets: VEG,
    slots: ["Breakfast", "Snack"],
    note: "Protein-dense, but calorie-dense too — two spoonfuls is a serving.",
  },
  {
    id: "daal-masoor",
    name: "Daal masoor, cooked",
    serving: "1 cup · 200g",
    proteinG: 18,
    calories: 230,
    carbsG: 40,
    fatG: 1,
    proteinPer100g: 9,
    diets: VEG,
    slots: ["Lunch", "Dinner"],
    note: "The desi protein staple — a cup of daal is a proper protein serving.",
  },
  {
    id: "moong-daal",
    name: "Moong daal, cooked",
    serving: "1 cup · 200g",
    proteinG: 14,
    calories: 180,
    carbsG: 30,
    fatG: 1,
    proteinPer100g: 7,
    diets: VEG,
    slots: ["Lunch", "Dinner"],
    note: "Light on the stomach, easy to digest — good for dinner.",
  },
  {
    id: "chickpeas",
    name: "Chickpeas, boiled",
    serving: "1 cup · 160g",
    proteinG: 14,
    calories: 260,
    carbsG: 44,
    fatG: 4,
    proteinPer100g: 9,
    diets: VEG,
    slots: ["Lunch", "Snack"],
    note: "Chana chaat or chana salan — fibre and protein in one bowl.",
  },
  {
    id: "rajma",
    name: "Rajma (kidney beans), cooked",
    serving: "1 cup · 180g",
    proteinG: 15,
    calories: 225,
    carbsG: 40,
    fatG: 1,
    proteinPer100g: 8,
    diets: VEG,
    slots: ["Lunch", "Dinner"],
  },
  {
    id: "oats",
    name: "Oats",
    serving: "½ cup dry · 40g",
    proteinG: 5,
    calories: 150,
    carbsG: 27,
    fatG: 3,
    proteinPer100g: 13,
    diets: VEG,
    slots: ["Breakfast"],
    note: "Slow-release carbs with a little protein — cook in milk to add more.",
  },
  {
    id: "tofu",
    name: "Tofu",
    serving: "1 serving · 100g",
    proteinG: 8,
    calories: 76,
    carbsG: 2,
    fatG: 4.8,
    proteinPer100g: 8,
    diets: ["veg", "high-protein"],
    slots: ["Lunch", "Dinner"],
    note: "Light and low-calorie — stir-fry it with sabzi and masala.",
  },
  {
    id: "besan-chilla",
    name: "Besan chilla",
    serving: "1 piece · 80g",
    proteinG: 8,
    calories: 150,
    carbsG: 18,
    fatG: 5,
    proteinPer100g: 10,
    diets: VEG,
    slots: ["Breakfast", "Snack"],
    note: "A chickpea-flour pancake — more protein than a plain paratha.",
  },
  {
    id: "roti",
    name: "Roti (whole wheat)",
    serving: "1 medium · 40g",
    proteinG: 3.5,
    calories: 110,
    carbsG: 22,
    fatG: 1,
    proteinPer100g: 9,
    diets: VEG,
    slots: ["Breakfast", "Lunch", "Dinner"],
    note: "Not a protein food on its own — it carries the daal or salan that is.",
  },
  {
    id: "rice",
    name: "Basmati rice, cooked",
    serving: "1 cup · 180g",
    proteinG: 5,
    calories: 230,
    carbsG: 50,
    fatG: 0.5,
    proteinPer100g: 2.7,
    diets: VEG,
    slots: ["Lunch", "Dinner"],
    note: "Mostly carbs — pair it with daal and the pair covers all the amino acids.",
  },
  {
    id: "milk",
    name: "Milk (whole)",
    serving: "1 glass · 250ml",
    proteinG: 8,
    calories: 150,
    carbsG: 12,
    fatG: 8,
    proteinPer100g: 3.2,
    diets: VEG,
    slots: ["Breakfast", "Snack"],
  },
  {
    id: "lassi",
    name: "Lassi",
    serving: "1 glass · 250ml",
    proteinG: 9,
    calories: 160,
    carbsG: 18,
    fatG: 6,
    proteinPer100g: 3.5,
    diets: DESI,
    slots: ["Breakfast", "Snack"],
    note: "Yogurt-based, so it brings protein — skip the extra sugar if you can.",
  },
];

export function foodsForDiet(diet: Diet): Food[] {
  return FOODS.filter((f) => f.diets.includes(diet));
}

/** Foods ranked by protein per 100g, best first, for the chosen diet. */
export function proteinHeroes(diet: Diet): Food[] {
  return foodsForDiet(diet).sort((a, b) => b.proteinPer100g - a.proteinPer100g);
}

export const MEAL_PLANS: Record<Diet, DayPlan> = {
  veg: {
    label: "Vegetarian",
    intro: "No meat, fish or eggs — protein comes from daal, paneer, soya and dairy.",
    meals: [
      {
        slot: "Breakfast",
        title: "Oats, milk & almonds",
        detail: "Oats cooked in milk, topped with a handful of almonds.",
        items: ["Oats", "Milk", "Almonds"],
        calories: 475,
        proteinG: 19,
      },
      {
        slot: "Lunch",
        title: "Daal, roti & sabzi",
        detail: "A cup of masoor daal with two rotis, sabzi and a spoon of yogurt.",
        items: ["Daal masoor", "Roti", "Greek yogurt"],
        calories: 500,
        proteinG: 30,
      },
      {
        slot: "Dinner",
        title: "Paneer & roti",
        detail: "Paneer salan with two rotis and a cucumber-tomato salad.",
        items: ["Paneer", "Roti"],
        calories: 515,
        proteinG: 25,
      },
      {
        slot: "Snack",
        title: "Roasted chana & lassi",
        detail: "A small bowl of roasted chana with a glass of lassi.",
        items: ["Roasted chana", "Lassi"],
        calories: 340,
        proteinG: 19,
      },
    ],
  },
  "non-veg": {
    label: "Non-veg",
    intro: "Everything on the table — meat, eggs and fish alongside daal and roti.",
    meals: [
      {
        slot: "Breakfast",
        title: "Anda & roti",
        detail: "Two boiled eggs with two rotis and a cup of chai.",
        items: ["Eggs", "Roti"],
        calories: 375,
        proteinG: 20,
      },
      {
        slot: "Lunch",
        title: "Chicken salan & roti",
        detail: "Chicken salan with two rotis and a fresh salad.",
        items: ["Chicken breast", "Roti"],
        calories: 500,
        proteinG: 53,
      },
      {
        slot: "Dinner",
        title: "Grilled fish & rice",
        detail: "A grilled fish fillet with a cup of basmati rice.",
        items: ["Fish", "Basmati rice"],
        calories: 410,
        proteinG: 38,
      },
      {
        slot: "Snack",
        title: "Greek yogurt & almonds",
        detail: "A cup of Greek yogurt with a handful of almonds.",
        items: ["Greek yogurt", "Almonds"],
        calories: 275,
        proteinG: 23,
      },
    ],
  },
  desi: {
    label: "Desi",
    intro: "Pakistani home food — daal, roti, salan and chana, as it comes from the kitchen.",
    meals: [
      {
        slot: "Breakfast",
        title: "Anda paratha & lassi",
        detail: "One egg with a paratha and a glass of lassi.",
        items: ["Eggs", "Roti", "Lassi"],
        calories: 420,
        proteinG: 18,
      },
      {
        slot: "Lunch",
        title: "Daal chawal & salad",
        detail: "Masoor daal over basmati rice with onion-tomato salad.",
        items: ["Daal masoor", "Basmati rice"],
        calories: 605,
        proteinG: 26,
      },
      {
        slot: "Dinner",
        title: "Chicken salan & roti",
        detail: "Chicken salan with two rotis — the everyday desi dinner.",
        items: ["Chicken breast", "Roti"],
        calories: 500,
        proteinG: 53,
      },
      {
        slot: "Snack",
        title: "Chana chaat",
        detail: "Boiled chickpeas with onion, tomato, lemon and chaat masala.",
        items: ["Chickpeas"],
        calories: 280,
        proteinG: 14,
      },
    ],
  },
  "high-protein": {
    label: "High protein",
    intro: "Protein first at every meal, whatever the source — built for muscle.",
    meals: [
      {
        slot: "Breakfast",
        title: "Eggs, oats & yogurt",
        detail: "Three boiled eggs, oats in milk, and a cup of Greek yogurt.",
        items: ["Eggs", "Oats", "Greek yogurt"],
        calories: 480,
        proteinG: 41,
      },
      {
        slot: "Lunch",
        title: "Chicken, daal & roti",
        detail: "Chicken breast with half a cup of daal and one roti.",
        items: ["Chicken breast", "Daal masoor", "Roti"],
        calories: 475,
        proteinG: 59,
      },
      {
        slot: "Dinner",
        title: "Fish & soya",
        detail: "Grilled fish with a soya-chunk salan.",
        items: ["Fish", "Soya chunks"],
        calories: 352,
        proteinG: 59,
      },
      {
        slot: "Snack",
        title: "Roasted chana & peanut butter",
        detail: "Roasted chana with a spoon of peanut butter on the side.",
        items: ["Roasted chana", "Peanut butter"],
        calories: 275,
        proteinG: 14,
      },
    ],
  },
};

export function planTotals(plan: DayPlan): { calories: number; proteinG: number } {
  return plan.meals.reduce(
    (acc, m) => ({ calories: acc.calories + m.calories, proteinG: acc.proteinG + m.proteinG }),
    { calories: 0, proteinG: 0 }
  );
}
