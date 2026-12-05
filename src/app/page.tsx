// Today — the home screen. The nutrition engine (Sun 29 Nov) turns the
// profile into real daily targets: BMR/TDEE, calories, protein, carbs and
// fat, plus a plain-English breakdown of how each number was worked out.

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useData } from "@/lib/store";
import { ACTIVITY_OPTIONS, DIET_OPTIONS, GOAL_OPTIONS } from "@/lib/types";
import {
  BMI_CATEGORY_LABELS,
  calculateTargets,
  type NutritionTargets,
} from "@/lib/nutrition";
import { Card, CardHeader } from "@/components/ui";
import { ProgressRing, useCountUp } from "@/components/ProgressRing";
import { analysesForDay, todayKey } from "@/lib/daily-report";
import { BowlIcon, CameraIcon, ChartIcon, DropletIcon, HeartIcon, LeafIcon, LogIcon, StarIcon } from "@/components/icons";
import { WaterTracker } from "@/components/WaterTracker";

function labelFor<T extends string>(options: { value: T; label: string }[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

/** One macro row: grams, calories, and a bar showing its share of the day. */
function MacroRow({
  name,
  grams,
  kcal,
  share,
  barClassName,
}: {
  name: string;
  grams: number;
  kcal: number;
  share: number; // 0..1 of the day's calories
  barClassName: string;
}) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(share * 100));
    return () => cancelAnimationFrame(id);
  }, [share]);

  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-stone-700">{name}</span>
        <span className="text-stone-500">
          <span className="font-semibold text-stone-800">{grams}g</span> · {kcal} kcal
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClassName}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

