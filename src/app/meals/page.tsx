// Meals — Meal buddy (Mon 30 Nov).
// Diet-based meal suggestions: a full day's plan for the user's diet, and
// a "which food gives which protein" list ranked by protein per 100g.
// The plan is a template — totals are compared against the user's own
// targets from the nutrition engine, so they can see how close it lands.

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useData } from "@/lib/store";
import { calculateTargets } from "@/lib/nutrition";
import { DIET_OPTIONS, type Diet } from "@/lib/types";
import {
  MEAL_PLANS,
  planTotals,
  proteinHeroes,
  type Food,
} from "@/lib/meal-buddy";
import { Card, CardHeader, GhostButton, PrimaryButton, TextInput } from "@/components/ui";
import { FavouriteButton } from "@/components/FavouriteButton";
import { BowlIcon, LeafIcon } from "@/components/icons";

function DietTabs({
  diet,
  onChange,
}: {
  diet: Diet;
  onChange: (d: Diet) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="tablist"
      aria-label="Choose a diet to see its plan"
    >
      {DIET_OPTIONS.map((o) => {
        const selected = o.value === diet;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(o.value)}
            className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition active:scale-[0.98] ${
              selected
                ? "border-leaf-600 bg-leaf-600 text-white"
                : "border-cream-300 bg-white text-stone-700 hover:border-leaf-300 hover:text-leaf-800"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Protein coverage bar: plan protein against the user's daily target. */
function CoverageBar({
  label,
  planValue,
  targetValue,
  unit,
}: {
  label: string;
  planValue: number;
  targetValue: number;
  unit: string;
}) {
  const pct = Math.min(100, Math.round((planValue / targetValue) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-stone-700">{label}</span>
        <span className="text-stone-500">
          <span className="font-semibold text-stone-800">
            {planValue.toLocaleString()} {unit}
          </span>{" "}
          of {targetValue.toLocaleString()} {unit} · {pct}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200">
        <div
          className="h-full rounded-full bg-leaf-500 transition-[width] duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function FoodRow({ food, maxProtein }: { food: Food; maxProtein: number }) {
  const { state, toggleFavouriteFood } = useData();
  const isFavourite = state.favouriteFoods.includes(food.id);
  const width = Math.max(4, (food.proteinPer100g / maxProtein) * 100);
  return (
    <li className="animate-fade-in border-b border-cream-200 px-5 py-3.5 last:border-b-0">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex min-w-0 items-start gap-1">
          <FavouriteButton
            active={isFavourite}
            onToggle={() => toggleFavouriteFood(food.id)}
            foodName={food.name}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-stone-800">{food.name}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {food.serving} · {food.calories} kcal
            </p>
          </div>
        </div>
        <p className="shrink-0 text-right text-sm">
          <span className="font-bold text-leaf-700">{food.proteinG}g</span>{" "}
          <span className="text-stone-500">protein</span>
        </p>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-200">
          <div
            className="h-full rounded-full bg-leaf-500 transition-[width] duration-500 ease-out"
            style={{ width: `${width}%` }}
          />
        </div>
        <span className="w-20 shrink-0 text-right text-xs font-medium text-stone-500">
          {food.proteinPer100g}g / 100g
        </span>
      </div>
      {food.note ? (
        <p className="mt-1.5 text-xs leading-relaxed text-stone-500">{food.note}</p>
      ) : null}
    </li>
  );
}

export default function MealsPage() {
  const { state, updateProfile } = useData();
  const p = state.profile;
  const targets = calculateTargets(p);

  const [diet, setDiet] = useState<Diet>(p.diet);
  const [query, setQuery] = useState("");

  const plan = MEAL_PLANS[diet];
  const totals = planTotals(plan);
  const heroes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = proteinHeroes(diet);
    return q ? list.filter((f) => f.name.toLowerCase().includes(q)) : list;
  }, [diet, query]);
  const maxProtein = Math.max(...heroes.map((f) => f.proteinPer100g), 1);
  const isMyDiet = diet === p.diet;

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-leaf-900">
          <BowlIcon className="h-6 w-6 text-leaf-700" />
          Meal buddy
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          What to eat for your diet — and which food gives you how much protein.
        </p>
      </div>

      <div className="animate-fade-up">
        <DietTabs diet={diet} onChange={setDiet} />
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-600">
          <span>
            <strong className="text-stone-800">{plan.label} plan</strong> — {plan.intro}
          </span>
          {!isMyDiet ? (
            <button
              type="button"
              onClick={() => updateProfile({ diet })}
              className="font-semibold text-leaf-700 underline decoration-leaf-300 underline-offset-2 transition hover:text-leaf-800"
            >
              Make this my diet
            </button>
          ) : (
            <span className="rounded-full bg-leaf-100 px-2.5 py-0.5 text-xs font-semibold text-leaf-700">
              Your diet
            </span>
          )}
        </p>
      </div>

      <Card className="animate-fade-up">
        <CardHeader
          title={`A day on the ${plan.label.toLowerCase()} plan`}
          sub="Four meals, built from the foods above — adjust portions to hit your own targets."
        />
        <ul className="divide-y divide-cream-200">
          {plan.meals.map((m) => (
            <li key={m.slot} className="px-5 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-leaf-600">
                    {m.slot}
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-stone-800">{m.title}</p>
                </div>
                <p className="text-sm text-stone-500">
                  <span className="font-bold text-stone-800">{m.calories} kcal</span>
                  {" · "}
                  <span className="font-bold text-leaf-700">{m.proteinG}g protein</span>
                </p>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{m.detail}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-cream-100 px-2.5 py-1 text-xs font-medium text-stone-600"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="space-y-3 border-t border-cream-200 bg-cream-50 px-5 py-4">
          {targets ? (
            <>
              <CoverageBar
                label="Calories"
                planValue={totals.calories}
                targetValue={targets.calories}
                unit="kcal"
              />
              <CoverageBar
                label="Protein"
                planValue={totals.proteinG}
                targetValue={targets.proteinG}
                unit="g"
              />
              <p className="text-xs leading-relaxed text-stone-500">
                This plan gives {totals.calories.toLocaleString()} kcal and {totals.proteinG}g
                protein against your target of {targets.calories.toLocaleString()} kcal and{" "}
                {targets.proteinG}g protein. Short? Add a roti, a glass of milk, or an extra
                serving of daal. Over? Trim a serving — the plan is a template, not a rule.
              </p>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-stone-600">
              This plan gives{" "}
              <strong className="text-stone-800">
                {totals.calories.toLocaleString()} kcal and {totals.proteinG}g protein
              </strong>{" "}
              for the whole day.{" "}
              <Link href="/settings" className="font-semibold text-leaf-700 underline decoration-leaf-300 underline-offset-2">
                Complete your profile
              </Link>{" "}
              and it will be compared against your own daily targets.
            </p>
          )}
        </div>
      </Card>

      <Card className="animate-fade-up">
        <CardHeader
          title="Which food gives which protein"
          sub={`Ranked by protein per 100g, for the ${plan.label.toLowerCase()} diet. Values are typical estimates — brands and recipes vary a little.`}
        />
        <div className="border-b border-cream-200 px-5 py-3">
          <TextInput
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a food — try “daal” or “chicken”"
            aria-label="Search foods"
          />
        </div>
        {heroes.length > 0 ? (
          <ul>
            {heroes.map((f) => (
              <FoodRow key={f.id} food={f} maxProtein={maxProtein} />
            ))}
          </ul>
        ) : (
          <p className="px-5 py-6 text-center text-sm text-stone-500">
            No food matches “{query}” on the {plan.label.toLowerCase()} diet — try another
            name, or switch diet above.
          </p>
        )}
      </Card>

      <Card className="animate-fade-up p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700">
            <LeafIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-leaf-900">Eating something else?</h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">
              Snap a photo of any plate and get its calories, protein and a health verdict —
              even if it isn&apos;t on this list. Star a food above and it jumps to the top
              of the picker when you log.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/log">
                <PrimaryButton>Check a plate</PrimaryButton>
              </Link>
              <Link href="/settings">
                <GhostButton>Change my diet</GhostButton>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
