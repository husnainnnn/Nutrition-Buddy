// Daily Log — photo meal check (Tue 1 Dec) and the end-of-day report
// (Wed 2 Dec). Photo check: snap a plate, say what's on it, get estimated
// calories / protein / macros, a health verdict and a better alternative.
// Everything is estimated offline from the food database — the photo is
// downscaled in the browser and never leaves it.

"use client";

import { useMemo, useRef, useState } from "react";
import { useData } from "@/lib/store";
import { calculateTargets, type NutritionTargets } from "@/lib/nutrition";
import {
  analysesForDay,
  buildDayReport,
  dayLabel,
  loggedDays,
  recentFoodIds,
  todayKey,
  type DayGrade,
  type DayReport,
} from "@/lib/daily-report";
import {
  HUNGER_OPTIONS,
  MOOD_OPTIONS,
  hungerLabel,
  moodLabel,
  summariseCheckins,
  type CheckinSummary,
} from "@/lib/checkins";
import {
  analysePlate,
  buildAnalysis,
  matchFoods,
  type PlateResult,
} from "@/lib/photo-analysis";
import { FOODS, foodsForDiet, type MealSlot } from "@/lib/meal-buddy";
import type { PhotoAnalysis, Verdict } from "@/lib/types";
import { Card, CardHeader, Field, GhostButton, OptionCard, PrimaryButton, TextInput } from "@/components/ui";
import { ProgressRing, useCountUp } from "@/components/ProgressRing";
import { WaterTracker } from "@/components/WaterTracker";
import { FavouriteButton } from "@/components/FavouriteButton";
import { BowlIcon, CameraIcon, LeafIcon } from "@/components/icons";

const SLOTS: MealSlot[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

function defaultSlot(): MealSlot {
  const h = new Date().getHours();
  if (h < 11) return "Breakfast";
  if (h < 16) return "Lunch";
  if (h < 21) return "Dinner";
  return "Snack";
}

/** Downscale a photo to a small JPEG data URL so it fits in localStorage. */
async function readPhoto(file: File): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file);
    const max = 640;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.8);
  } catch {
    // Fallback: keep the original file as a data URL (large, but works).
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read that photo"));
      reader.readAsDataURL(file);
    });
  }
}

const VERDICT_STYLE: Record<Verdict, string> = {
  "Great choice": "bg-leaf-100 text-leaf-800",
  "Good meal": "bg-leaf-50 text-leaf-700",
  "Okay — room to improve": "bg-honey-400/20 text-honey-500",
  "Treat meal": "bg-tomato-500/10 text-tomato-600",
};