/** BMI scale: four solid segments with a marker showing where you sit. */
function BmiScale({ bmi }: { bmi: number }) {
  const pos = Math.max(0, Math.min(100, ((bmi - 14) / (40 - 14)) * 100));
  return (
    <div className="mt-3">
      <div className="relative flex h-2.5 overflow-hidden rounded-full">
        <span className="bg-stone-300" style={{ width: "17.3%" }} />
        <span className="bg-leaf-500" style={{ width: "25%" }} />
        <span className="bg-honey-400" style={{ width: "19.2%" }} />
        <span className="bg-tomato-500" style={{ width: "38.5%" }} />
        <span
          className="absolute top-[-3px] h-4 w-1 rounded-full bg-stone-800 transition-[left] duration-700 ease-out"
          style={{ left: `calc(${pos}% - 2px)` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-medium text-stone-400">
        <span>14</span>
        <span>18.5</span>
        <span>25</span>
        <span>30</span>
        <span>40</span>
      </div>
    </div>
  );
}

function TargetsCard({ t, loggedCalories }: { t: NutritionTargets; loggedCalories: number }) {
  const calories = useCountUp(t.calories);
  const logged = useCountUp(loggedCalories);
  const proteinKcal = t.proteinG * 4;
  const carbsKcal = t.carbsG * 4;
  const fatKcal = t.fatG * 9;
  const loggedPct = Math.round((loggedCalories / t.calories) * 100);

  return (
    <Card className="animate-fade-up p-5 md:col-span-1">
      <div className="flex items-center gap-2 text-leaf-700">
        <LeafIcon className="h-5 w-5" />
        <h2 className="text-sm font-semibold">Today&apos;s targets</h2>
      </div>

      <div className="mt-4 flex justify-center">
        <ProgressRing
          fraction={Math.min(1, loggedCalories / t.calories)}
          label={`${loggedCalories} of ${t.calories} kilocalories logged today`}
          fillClassName={loggedPct > 120 ? "stroke-tomato-500" : "stroke-leaf-600"}
        >
          <span className="text-3xl font-bold tracking-tight text-leaf-900">
            {calories.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-stone-500">kcal / day</span>
        </ProgressRing>
      </div>
      <p className="mt-2 text-center text-xs leading-relaxed text-stone-500">
        {loggedCalories > 0 ? (
          <>
            <span className="font-semibold text-leaf-700">
              {logged.toLocaleString()} kcal logged so far ({loggedPct}%)
            </span>{" "}
            — the ring fills up as you log meals.
          </>
        ) : (
          "Your whole day's budget, still ahead of you. Log meals from the Daily Log page and this ring will fill up as you eat."
        )}
      </p>

      <div className="mt-5 space-y-3.5">
        <MacroRow name="Protein" grams={t.proteinG} kcal={proteinKcal} share={proteinKcal / t.calories} barClassName="bg-leaf-500" />
        <MacroRow name="Carbs" grams={t.carbsG} kcal={carbsKcal} share={carbsKcal / t.calories} barClassName="bg-honey-400" />
        <MacroRow name="Fat" grams={t.fatG} kcal={fatKcal} share={fatKcal / t.calories} barClassName="bg-tomato-500" />
      </div>

      <div className="mt-5 rounded-xl bg-leaf-50 px-3.5 py-3">
        <WaterTracker />
      </div>

      <Link
        href="/settings"
        className="mt-4 inline-block rounded-lg bg-leaf-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-leaf-700"
      >
        Edit my profile
      </Link>
    </Card>
  );
}

const COMING = [
  {
    href: "/meals",
    date: "Live",
    icon: BowlIcon,
    title: "Meal buddy",
    text: "What to eat for your diet — a full day's plan, and which food gives you how much protein.",
  },
  {
    href: "/log",
    date: "Live",
    icon: CameraIcon,
    title: "Photo meal check",
    text: "Snap a photo of your plate and get calories, macros and a health verdict.",
  },
  {
    href: "/log",
    date: "Live",
    icon: LogIcon,
    title: "Daily log + report",
    text: "Log meals through the day and get an end-of-day report against your targets.",
  },
  {
    href: "/progress",
    date: "Live",
    icon: ChartIcon,
    title: "Progress",
    text: "Weight log, weekly charts, streaks and reminders.",
  },
  {
    href: "/",
    date: "Live",
    icon: DropletIcon,
    title: "Water tracking",
    text: "Tap a droplet for every glass you drink — your daily goal is on the targets card above.",
  },
  {
    href: "/log",
    date: "Live",
    icon: StarIcon,
    title: "Favourites & recent foods",
    text: "Star the foods you eat most, and your last week's plates show up first when you log.",
  },
  {
    href: "/log",
    date: "Live",
    icon: HeartIcon,
    title: "Hunger & mood check-ins",
    text: "Note how hungry you were and how you felt with each meal — spot patterns like stress eating.",
  },
];

export default function TodayPage() {
  const { state } = useData();
  const p = state.profile;
  const targets = calculateTargets(p);
  const bmiInfo = targets ? BMI_CATEGORY_LABELS[targets.bmiCategory] : null;
  const loggedCalories = analysesForDay(state.analyses, todayKey()).reduce(
    (s, a) => s + a.calories,
    0
  );

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-bold tracking-tight text-leaf-900">
          Salaam, {p.name || "friend"}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {targets
            ? "Your personal calorie and protein targets, worked out from your profile."
            : "Add your age, weight and height and your buddy will work out your targets."}
        </p>
      </div>

      <div className="stagger grid gap-4 md:grid-cols-3">
        {targets ? (
          <TargetsCard t={targets} loggedCalories={loggedCalories} />
        ) : (
          <Card className="animate-fade-up p-5">
            <div className="flex items-center gap-2 text-leaf-700">
              <LeafIcon className="h-5 w-5" />
              <h2 className="text-sm font-semibold">Today&apos;s targets</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Your calorie and protein targets need your age, weight and height — one of them
              is missing from your profile.
            </p>
            <Link
              href="/settings"
              className="mt-4 inline-block rounded-lg bg-leaf-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-leaf-700"
            >
              Complete my profile
            </Link>
          </Card>
        )}

        <Card className="animate-fade-up p-5">
          <div className="flex items-center gap-2 text-leaf-700">
            <LeafIcon className="h-5 w-5" />
            <h2 className="text-sm font-semibold">Your profile</h2>
          </div>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Age</dt><dd className="font-medium">{p.age ?? "—"} years</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Weight</dt><dd className="font-medium">{p.weightKg ?? "—"} kg</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Height</dt><dd className="font-medium">{p.heightCm ?? "—"} cm</dd></div>
            <div className="flex justify-between">
              <dt className="text-stone-500">BMI</dt>
              <dd className="font-medium">
                {targets ? targets.bmi.toFixed(1) : "—"}
                {bmiInfo ? <span className="ml-2 text-xs font-semibold text-leaf-700">{bmiInfo.label}</span> : null}
              </dd>
            </div>
          </dl>
          {targets ? <BmiScale bmi={targets.bmi} /> : null}
          {bmiInfo ? <p className="mt-2 text-xs leading-relaxed text-stone-500">{bmiInfo.note}</p> : null}
        </Card>

        <Card className="animate-fade-up p-5">
          <div className="flex items-center gap-2 text-leaf-700">
            <ChartIcon className="h-5 w-5" />
            <h2 className="text-sm font-semibold">Your plan</h2>
          </div>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Goal</dt><dd className="font-medium">{labelFor(GOAL_OPTIONS, p.goal)}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Activity</dt><dd className="font-medium">{labelFor(ACTIVITY_OPTIONS, p.activity)}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Diet</dt><dd className="font-medium">{labelFor(DIET_OPTIONS, p.diet)}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Water goal</dt><dd className="font-medium">{p.waterGlasses} glasses / day</dd></div>
          </dl>
          {targets ? (
            <p className="mt-3 rounded-xl bg-cream-100 px-3.5 py-2.5 text-xs leading-relaxed text-stone-600">
              {targets.goalNote}
            </p>
          ) : null}
        </Card>
      </div>

      {targets ? (
        <>
          <Card className="animate-fade-up">
            <CardHeader
              title="How we worked this out"
              sub="No black box — every number comes from your answers."
            />
            <ol className="space-y-3 p-5 text-sm leading-relaxed">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-xs font-bold text-leaf-700">1</span>
                <p className="text-stone-600">
                  <strong className="text-stone-800">Your body burns {targets.bmr.toLocaleString()} kcal at rest</strong>{" "}
                  (BMR, Mifflin-St Jeor) — from your age, weight, height and gender.
                </p>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-xs font-bold text-leaf-700">2</span>
                <p className="text-stone-600">
                  <strong className="text-stone-800">× {targets.activityFactor} for {targets.activityLabel.toLowerCase()}</strong>{" "}
                  gives {targets.tdee.toLocaleString()} kcal a day (TDEE) — what you actually burn.
                </p>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-xs font-bold text-leaf-700">3</span>
                <p className="text-stone-600">
                  <strong className="text-stone-800">
                    {targets.goalAdjustment === 0
                      ? "No change for your goal"
                      : `${targets.goalAdjustment > 0 ? "+" : ""}${targets.goalAdjustment} kcal for your goal`}
                  </strong>{" "}
                  — that is your <strong className="text-stone-800">{targets.calories.toLocaleString()} kcal target</strong>.
                </p>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-xs font-bold text-leaf-700">4</span>
                <p className="text-stone-600">
                  <strong className="text-stone-800">Protein {targets.proteinG}g</strong> — {p.weightKg} kg ×{" "}
                  {targets.proteinPerKg.toFixed(1)}g per kilo for your goal
                  {p.diet === "high-protein" ? " and high-protein diet" : ""}. Fat takes 25% of
                  your calories, carbs take the rest.
                </p>
              </li>
            </ol>
          </Card>

          <Card className="animate-fade-up">
            <CardHeader
              title="A day that fits your target"
              sub="Roughly how your calories split across the day — meal buddy turns this into real dishes on the Meals page."
            />
            <ul className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
              {targets.mealSplit.map((m) => (
                <li
                  key={m.label}
                  className="rounded-xl border border-cream-200 bg-cream-50 px-4 py-3"
                >
                  <p className="text-sm font-semibold text-stone-800">{m.label}</p>
                  <p className="mt-0.5 text-lg font-bold text-leaf-700">
                    {m.calories.toLocaleString()} <span className="text-xs font-medium text-stone-500">kcal</span>
                  </p>
                  <p className="text-xs text-stone-500">{Math.round(m.share * 100)}% of your day</p>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}

      <Card className="animate-fade-up">
        <CardHeader title="Your toolkit" sub="Everything is live — the full app, built one feature a day." />
        <ul className="grid gap-3 p-5 sm:grid-cols-2">
          {COMING.map((c) => (
            <li key={c.title}>
              <Link
                href={c.href}
                className="flex h-full gap-3 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 transition hover:border-leaf-300 hover:bg-leaf-50"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-leaf-100 text-leaf-700">
                  <c.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-stone-800">{c.title}</span>
                    <span className="rounded-full bg-honey-400/20 px-2 py-0.5 text-[11px] font-semibold text-honey-500">
                      {c.date}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-stone-500">{c.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
