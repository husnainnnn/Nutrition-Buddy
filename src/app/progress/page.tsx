// Progress — weight log, weekly charts, streaks, reminders.
// All data is per-user, stored in the browser. Weight entries and the
// weekly chart are derived from the saved weigh-ins and photo analyses.

"use client";

import { useState } from "react";
import Link from "next/link";
import { useData } from "@/lib/store";
import { calculateTargets } from "@/lib/nutrition";
import { dayKey, dayLabel } from "@/lib/daily-report";
import {
  computeStreaks,
  last7DaysLogged,
  sortedWeights,
  todaysNudges,
  weeklySummary,
  weightStats,
} from "@/lib/progress";
import { WEEKDAY_LABELS, type WeightEntry } from "@/lib/types";
import { Card, CardHeader, Field, NumberInput, PrimaryButton, Select } from "@/components/ui";
import { BellIcon, ChartIcon, LeafIcon, ScaleIcon } from "@/components/icons";

/** A small on/off switch. */
function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        on ? "bg-leaf-600" : "bg-cream-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function fmtChange(kg: number | null): string {
  if (kg === null) return "—";
  if (kg === 0) return "No change";
  return `${kg > 0 ? "+" : ""}${kg.toFixed(1)} kg`;
}

/** Weight trend as a plain SVG line — no chart library needed. */
function WeightChart({ weights }: { weights: WeightEntry[] }) {
  const sorted = sortedWeights(weights);
  if (sorted.length === 0) return null;
  const W = 560;
  const H = 190;
  const PAD = { l: 38, r: 12, t: 14, b: 26 };
  const values = sorted.map((w) => w.weightKg);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min -= 0.5;
    max += 0.5;
  } else {
    min -= 0.5;
    max += 0.5;
  }
  const x = (i: number) =>
    sorted.length === 1
      ? W / 2
      : PAD.l + (i * (W - PAD.l - PAD.r)) / (sorted.length - 1);
  const y = (v: number) => PAD.t + ((max - v) / (max - min)) * (H - PAD.t - PAD.b);
  const points = sorted.map((w, i) => `${x(i).toFixed(1)},${y(w.weightKg).toFixed(1)}`).join(" ");
  const mid = (min + max) / 2;

  return (
    <div className="mt-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weight trend chart">
        {[max, mid, min].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="stroke-cream-200" strokeWidth="1" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-stone-400 text-[11px]">
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        <polyline points={points} fill="none" className="stroke-leaf-600" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {sorted.map((w, i) => (
          <g key={w.date}>
            <circle cx={x(i)} cy={y(w.weightKg)} r={i === sorted.length - 1 ? 5.5 : 4} className="fill-leaf-600 stroke-white" strokeWidth="2" />
            <text x={x(i)} y={H - 6} textAnchor="middle" className="fill-stone-400 text-[11px]">
              {new Date(`${w.date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center text-xs text-stone-400">
        {sorted.length === 1
          ? "One weigh-in so far — add another and the line starts to move."
          : `${sorted.length} weigh-ins, ${dayLabel(sorted[0].date)} to ${dayLabel(sorted[sorted.length - 1].date)}.`}
      </p>
    </div>
  );
}

/** Last 7 days: calories eaten per day against the daily target line. */
function WeeklyChart({
  days,
  targetCalories,
}: {
  days: { day: string; label: string; calories: number; proteinG: number; caloriesPct: number | null; logged: boolean }[];
  targetCalories: number | null;
}) {
  const maxVal = Math.max(targetCalories ?? 0, ...days.map((d) => d.calories), 1);
  return (
    <div className="mt-4">
      {/* Calories above each bar */}
      <div className="flex gap-2">
        {days.map((d) => (
          <span key={d.day} className="flex-1 text-center text-[11px] font-semibold text-stone-600">
            {d.logged ? d.calories.toLocaleString() : "—"}
          </span>
        ))}
      </div>
      {/* Bars with the dashed target line overlaid on the same area */}
      <div className="relative mt-1 flex h-24 items-end gap-2">
        {days.map((d) => {
          const height = Math.max(0, Math.min(100, (d.calories / maxVal) * 100));
          const bar =
            !d.logged || d.caloriesPct === null
              ? "bg-cream-200"
              : d.caloriesPct > 120
                ? "bg-tomato-500"
                : d.caloriesPct < 80
                  ? "bg-honey-400"
                  : "bg-leaf-500";
          return (
            <div
              key={d.day}
              className={`w-full flex-1 rounded-t-md transition-[height] duration-700 ease-out ${bar}`}
              style={{ height: `${height}%` }}
              title={`${d.label}: ${d.calories.toLocaleString()} kcal, ${d.proteinG}g protein`}
            />
          );
        })}
        {targetCalories ? (
          <div
            className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-leaf-600/60"
            style={{ bottom: `${(targetCalories / maxVal) * 100}%` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
      {/* Day + protein labels under each bar */}
      <div className="mt-1.5 flex gap-2">
        {days.map((d) => (
          <span key={d.day} className="flex-1 text-center text-[11px] font-medium text-stone-500">
            {d.label}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        {days.map((d) => (
          <span key={d.day} className="flex-1 text-center text-[10px] text-stone-400">
            {d.logged ? `${d.proteinG}g protein` : "not logged"}
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-stone-500">
        {targetCalories
          ? `Dashed line = your ${targetCalories.toLocaleString()} kcal daily target. Green is on plan (80–120%), amber is light, red is over.`
          : "Add your age, weight and height in Settings and the target line appears."}
      </p>
    </div>
  );
}

export default function ProgressPage() {
  const { state, addWeightEntry, removeWeightEntry, updateReminders } = useData();
  const p = state.profile;
  const targets = calculateTargets(p);
  const stats = weightStats(state.weights);
  const streaks = computeStreaks(state.analyses);
  const week = weeklySummary(state.analyses, targets);
  const weekDots = last7DaysLogged(state.analyses);
  const nudges = todaysNudges(state.analyses, state.weights, state.reminders);
  const loggedDays = week.filter((d) => d.logged).length;

  const currentWeight = stats.latest ? stats.latest.weightKg : p.weightKg;
  const [date, setDate] = useState(dayKey(new Date()));
  const [weight, setWeight] = useState("");
  const [saved, setSaved] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const flash = (msg: string) => {
    setSaved(msg);
    window.setTimeout(() => setSaved(""), 2500);
  };

  const submitWeight = () => {
    const w = Number(weight);
    if (!w || w < 20 || w > 400 || !date) return;
    addWeightEntry(w, date);
    setWeight("");
    flash(`Weigh-in saved — ${w} kg on ${dayLabel(date)}.`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-leaf-900">Progress</h1>
        <p className="mt-1 text-sm text-stone-500">
          Your weight over time, this week&apos;s eating, and the streak you&apos;re building.
        </p>
      </div>

      {saved ? (
        <p className="rounded-xl bg-leaf-100 px-4 py-2.5 text-sm font-medium text-leaf-800 animate-fade-in">
          {saved}
        </p>
      ) : null}

      {nudges.length > 0 ? (
        <Card className="border-honey-400/50 bg-honey-400/10 p-5 animate-fade-up">
          <div className="flex items-center gap-2 text-honey-500">
            <BellIcon className="h-5 w-5" />
            <h2 className="text-sm font-semibold">Reminders for today</h2>
          </div>
          <ul className="mt-2 space-y-1.5">
            {nudges.map((n, i) => (
              <li key={i} className="text-sm leading-relaxed text-stone-700">
                {n.text}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {/* Summary strip */}
      <div className="stagger grid grid-cols-3 gap-3">
        <Card className="p-4 text-center animate-fade-up">
          <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-leaf-100 text-leaf-700">
            <ScaleIcon className="h-5 w-5" />
          </span>
          <p className="mt-2 text-xl font-bold text-leaf-900">
            {currentWeight ? `${currentWeight} kg` : "—"}
          </p>
          <p className="text-xs text-stone-500">
            {stats.latest ? "Latest weigh-in" : "Weight from your profile"}
          </p>
        </Card>
        <Card className="p-4 text-center animate-fade-up">
          <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-leaf-100 text-leaf-700">
            <ChartIcon className="h-5 w-5" />
          </span>
          <p className="mt-2 text-xl font-bold text-leaf-900">{fmtChange(stats.changeKg)}</p>
          <p className="text-xs text-stone-500">
            {stats.count >= 2
              ? `Since ${dayLabel(stats.first!.date)} · ${fmtChange(stats.kgPerWeek)}/week`
              : "Log a second weigh-in to see change"}
          </p>
        </Card>
        <Card className="p-4 text-center animate-fade-up">
          <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-leaf-100 text-leaf-700">
            <LeafIcon className="h-5 w-5" />
          </span>
          <p className="mt-2 text-xl font-bold text-leaf-900">
            {streaks.current} {streaks.current === 1 ? "day" : "days"}
          </p>
          <p className="text-xs text-stone-500">
            {streaks.current > 0
              ? `Logging streak · best ${streaks.best} ${streaks.best === 1 ? "day" : "days"}`
              : "Log a plate today to start a streak"}
          </p>
        </Card>
      </div>

      {/* Weight log */}
      <Card className="animate-fade-up">
        <CardHeader title="Weight log" sub="Weigh in when you like — the latest entry is your current weight." />
        <div className="p-5">
          {state.weights.length === 0 ? (
            <p className="rounded-xl bg-cream-100 px-4 py-3 text-sm leading-relaxed text-stone-600">
              No weigh-ins yet. Add your first one below — your profile weight
              {p.weightKg ? ` (${p.weightKg} kg)` : ""} is a good starting point.
            </p>
          ) : (
            <WeightChart weights={state.weights} />
          )}

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <div className="w-40">
              <Field label="Date">
                <input
                  type="date"
                  value={date}
                  max={dayKey(new Date())}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition focus:border-leaf-500 focus:ring-2 focus:ring-leaf-100"
                />
              </Field>
            </div>
            <div className="w-32">
              <Field label="Weight (kg)">
                <NumberInput
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g. 62.0"
                  min={20}
                  max={400}
                  step="0.1"
                />
              </Field>
            </div>
            <PrimaryButton onClick={submitWeight} disabled={!weight || Number(weight) < 20 || Number(weight) > 400 || !date}>
              Log weight
            </PrimaryButton>
          </div>
          <p className="mt-2 text-xs text-stone-400">
            One entry per day — logging again on the same day replaces it.
          </p>

          {state.weights.length > 0 ? (
            <ul className="mt-4 divide-y divide-cream-200 border-t border-cream-200">
              {sortedWeights(state.weights)
                .slice()
                .reverse()
                .map((w) => (
                  <li key={w.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-stone-700">
                      <span className="font-semibold text-stone-800">{w.weightKg} kg</span>
                      <span className="text-stone-400"> · </span>
                      {dayLabel(w.date)}
                      {stats.latest?.id === w.id ? (
                        <span className="ml-2 rounded-full bg-leaf-100 px-2 py-0.5 text-[11px] font-semibold text-leaf-700">
                          Current
                        </span>
                      ) : null}
                    </span>
                    {confirmDelete === w.id ? (
                      <span className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            removeWeightEntry(w.id);
                            setConfirmDelete(null);
                          }}
                          className="rounded-lg bg-tomato-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(null)}
                          className="rounded-lg border border-cream-300 px-3 py-1.5 text-xs font-semibold text-stone-600"
                        >
                          Keep
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(w.id)}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-stone-400 transition hover:bg-red-50 hover:text-tomato-600"
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
            </ul>
          ) : null}
        </div>
      </Card>

      {/* Weekly chart */}
      <Card className="animate-fade-up">
        <CardHeader
          title="This week"
          sub={
            loggedDays > 0
              ? `${loggedDays} of the last 7 days logged — calories eaten each day.`
              : "Nothing logged in the last 7 days yet — log a plate and the bars fill in."
          }
        />
        <div className="p-5">
          <WeeklyChart days={week} targetCalories={targets ? targets.calories : null} />
        </div>
      </Card>

      {/* Streaks */}
      <Card className="animate-fade-up">
        <CardHeader title="Your streak" sub="Log at least one plate a day to keep it alive." />
        <div className="p-5">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-leaf-600 text-white">
              <span className="text-2xl font-bold leading-none">{streaks.current}</span>
              <span className="mt-0.5 text-[10px] font-medium">days</span>
            </span>
            <p className="text-sm leading-relaxed text-stone-600">
              {streaks.current > 0 ? (
                <>
                  You&apos;ve logged meals {streaks.current} {streaks.current === 1 ? "day" : "days"} in a row.
                  Your best streak is {streaks.best} {streaks.best === 1 ? "day" : "days"} — keep logging
                  today to beat it.
                </>
              ) : (
                <>
                  No streak yet. Log one plate today from the Daily Log page and day one starts.
                  Your best streak so far is {streaks.best} {streaks.best === 1 ? "day" : "days"}.
                </>
              )}
            </p>
          </div>
          <div className="mt-5">
            <p className="text-xs font-medium text-stone-500">Last 7 days</p>
            <div className="mt-2 flex gap-2">
              {weekDots.map((d) => (
                <span key={d.day} className="flex flex-1 flex-col items-center gap-1">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      d.logged ? "bg-leaf-600 text-white" : "border-2 border-cream-300 bg-white text-stone-400"
                    }`}
                    title={`${dayLabel(d.day)} — ${d.logged ? "logged" : "not logged"}`}
                  >
                    {new Date(`${d.day}T12:00:00`).getDate()}
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {new Date(`${d.day}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short" })}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <Link
            href="/log"
            className="mt-5 inline-block rounded-lg bg-leaf-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-leaf-700"
          >
            Log today&apos;s plate
          </Link>
        </div>
      </Card>

      {/* Reminders */}
      <Card className="animate-fade-up">
        <CardHeader title="Reminders" sub="Gentle nudges while you use the app — nothing is sent anywhere." />
        <div className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-stone-800">Meal logging reminders</p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                If breakfast, lunch or dinner isn&apos;t logged by its usual time, a reminder shows
                at the top of this page.
              </p>
            </div>
            <Toggle
              on={state.reminders.mealLog}
              onChange={(v) => updateReminders({ mealLog: v })}
              label="Meal logging reminders"
            />
          </div>
          <div className="flex items-start justify-between gap-4 border-t border-cream-200 pt-4">
            <div>
              <p className="text-sm font-semibold text-stone-800">Weekly weigh-in reminder</p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                On your chosen day each week, a reminder shows here until you log a weight.
              </p>
            </div>
            <Toggle
              on={state.reminders.weighIn}
              onChange={(v) => updateReminders({ weighIn: v })}
              label="Weekly weigh-in reminder"
            />
          </div>
          {state.reminders.weighIn ? (
            <div className="w-56">
              <Field label="Weigh-in day">
                <Select
                  value={state.reminders.weighInDay}
                  onChange={(e) => updateReminders({ weighInDay: Number(e.target.value) })}
                >
                  {WEEKDAY_LABELS.map((label, i) => (
                    <option key={label} value={i}>
                      Every {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          ) : null}
          {nudges.length === 0 ? (
            <p className="rounded-xl bg-leaf-50 px-4 py-3 text-sm leading-relaxed text-leaf-800">
              Nothing to remind you about right now — you&apos;re all caught up.
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
