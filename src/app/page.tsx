// Today — the home screen. Day 1 shows the profile summary and what is
// coming next; the nutrition engine (targets) lands on Sun 29 Nov.

"use client";

import Link from "next/link";
import { useData } from "@/lib/store";
import { ACTIVITY_OPTIONS, DIET_OPTIONS, GOAL_OPTIONS } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui";
import { BowlIcon, CameraIcon, ChartIcon, DropletIcon, LeafIcon, LogIcon } from "@/components/icons";

function labelFor<T extends string>(options: { value: T; label: string }[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

const COMING = [
  {
    href: "/meals",
    date: "Mon 30 Nov",
    icon: BowlIcon,
    title: "Meal buddy",
    text: "What to eat for your diet — and which food gives you how much protein.",
  },
  {
    href: "/log",
    date: "Tue 1 Dec",
    icon: CameraIcon,
    title: "Photo meal check",
    text: "Snap a photo of your plate and get calories, macros and a health verdict.",
  },
  {
    href: "/log",
    date: "Wed 2 Dec",
    icon: LogIcon,
    title: "Daily log + report",
    text: "Log meals through the day and get an end-of-day report against your targets.",
  },
  {
    href: "/progress",
    date: "Thu 3 Dec",
    icon: ChartIcon,
    title: "Progress",
    text: "Weight log, weekly charts, streaks and reminders.",
  },
];

export default function TodayPage() {
  const { state } = useData();
  const p = state.profile;

  const bmi =
    p.weightKg && p.heightCm
      ? (p.weightKg / Math.pow(p.heightCm / 100, 2)).toFixed(1)
      : "—";

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-bold tracking-tight text-leaf-900">
          Salaam, {p.name || "friend"}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Your buddy is set up. Your daily calorie and protein targets arrive tomorrow.
        </p>
      </div>

      <div className="stagger grid gap-4 md:grid-cols-3">
        <Card className="animate-fade-up p-5">
          <div className="flex items-center gap-2 text-leaf-700">
            <LeafIcon className="h-5 w-5" />
            <h2 className="text-sm font-semibold">Your profile</h2>
          </div>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Age</dt><dd className="font-medium">{p.age ?? "—"} years</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Weight</dt><dd className="font-medium">{p.weightKg ?? "—"} kg</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Height</dt><dd className="font-medium">{p.heightCm ?? "—"} cm</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">BMI</dt><dd className="font-medium">{bmi}</dd></div>
          </dl>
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
        </Card>

        <Card className="animate-fade-up bg-leaf-600 p-5 text-white">
          <div className="flex items-center gap-2">
            <DropletIcon className="h-5 w-5" />
            <h2 className="text-sm font-semibold">Today&apos;s targets</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-leaf-50">
            Your personal calorie and protein targets are being cooked up — they land here
            tomorrow, Sun 29 Nov, with the nutrition engine.
          </p>
          <Link
            href="/settings"
            className="mt-4 inline-block rounded-lg bg-white px-3 py-2 text-xs font-semibold text-leaf-700 transition hover:bg-leaf-50"
          >
            Edit my profile
          </Link>
        </Card>
      </div>

      <Card className="animate-fade-up">
        <CardHeader title="Coming this week" sub="One new feature every day, until Sat 5 Dec." />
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
