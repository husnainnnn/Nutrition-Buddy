// Settings — edit the profile, manage the optional photo-analysis key,
// load demo data or wipe everything.

"use client";

import { useState } from "react";
import Link from "next/link";
import { useData } from "@/lib/store";
import {
  ACTIVITY_OPTIONS,
  DIET_OPTIONS,
  GOAL_OPTIONS,
  type ActivityLevel,
  type Diet,
  type Goal,
} from "@/lib/types";
import { Card, CardHeader, Field, GhostButton, NumberInput, OptionCard, PrimaryButton, Select, TextInput } from "@/components/ui";

export default function SettingsPage() {
  const { state, updateProfile, updateSettings, loadDemoData, clearAllData } = useData();
  const p = state.profile;
  const [saved, setSaved] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const flash = (msg: string) => {
    setSaved(msg);
    window.setTimeout(() => setSaved(""), 2500);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-leaf-900">Settings</h1>
        <p className="mt-1 text-sm text-stone-500">Your profile and your buddy&apos;s behaviour.</p>
      </div>

      {saved ? (
        <p className="rounded-xl bg-leaf-100 px-4 py-2.5 text-sm font-medium text-leaf-800 animate-fade-in">
          {saved}
        </p>
      ) : null}

      <Card>
        <CardHeader title="Your profile" sub="The same answers as onboarding — change them any time." />
        <div className="space-y-4 p-5">
          <Field label="Name">
            <TextInput value={p.name} onChange={(e) => updateProfile({ name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Age">
              <NumberInput
                value={p.age ?? ""}
                onChange={(e) => updateProfile({ age: e.target.value === "" ? null : Number(e.target.value) })}
                min={1}
                max={120}
              />
            </Field>
            <Field label="Weight (kg)">
              <NumberInput
                value={p.weightKg ?? ""}
                onChange={(e) => updateProfile({ weightKg: e.target.value === "" ? null : Number(e.target.value) })}
                min={20}
                max={400}
                step="0.1"
              />
            </Field>
            <Field label="Height (cm)">
              <NumberInput
                value={p.heightCm ?? ""}
                onChange={(e) => updateProfile({ heightCm: e.target.value === "" ? null : Number(e.target.value) })}
                min={100}
                max={250}
                step="0.1"
              />
            </Field>
          </div>
          <Field label="How active are you?">
            <Select value={p.activity} onChange={(e) => updateProfile({ activity: e.target.value as ActivityLevel })}>
              {ACTIVITY_OPTIONS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label} — {a.hint}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Your goal">
            <div className="grid grid-cols-2 gap-2">
              {GOAL_OPTIONS.map((g: { value: Goal; label: string; hint: string }) => (
                <OptionCard
                  key={g.value}
                  selected={p.goal === g.value}
                  onSelect={() => updateProfile({ goal: g.value })}
                  title={g.label}
                  hint={g.hint}
                />
              ))}
            </div>
          </Field>
          <Field label="How do you eat?">
            <div className="grid grid-cols-2 gap-2">
              {DIET_OPTIONS.map((d: { value: Diet; label: string; hint: string }) => (
                <OptionCard
                  key={d.value}
                  selected={p.diet === d.value}
                  onSelect={() => updateProfile({ diet: d.value })}
                  title={d.label}
                  hint={d.hint}
                />
              ))}
            </div>
          </Field>
          <Field label="Daily water goal" hint="Glasses per day">
            <NumberInput
              value={p.waterGlasses}
              onChange={(e) => updateProfile({ waterGlasses: Number(e.target.value) || 8 })}
              min={1}
              max={20}
            />
          </Field>
          <PrimaryButton onClick={() => flash("Profile saved.")}>Save profile</PrimaryButton>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Photo analysis key (optional)"
          sub="Photo check is live and estimates offline from the food database. A key is optional for a future photo service."
        />
        <div className="space-y-3 p-5">
          <Field label="API key" hint="Stored only in this browser. Never sent anywhere except the photo service you choose.">
            <TextInput
              type="password"
              autoComplete="off"
              value={state.settings.photoApiKey}
              onChange={(e) => updateSettings({ photoApiKey: e.target.value })}
              placeholder="Paste your key here (optional)"
            />
          </Field>
          <PrimaryButton onClick={() => flash("Key saved in this browser only.")}>Save key</PrimaryButton>
        </div>
      </Card>

      <Card>
        <CardHeader title="Data" sub="Everything lives in this browser — nothing is uploaded." />
        <div className="flex flex-wrap gap-3 p-5">
          <GhostButton
            onClick={() => {
              loadDemoData();
              flash("Demo profile loaded.");
            }}
          >
            Load demo profile
          </GhostButton>
          {confirmClear ? (
            <button
              type="button"
              onClick={() => {
                clearAllData();
                setConfirmClear(false);
                flash("All data cleared. Start again from onboarding.");
              }}
              className="rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-tomato-500"
            >
              Yes, clear everything
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="rounded-xl border border-tomato-500 px-5 py-2.5 text-sm font-semibold text-tomato-600 transition hover:bg-red-50"
            >
              Clear all my data
            </button>
          )}
          <Link href="/onboarding" className="inline-flex items-center rounded-xl border border-leaf-300 bg-white px-5 py-2.5 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50">
            Redo onboarding
          </Link>
        </div>
      </Card>
    </div>
  );
}