function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${VERDICT_STYLE[verdict]}`}>
      {verdict}
    </span>
  );
}

function MacroBar({
  name,
  grams,
  kcal,
  share,
  barClassName,
}: {
  name: string;
  grams: number;
  kcal: number;
  share: number;
  barClassName: string;
}) {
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
          style={{ width: `${Math.max(0, Math.min(100, share * 100))}%` }}
        />
      </div>
    </div>
  );
}

function ResultCard({ result, onSave, saved }: { result: PlateResult; onSave: () => void; saved: boolean }) {
  const { state } = useData();
  const targets = calculateTargets(state.profile);
  const score = useCountUp(result.score);
  const proteinKcal = result.proteinG * 4;
  const carbsKcal = result.carbsG * 4;
  const fatKcal = result.fatG * 9;
  const ringClass =
    result.score >= 75
      ? "stroke-leaf-600"
      : result.score >= 55
        ? "stroke-leaf-500"
        : result.score >= 35
          ? "stroke-honey-400"
          : "stroke-tomato-500";

  return (
    <Card className="animate-pop-in p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-leaf-900">Your plate, estimated</h2>
          <p className="mt-0.5 text-sm text-stone-500">
            Offline estimate from our food database — brands and recipes vary a little.
          </p>
        </div>
        <VerdictBadge verdict={result.verdict} />
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <ProgressRing fraction={result.score / 100} label={`Health score ${result.score} out of 100`} fillClassName={ringClass}>
          <span className="text-3xl font-bold tracking-tight text-leaf-900">{score}</span>
          <span className="text-xs font-medium text-stone-500">/ 100 health score</span>
        </ProgressRing>
        <div className="flex-1 text-center sm:text-left">
          <p className="text-sm leading-relaxed text-stone-600">{result.verdictNote}</p>
          <p className="mt-2 text-2xl font-bold text-leaf-900">
            {result.calories.toLocaleString()} <span className="text-sm font-medium text-stone-500">kcal</span>
          </p>
          {targets ? (
            <p className="text-xs text-stone-500">
              {Math.round((result.calories / targets.calories) * 100)}% of your daily{" "}
              {targets.calories.toLocaleString()} kcal · {Math.round((result.proteinG / targets.proteinG) * 100)}%
              of your {targets.proteinG}g protein target
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5 space-y-3.5">
        <MacroBar name="Protein" grams={result.proteinG} kcal={proteinKcal} share={result.calories ? proteinKcal / result.calories : 0} barClassName="bg-leaf-500" />
        <MacroBar name="Carbs" grams={result.carbsG} kcal={carbsKcal} share={result.calories ? carbsKcal / result.calories : 0} barClassName="bg-honey-400" />
        <MacroBar name="Fat" grams={result.fatG} kcal={fatKcal} share={result.calories ? fatKcal / result.calories : 0} barClassName="bg-tomato-500" />
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-stone-800">What we counted</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {result.items.map((it) => (
            <li key={it.foodId} className="flex justify-between gap-3">
              <span className="text-stone-600">
                {it.name}
                {it.servings > 1 ? <span className="text-stone-400"> × {it.servings}</span> : null}
              </span>
              <span className="shrink-0 text-stone-500">
                {it.calories} kcal · {it.proteinG}g protein
              </span>
            </li>
          ))}
        </ul>
      </div>

      {result.swap ? (
        <div className="mt-5 rounded-xl bg-leaf-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-leaf-800">
            <LeafIcon className="h-4 w-4" />
            A better alternative
          </p>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">{result.swap.note}</p>
          <p className="mt-1 text-xs font-medium text-leaf-700">
            {result.swap.proteinDelta >= 0 ? `+${result.swap.proteinDelta}g protein` : `${result.swap.proteinDelta}g protein`}
            {result.swap.calorieDelta !== 0
              ? ` · ${result.swap.calorieDelta < 0 ? "" : "+"}${result.swap.calorieDelta} kcal`
              : " · same calories"}{" "}
            per serving {result.swap.kind === "add" ? "added" : "swapped"}
          </p>
        </div>
      ) : (
        <p className="mt-5 rounded-xl bg-leaf-50 px-4 py-3 text-sm leading-relaxed text-stone-600">
          No swap needed — every food on this plate already earns its calories.
        </p>
      )}

      <div className="mt-5">
        {saved ? (
          <p className="rounded-xl bg-leaf-100 px-4 py-2.5 text-sm font-medium text-leaf-800 animate-fade-in">
            Saved to your log.
          </p>
        ) : (
          <PrimaryButton onClick={onSave}>Save to my log</PrimaryButton>
        )}
      </div>
    </Card>
  );
}

const GRADE_STYLE: Record<DayGrade, string> = {
  "Not logged yet": "bg-cream-100 text-stone-600",
  "In progress": "bg-leaf-50 text-leaf-700",
  "On target": "bg-leaf-100 text-leaf-800",
  Close: "bg-leaf-50 text-leaf-700",
  "Under target": "bg-honey-400/20 text-honey-500",
  "Over target": "bg-tomato-500/10 text-tomato-600",
  "A mixed day": "bg-honey-400/20 text-honey-500",
};

function GradeBadge({ grade }: { grade: DayGrade }) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-3 py-1 text-xs font-bold ${GRADE_STYLE[grade]}`}>
      {grade}
    </span>
  );
}

/** One nutrient row: how much of the daily target is eaten so far. */
function TargetBar({
  name,
  eaten,
  target,
  unit,
  barClassName,
}: {
  name: string;
  eaten: number;
  target: number;
  unit: string;
  barClassName: string;
}) {
  const pct = target > 0 ? Math.round((eaten / target) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-stone-700">{name}</span>
        <span className="text-stone-500">
          <span className="font-semibold text-stone-800">
            {eaten.toLocaleString()}
            {unit}
          </span>{" "}
          of {target.toLocaleString()}
          {unit} · {pct}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClassName}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}

/** Today's log: totals so far against the targets, and what each meal slot holds. */
function TodaysLogCard({
  report,
  targets,
  checkins,
}: {
  report: DayReport;
  targets: NutritionTargets | null;
  checkins: CheckinSummary | null;
}) {
  const loggedCalories = useCountUp(report.calories);
  const fraction =
    targets && targets.calories > 0 ? Math.min(1, report.calories / targets.calories) : 0;
  const ringClass =
    report.caloriesPct !== null && report.caloriesPct > 120 ? "stroke-tomato-500" : "stroke-leaf-600";

  return (
    <Card className="animate-fade-up p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-leaf-900">Today&apos;s log</h2>
          <p className="mt-0.5 text-sm text-stone-500">
            {report.count === 0
              ? "Nothing logged yet — your totals appear here as you eat."
              : `${report.count} ${report.count === 1 ? "meal" : "meals"} logged so far today.`}
          </p>
        </div>
        <GradeBadge grade={report.grade} />
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <ProgressRing
          fraction={fraction}
          label={
            targets
              ? `${report.calories} of ${targets.calories} kilocalories logged today`
              : "Calories logged today"
          }
          fillClassName={ringClass}
        >
          <span className="text-3xl font-bold tracking-tight text-leaf-900">
            {loggedCalories.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-stone-500">kcal logged</span>
        </ProgressRing>
        <div className="w-full flex-1 space-y-3.5">
          {targets ? (
            <>
              <TargetBar name="Protein" eaten={report.proteinG} target={targets.proteinG} unit="g" barClassName="bg-leaf-500" />
              <TargetBar name="Carbs" eaten={report.carbsG} target={targets.carbsG} unit="g" barClassName="bg-honey-400" />
              <TargetBar name="Fat" eaten={report.fatG} target={targets.fatG} unit="g" barClassName="bg-tomato-500" />
            </>
          ) : (
            <p className="text-sm leading-relaxed text-stone-500">
              Complete your profile in Settings and this log will show totals against your
              calorie and protein targets.
            </p>
          )}
          {report.avgScore !== null ? (
            <p className="text-xs text-stone-500">
              Average health score today:{" "}
              <span className="font-semibold text-stone-800">{report.avgScore}/100</span>
              {report.bestPlate ? (
                <>
                  {" "}· best plate: <span className="font-medium text-stone-700">{report.bestPlate}</span>
                </>
              ) : null}
            </p>
          ) : null}
          {checkins && checkins.count > 0 ? (
            <p className="text-xs text-stone-500">
              How you felt today:{" "}
              {checkins.topMood ? (
                <>
                  mostly <span className="font-semibold text-stone-800">{checkins.topMood.toLowerCase()}</span>
                </>
              ) : null}
              {checkins.topMood && checkins.avgHungerLabel ? " · " : ""}
              {checkins.avgHungerLabel ? (
                <>
                  average hunger{" "}
                  <span className="font-semibold text-stone-800">
                    {checkins.avgHungerLabel.toLowerCase()} ({checkins.avgHunger}/5)
                  </span>
                </>
              ) : null}
              {" "}across {checkins.count} {checkins.count === 1 ? "check-in" : "check-ins"}.
            </p>
          ) : null}
        </div>
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {report.slots.map((s) => (
          <li
            key={s.slot}
            className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm"
          >
            <span className="font-medium text-stone-700">{s.slot}</span>
            {s.count > 0 ? (
              <span className="text-stone-500">
                {s.count} {s.count === 1 ? "plate" : "plates"} ·{" "}
                <span className="font-semibold text-stone-800">{s.calories.toLocaleString()} kcal</span> ·{" "}
                {s.proteinG}g protein
              </span>
            ) : (
              <span className="text-xs text-stone-400">Not logged yet</span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ReportLists({ report }: { report: DayReport }) {
  return (
    <>
      {report.wins.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-leaf-800">What went well</h3>
          <ul className="mt-2 space-y-1.5">
            {report.wins.map((w) => (
              <li key={w} className="flex gap-2 text-sm leading-relaxed text-stone-600">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-500" aria-hidden="true" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {report.fixes.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-stone-800">What to fix tomorrow</h3>
          <ul className="mt-2 space-y-1.5">
            {report.fixes.map((f) => (
              <li key={f} className="flex gap-2 text-sm leading-relaxed text-stone-600">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-honey-400" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}

/** The auto-generated end-of-day report for today (or "so far" while the day runs). */
function ReportCard({ report }: { report: DayReport }) {
  return (
    <Card className="animate-fade-up p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-leaf-900">
            {report.isToday ? "Today's report — so far" : "End-of-day report"}
          </h2>
          <p className="mt-0.5 text-sm leading-relaxed text-stone-500">{report.headline}</p>
        </div>
        <GradeBadge grade={report.grade} />
      </div>
      <ReportLists report={report} />
      {report.wins.length === 0 && report.fixes.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-stone-500">
          Log your first meal below — the report fills in as you eat.
        </p>
      ) : null}
      <p className="mt-4 text-xs leading-relaxed text-stone-400">
        Written from your logged plates and targets — no guesswork, every line names its number.
      </p>
    </Card>
  );
}

/** Earlier logged days, each with its own end-of-day report. */
function PastDaysCard({
  days,
  targets,
}: {
  days: { day: string; analyses: PhotoAnalysis[] }[];
  targets: NutritionTargets | null;
}) {
  const [openDay, setOpenDay] = useState<string | null>(null);
  if (days.length === 0) return null;
  return (
    <Card>
      <CardHeader
        title="Past days"
        sub="Earlier days, with their end-of-day reports. Tap a day to open it."
      />
      <ul className="space-y-2 p-5">
        {days.map(({ day, analyses }) => {
          const report = buildDayReport(day, analyses, targets);
          const open = openDay === day;
          return (
            <li key={day} className="rounded-xl border border-cream-200 bg-cream-50">
              <button
                type="button"
                onClick={() => setOpenDay(open ? null : day)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-stone-800">{dayLabel(day)}</span>
                  <span className="block text-xs text-stone-500">
                    {report.count} {report.count === 1 ? "meal" : "meals"} ·{" "}
                    {report.calories.toLocaleString()} kcal · {report.proteinG}g protein
                    {report.avgScore !== null ? ` · score ${report.avgScore}/100` : ""}
                  </span>
                </span>
                <GradeBadge grade={report.grade} />
              </button>
              {open ? (
                <div className="border-t border-cream-200 px-4 pb-4 pt-3 animate-fade-in">
                  <p className="text-sm leading-relaxed text-stone-600">{report.headline}</p>
                  <ReportLists report={report} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** One row in the food picker: star it, or add it to the plate. */
function FoodPickerRow({
  food,
  isFavourite,
  onToggleFavourite,
  picked,
  onAdd,
}: {
  food: (typeof FOODS)[number];
  isFavourite: boolean;
  onToggleFavourite: () => void;
  picked: boolean;
  onAdd: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5">
      <FavouriteButton active={isFavourite} onToggle={onToggleFavourite} foodName={food.name} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-stone-800">{food.name}</span>
        <span className="block text-xs text-stone-500">
          {food.serving} · {food.calories} kcal · {food.proteinG}g protein
        </span>
      </span>
      <GhostButton
        type="button"
        onClick={onAdd}
        disabled={picked}
        className="shrink-0 px-3 py-1.5 text-xs"
      >
        {picked ? "Added" : "Add"}
      </GhostButton>
    </li>
  );
}

export default function LogPage() {
  const { state, addAnalysis, removeAnalysis, toggleFavouriteFood } = useData();
  const p = state.profile;
  const dietFoods = useMemo(() => foodsForDiet(p.diet), [p.diet]);
  const targets = calculateTargets(p);

  // Today's log + report, rebuilt from the saved plates whenever they change.
  const today = todayKey();
  const todayAnalyses = useMemo(
    () => analysesForDay(state.analyses, today),
    [state.analyses, today]
  );
  const todayReport = useMemo(
    () => buildDayReport(today, todayAnalyses, targets),
    [today, todayAnalyses, targets]
  );
  const pastDays = useMemo(
    () => loggedDays(state.analyses).filter((d) => d.day !== today),
    [state.analyses, today]
  );
  const todayCheckins = useMemo(
    () => summariseCheckins(todayAnalyses),
    [todayAnalyses]
  );

  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [slot, setSlot] = useState<MealSlot>(defaultSlot);
  const [hunger, setHunger] = useState<number | null>(null);
  const [mood, setMood] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<{ foodId: string; servings: number }[]>([]);
  const [result, setResult] = useState<PlateResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [matchNote, setMatchNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const pickedIds = new Set(picked.map((x) => x.foodId));
  const isFavourite = (id: string) => state.favouriteFoods.includes(id);
  const favouriteFoods = useMemo(
    () =>
      state.favouriteFoods
        .map((id) => FOODS.find((f) => f.id === id))
        .filter((f): f is (typeof FOODS)[number] => f !== undefined && f.diets.includes(p.diet)),
    [state.favouriteFoods, p.diet]
  );
  const recentFoods = useMemo(() => {
    const ids = recentFoodIds(state.analyses);
    return ids
      .map((id) => FOODS.find((f) => f.id === id))
      .filter(
        (f): f is (typeof FOODS)[number] =>
          f !== undefined && f.diets.includes(p.diet) && !state.favouriteFoods.includes(f.id)
      );
  }, [state.analyses, state.favouriteFoods, p.diet]);
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const shown = new Set([...favouriteFoods, ...recentFoods].map((f) => f.id));
      return dietFoods.filter((f) => !shown.has(f.id)).slice(0, 6);
    }
    return dietFoods.filter(
      (f) => f.name.toLowerCase().includes(q) || f.note?.toLowerCase().includes(q)
    );
  }, [query, dietFoods, favouriteFoods, recentFoods]);

  const addFood = (foodId: string) => {
    setPicked((prev) =>
      prev.some((x) => x.foodId === foodId)
        ? prev
        : [...prev, { foodId, servings: 1 }]
    );
    setResult(null);
    setSaved(false);
  };

  const setServings = (foodId: string, servings: number) => {
    setPicked((prev) =>
      servings <= 0
        ? prev.filter((x) => x.foodId !== foodId)
        : prev.map((x) => (x.foodId === foodId ? { ...x, servings } : x))
    );
    setResult(null);
    setSaved(false);
  };

  const findFromDescription = () => {
    const hits = matchFoods(description, p.diet);
    if (hits.length === 0) {
      setMatchNote("Nothing matched that description — try the food list below.");
      return;
    }
    setPicked((prev) => {
      const next = [...prev];
      for (const f of hits) {
        if (!next.some((x) => x.foodId === f.id)) next.push({ foodId: f.id, servings: 1 });
      }
      return next;
    });
    setMatchNote(`Matched ${hits.map((f) => f.name).join(", ")} — check the servings, then analyse.`);
    setResult(null);
    setSaved(false);
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError("");
    try {
      setPhoto(await readPhoto(file));
    } catch {
      setPhotoError("That photo could not be read — try another one.");
    }
  };

  const analyse = () => {
    const r = analysePlate(picked, p.diet);
    if (r) {
      setResult(r);
      setSaved(false);
    }
  };

  const save = () => {
    if (!result) return;
    addAnalysis(buildAnalysis(result, slot, photo, description, { hunger, mood }));
    setSaved(true);
  };

  const resetForm = () => {
    setPhoto(null);
    setDescription("");
    setQuery("");
    setPicked([]);
    setResult(null);
    setSaved(false);
    setMatchNote("");
    setHunger(null);
    setMood(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-leaf-900">Daily log</h1>
        <p className="mt-1 text-sm text-stone-500">
          Log meals through the day — snap a plate below — and get an end-of-day report
          against your targets.
        </p>
      </div>

      <TodaysLogCard report={todayReport} targets={targets} checkins={todayCheckins} />

      <Card className="animate-fade-up">
        <CardHeader
          title="Water today"
          sub={`Tap a droplet for every glass — your goal is ${p.waterGlasses || 8} glasses a day.`}
        />
        <div className="p-5">
          <WaterTracker />
        </div>
      </Card>

      <ReportCard report={todayReport} />

      <Card>
        <CardHeader
          title="Your plate"
          sub="The photo stays in this browser — it is never uploaded anywhere."
        />
        <div className="space-y-4 p-5">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => void onPhoto(e.target.files?.[0])}
          />
          {photo ? (
            <div className="animate-fade-in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt="Your meal"
                className="max-h-64 w-full rounded-xl border border-cream-200 object-cover"
              />
              <div className="mt-2 flex gap-2">
                <GhostButton onClick={() => fileRef.current?.click()}>Retake photo</GhostButton>
                <GhostButton
                  onClick={() => {
                    setPhoto(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                >
                  Remove
                </GhostButton>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-leaf-300 bg-leaf-50 px-4 py-8 text-leaf-700 transition hover:border-leaf-500 hover:bg-leaf-100"
            >
              <CameraIcon className="h-8 w-8" />
              <span className="text-sm font-semibold">Snap or upload a photo of your meal</span>
              <span className="text-xs text-stone-500">Camera or gallery — JPG or PNG</span>
            </button>
          )}
          {photoError ? <p className="text-sm text-tomato-600">{photoError}</p> : null}

          <Field label="Which meal is this?">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOTS.map((s) => (
                <OptionCard
                  key={s}
                  selected={slot === s}
                  onSelect={() => setSlot(s)}
                  title={s}
                />
              ))}
            </div>
          </Field>

          <Field
            label="How hungry were you before this meal?"
            hint="Optional — it helps you spot patterns, like eating when you're not really hungry."
          >
            <div className="flex gap-2" role="group" aria-label="Hunger before this meal, 1 to 5">
              {HUNGER_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setHunger(hunger === o.value ? null : o.value)}
                  aria-pressed={hunger === o.value}
                  aria-label={`${o.value} — ${o.label}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold transition active:scale-95 ${
                    hunger === o.value
                      ? "border-leaf-600 bg-leaf-50 text-leaf-800"
                      : "border-cream-300 bg-white text-stone-600 hover:border-leaf-300"
                  }`}
                >
                  {o.value}
                </button>
              ))}
            </div>
            <span className="mt-1 block text-xs text-stone-500">
              {hunger ? hungerLabel(hunger) : "1 = barely hungry · 5 = starving — tap again to clear"}
            </span>
          </Field>

          <Field label="How were you feeling?" hint="Optional — one word is enough.">
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMood(mood === m.value ? null : m.value)}
                  aria-pressed={mood === m.value}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    mood === m.value
                      ? "border-leaf-600 bg-leaf-600 text-white"
                      : "border-cream-300 bg-white text-stone-600 hover:border-leaf-300"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </Field>

          <Field
            label="What's on the plate?"
            hint="Type it in your own words — e.g. daal chawal and 2 rotis — then tap Find foods."
          >
            <div className="flex gap-2">
              <TextInput
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Daal chawal, 2 rotis…"
                onKeyDown={(e) => {
                  if (e.key === "Enter") findFromDescription();
                }}
              />
              <GhostButton type="button" onClick={findFromDescription} className="shrink-0">
                Find foods
              </GhostButton>
            </div>
          </Field>
          {matchNote ? <p className="text-xs leading-relaxed text-stone-500">{matchNote}</p> : null}

          <Field label="Pick the foods" hint={`Showing foods for your ${p.diet} diet — search to narrow it down.`}>
            <TextInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search foods…"
            />
          </Field>
          {!query.trim() && favouriteFoods.length > 0 ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                Your favourites
              </h3>
              <ul className="space-y-2">
                {favouriteFoods.map((f) => (
                  <FoodPickerRow
                    key={f.id}
                    food={f}
                    isFavourite
                    onToggleFavourite={() => toggleFavouriteFood(f.id)}
                    picked={pickedIds.has(f.id)}
                    onAdd={() => addFood(f.id)}
                  />
                ))}
              </ul>
            </div>
          ) : null}
          {!query.trim() && recentFoods.length > 0 ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                Recent — from your last week&apos;s plates
              </h3>
              <ul className="space-y-2">
                {recentFoods.map((f) => (
                  <FoodPickerRow
                    key={f.id}
                    food={f}
                    isFavourite={isFavourite(f.id)}
                    onToggleFavourite={() => toggleFavouriteFood(f.id)}
                    picked={pickedIds.has(f.id)}
                    onAdd={() => addFood(f.id)}
                  />
                ))}
              </ul>
            </div>
          ) : null}
          {!query.trim() && (favouriteFoods.length > 0 || recentFoods.length > 0) ? (
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              More foods
            </h3>
          ) : null}
          <ul className="space-y-2">
            {searchResults.map((f) => (
              <FoodPickerRow
                key={f.id}
                food={f}
                isFavourite={isFavourite(f.id)}
                onToggleFavourite={() => toggleFavouriteFood(f.id)}
                picked={pickedIds.has(f.id)}
                onAdd={() => addFood(f.id)}
              />
            ))}
            {searchResults.length === 0 ? (
              <li className="rounded-xl border border-cream-200 px-3.5 py-3 text-sm text-stone-500">
                No food matches that search — try a shorter word, like &ldquo;daal&rdquo;.
              </li>
            ) : null}
          </ul>
          {!query.trim() && favouriteFoods.length === 0 && recentFoods.length === 0 ? (
            <p className="text-xs leading-relaxed text-stone-400">
              Tip: tap the star on a food to pin it here as a favourite, and foods from
              plates you save show up under Recent for a week.
            </p>
          ) : null}

          {picked.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-stone-800">On your plate</h3>
              <ul className="mt-2 space-y-2">
                {picked.map((x) => {
                  const f = FOODS.find((food) => food.id === x.foodId);
                  if (!f) return null;
                  return (
                    <li
                      key={x.foodId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-leaf-300 bg-leaf-50 px-3.5 py-2.5 animate-fade-in"
                    >
                      <span>
                        <span className="block text-sm font-medium text-stone-800">{f.name}</span>
                        <span className="block text-xs text-stone-500">
                          {f.serving} · {f.calories * x.servings} kcal ·{" "}
                          {Math.round(f.proteinG * x.servings * 10) / 10}g protein
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`One less serving of ${f.name}`}
                          onClick={() => setServings(x.foodId, x.servings - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-leaf-300 bg-white text-base font-bold text-leaf-700 transition hover:bg-leaf-100"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{x.servings}</span>
                        <button
                          type="button"
                          aria-label={`One more serving of ${f.name}`}
                          onClick={() => setServings(x.foodId, x.servings + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-leaf-300 bg-white text-base font-bold text-leaf-700 transition hover:bg-leaf-100"
                        >
                          +
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={analyse} disabled={picked.length === 0}>
              Analyse my plate
            </PrimaryButton>
            {picked.length > 0 || photo || description ? (
              <GhostButton type="button" onClick={resetForm}>
                Start over
              </GhostButton>
            ) : null}
          </div>
          {state.settings.photoApiKey ? (
            <p className="text-xs leading-relaxed text-stone-400">
              You have a photo key saved in Settings — this version still estimates offline
              from the food database; the key stays in your browser.
            </p>
          ) : null}
        </div>
      </Card>

      {result ? <ResultCard result={result} onSave={save} saved={saved} /> : null}

      <Card>
        <CardHeader
          title="Checked plates"
          sub="Saved analyses — your photo log so far. The report above totals these against your targets."
        />
        {state.analyses.length === 0 ? (
          <p className="p-5 text-sm leading-relaxed text-stone-500">
            No plates checked yet. Analyse your first meal above and save it — it will
            appear here with its photo and verdict.
          </p>
        ) : (
          <ul className="space-y-3 p-5">
            {state.analyses.map((a) => (
              <li
                key={a.id}
                className="flex gap-3 rounded-xl border border-cream-200 bg-cream-50 p-3 animate-fade-in"
              >
                {a.photoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.photoDataUrl}
                    alt={a.description || "Checked meal"}
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-leaf-100 text-leaf-700">
                    <BowlIcon className="h-7 w-7" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-stone-800">
                    <span>{a.slot}</span>
                    <VerdictBadge verdict={a.verdict} />
                  </p>
                  <p className="mt-0.5 truncate text-xs text-stone-500">
                    {a.description || a.items.map((it) => it.name).join(", ")}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {new Date(a.createdAt).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}{" "}
                    · {a.calories} kcal · {a.proteinG}g protein · score {a.score}/100
                  </p>
                  {hungerLabel(a.hunger) || moodLabel(a.mood) ? (
                    <p className="mt-0.5 text-xs text-stone-500">
                      {[
                        hungerLabel(a.hunger) ? `Hunger: ${hungerLabel(a.hunger)}` : null,
                        moodLabel(a.mood) ? `Mood: ${moodLabel(a.mood)}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                  {a.swap ? (
                    <p className="mt-1 text-xs leading-relaxed text-leaf-700">
                      {a.swap.kind === "add"
                        ? `Add: ${a.swap.toName}`
                        : `Swap: ${a.swap.fromName} → ${a.swap.toName}`}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => removeAnalysis(a.id)}
                  className="shrink-0 self-start rounded-lg px-2 py-1 text-xs font-semibold text-tomato-600 transition hover:bg-red-50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <PastDaysCard days={pastDays} targets={targets} />
    </div>
  );
}
